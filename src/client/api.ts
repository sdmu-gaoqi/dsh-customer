const BASE = 'api/dsh-customer'

type Payload = Record<string, unknown>

const readBody = async (response: Response): Promise<Payload> => {
  const text = await response.text()
  if (text === '') return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(text.slice(0, 200))
  }
}

const assertOk = (data: Payload, response: Response) => {
  if (response.ok && data.ok !== false) return
  const message = typeof data.message === 'string' && data.message !== '' ? data.message : `请求失败（HTTP ${response.status}）`
  throw new Error(message)
}

export const getJson = async (path: string) => {
  const response = await fetch(`${BASE}/${path}`, { cache: 'no-store' })
  const data = await readBody(response)
  assertOk(data, response)
  return data
}

export const post = async (path: string, body: Payload = {}) => {
  const response = await fetch(`${BASE}/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await readBody(response)
  assertOk(data, response)
  return data
}

export const streamPost = async (path: string, body: Payload, onEvent: (event: Payload) => void, signal?: AbortSignal) => {
  const response = await fetch(`${BASE}/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  if (!response.ok || response.body === null) throw new Error(`请求失败（HTTP ${response.status}）`)
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let index = buffer.indexOf('\n')
    while (index >= 0) {
      const line = buffer.slice(0, index).trim()
      buffer = buffer.slice(index + 1)
      if (line !== '') onEvent(JSON.parse(line))
      index = buffer.indexOf('\n')
    }
  }
  const rest = buffer.trim()
  if (rest !== '') onEvent(JSON.parse(rest))
}

export const exportUrl = (tabId: string) => `${BASE}/export.csv?tab=${encodeURIComponent(tabId)}`

export const contractFileUrl = (contractId: string, fileId: string) =>
  `${BASE}/contract.file?contract=${encodeURIComponent(contractId)}&file=${encodeURIComponent(fileId)}`
