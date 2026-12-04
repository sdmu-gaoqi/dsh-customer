import path from 'node:path'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..', '..')
const { crawlSources } = await import(pathToFileURL(path.join(root, 'src/host/engine.js')).href)

const queries = process.argv.slice(2)
assert.ok(queries.length > 0, 'pass at least one query')

const result = await crawlSources(queries, queries[0])

assert.ok(result.sources.length >= 3, 'crawled at least three results')
for (const source of result.sources) {
  assert.match(source.url, /^https?:\/\//, `absolute url: ${source.url}`)
  assert.ok(source.title.length > 0, 'title present')
}

console.log(`live crawl: ${result.sources.length} sources via ${result.engines.join(' / ')}`)
for (const source of result.sources.slice(0, 5)) {
  console.log(`  · ${source.title}`)
  console.log(`    ${source.url}`)
}
