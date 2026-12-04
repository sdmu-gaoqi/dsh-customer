import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const esbuild = path.join(root, '.tools', 'node_modules', 'esbuild', 'bin', 'esbuild')
const buildDir = path.join(root, '.build')
const bundleFile = path.join(buildDir, 'main.cjs')
const outputFile = path.join(root, 'client.js')

fs.mkdirSync(buildDir, { recursive: true })

const result = spawnSync(process.execPath, [
  esbuild,
  path.join(root, 'src', 'client', 'index.tsx'),
  '--bundle',
  '--format=cjs',
  '--platform=browser',
  '--target=es2018',
  '--external:react',
  '--jsx-factory=h',
  '--jsx-fragment=Fragment',
  `--outfile=${bundleFile}`,
  '--log-level=warning',
], { stdio: 'inherit' })

if (result.status !== 0) process.exit(result.status ?? 1)

const code = fs.readFileSync(bundleFile, 'utf8')
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))

const client = `window.__ModuleLoader__.load({
  id: '${manifest.name}',
  factory(require) {
    const module = { exports: {} }
    ;(function (module, exports, require) {
${code}
    })(module, module.exports, require)
    return module.exports
  },
})
`

fs.writeFileSync(outputFile, client, 'utf8')

const size = (fs.statSync(outputFile).size / 1024).toFixed(1)
console.log(`client.js ${size} kB`)
