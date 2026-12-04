import { fallbackDataPath, readSettings, writeSettings } from './src/host/settings.js'
import { backupStore, openStore } from './src/host/store.js'
import { registerRoutes } from './src/host/routes.js'

export const name = 'customer-crm'
export const inject = ['connection']

export async function apply(ctx) {
  const settings = readSettings()
  try {
    await openStore(settings.dataPath)
  } catch {
    const fallback = fallbackDataPath()
    await openStore(fallback)
    settings.dataPath = fallback
    writeSettings(settings)
  }
  try {
    backupStore()
  } catch {
    // The data file is not readable yet; the page reports it on first write.
  }
  registerRoutes(ctx, settings)
}
