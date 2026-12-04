import fs from 'node:fs'
import path from 'node:path'

// fs.rmSync / fs.cpSync mangle non-ASCII Windows paths, so walk the tree by hand.
export const removeTree = target => {
  if (!fs.existsSync(target)) return
  if (!fs.lstatSync(target).isDirectory()) {
    fs.unlinkSync(target)
    return
  }
  for (const name of fs.readdirSync(target)) removeTree(path.join(target, name))
  fs.rmdirSync(target)
}

export const copyTree = (source, target) => {
  if (!fs.lstatSync(source).isDirectory()) {
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(source, target)
    return
  }
  fs.mkdirSync(target, { recursive: true })
  for (const name of fs.readdirSync(source)) copyTree(path.join(source, name), path.join(target, name))
}
