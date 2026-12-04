import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const profileDir = process.env.DSH_PROFILE_DIR ?? path.join(os.homedir(), '.dsh', 'profiles', 'desktop')

const settingsDir = path.join(profileDir, 'dsh-customer')
const settingsFile = path.join(settingsDir, 'settings.json')

export const ALL_COLUMNS = [
  'region', 'industry', 'scale', 'products', 'status', 'contract', 'rating', 'tags',
  'lastFollowAt', 'nextFollowAt', 'sourceUrl', 'reason',
]

const defaultColumns = ['region', 'industry', 'scale', 'products', 'status', 'contract', 'lastFollowAt', 'nextFollowAt', 'sourceUrl']

const documentsRoot = () => {
  const documents = path.join(os.homedir(), 'Documents')
  return fs.existsSync(documents) ? documents : os.homedir()
}

export const fallbackDataPath = () => path.join(settingsDir, 'customers.json')

const defaultDataPath = () => path.join(documentsRoot(), '获客台', 'customers.json')

const defaults = () => ({ dataPath: defaultDataPath(), columns: [...defaultColumns], lastModel: null })

const normalize = (raw) => {
  const base = defaults()
  if (raw === null || typeof raw !== 'object') return base
  const dataPath = typeof raw.dataPath === 'string' && raw.dataPath.trim() !== '' ? raw.dataPath : base.dataPath
  const columns = Array.isArray(raw.columns) ? ALL_COLUMNS.filter(column => raw.columns.includes(column)) : base.columns
  const lastModel = raw.lastModel !== null && typeof raw.lastModel === 'object'
    && typeof raw.lastModel.provider === 'string' && typeof raw.lastModel.model === 'string'
    ? { provider: raw.lastModel.provider, model: raw.lastModel.model }
    : null
  return { dataPath, columns, lastModel }
}

export const readSettings = () => {
  try {
    return normalize(JSON.parse(fs.readFileSync(settingsFile, 'utf8')))
  } catch {
    return defaults()
  }
}

export const writeSettings = (settings) => {
  fs.mkdirSync(settingsDir, { recursive: true })
  const temp = `${settingsFile}.tmp`
  fs.writeFileSync(temp, JSON.stringify(settings, null, 2), 'utf8')
  fs.renameSync(temp, settingsFile)
}
