import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { removeTree } from './files.js'

const emptyState = () => ({ version: 1, tabs: [], customers: [], followups: [], contracts: [], searches: [] })

const STATUSES = ['待联系', '已联系', '已报价', '已成交', '已流失']
const RATINGS = ['A', 'B', 'C']

const ATTACHMENT_DIR = 'attachments'
const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024

const text = value => (typeof value === 'string' ? value.trim() : '')

const stampOf = value => (Number(value) > 0 ? Math.round(Number(value)) : 0)

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)

const fileNameOf = value => String(value ?? '')
  .split(/[\\/]/)
  .pop()
  .replace(/[<>:"|?*\u0000-\u001F]/g, '_')
  .replace(/^\.+/, '')
  .trim()
  .slice(0, 120)

const nameKey = name => String(name ?? '')
  .replace(/[\s（）()、,，]/g, '')
  .replace(/(股份有限公司|有限责任公司|有限公司|公司)$/, '')
  .toLowerCase()

let data = emptyState()
let filePath = null
let notice = null
let writing = Promise.resolve()

export const currentPath = () => filePath
export const loadNotice = () => notice
export const snapshot = () => data

const persist = () => {
  const payload = JSON.stringify(data, null, 2)
  const target = filePath
  writing = writing
    .then(() => {
      const temp = `${target}.tmp`
      fs.writeFileSync(temp, payload, 'utf8')
      fs.renameSync(temp, target)
    })
    .catch(() => {})
  return writing
}

const adopt = parsed => {
  const next = emptyState()
  if (parsed !== null && typeof parsed === 'object') {
    next.tabs = Array.isArray(parsed.tabs) ? parsed.tabs.filter(tab => tab !== null && typeof tab === 'object') : []
    next.customers = Array.isArray(parsed.customers) ? parsed.customers.filter(row => row !== null && typeof row === 'object') : []
    next.followups = Array.isArray(parsed.followups) ? parsed.followups.filter(row => row !== null && typeof row === 'object') : []
    next.contracts = Array.isArray(parsed.contracts)
      ? parsed.contracts
        .filter(row => row !== null && typeof row === 'object')
        .map(row => ({ ...row, attachments: Array.isArray(row.attachments) ? row.attachments : [] }))
      : []
    next.searches = Array.isArray(parsed.searches) ? parsed.searches.filter(row => row !== null && typeof row === 'object') : []
  }
  return next
}

export const openStore = target => {
  filePath = target
  notice = null
  fs.mkdirSync(path.dirname(target), { recursive: true })
  if (!fs.existsSync(target)) {
    data = emptyState()
    return persist()
  }
  try {
    data = adopt(JSON.parse(fs.readFileSync(target, 'utf8')))
  } catch {
    const broken = `${target}.broken-${stamp()}`
    fs.renameSync(target, broken)
    data = emptyState()
    notice = `数据文件无法解析，已备份为 ${path.basename(broken)}，当前从空白客户库开始`
    return persist()
  }
  return writing
}

export const backupStore = () => {
  if (filePath === null || !fs.existsSync(filePath)) return
  const dir = path.join(path.dirname(filePath), 'backups')
  fs.mkdirSync(dir, { recursive: true })
  const prefix = `${path.basename(filePath, path.extname(filePath))}-`
  const existing = fs.readdirSync(dir).filter(name => name.startsWith(prefix) && name.endsWith('.json')).sort()
  const newest = existing[existing.length - 1]
  if (newest !== undefined) {
    const age = Date.now() - fs.statSync(path.join(dir, newest)).mtimeMs
    if (age < 6 * 60 * 60 * 1000) return
  }
  const name = `${prefix}${stamp()}.json`
  fs.copyFileSync(filePath, path.join(dir, name))
  const all = existing.concat(name).sort()
  for (const stale of all.slice(0, Math.max(0, all.length - 7))) removeTree(path.join(dir, stale))
}

export const tabWithCount = tab => ({
  ...tab,
  count: data.customers.filter(customer => customer.tabId === tab.id).length,
})

export const upsertTab = ({ name, keyword }) => {
  const title = text(name) || '未命名分组'
  const existing = data.tabs.find(tab => tab.name === title)
  if (existing !== undefined) return existing
  const tab = { id: randomUUID(), name: title, keyword: text(keyword), createdAt: Date.now() }
  data.tabs.push(tab)
  persist()
  return tab
}

const buildCustomer = (tabId, item) => {
  const now = Date.now()
  return {
    id: randomUUID(),
    tabId,
    name: text(item?.name),
    nameKey: nameKey(item?.name),
    region: text(item?.region),
    address: text(item?.address),
    industry: text(item?.industry),
    scale: text(item?.scale),
    products: text(item?.products),
    website: text(item?.website),
    phone: text(item?.phone),
    phoneVerified: item?.phoneVerified === true,
    sourceUrl: text(item?.sourceUrl),
    sourceTitle: text(item?.sourceTitle),
    reason: text(item?.reason),
    rating: RATINGS.includes(item?.rating) ? item.rating : 'B',
    tags: Array.isArray(item?.tags) ? item.tags.map(text).filter(Boolean).slice(0, 6) : [],
    status: STATUSES.includes(item?.status) ? item.status : '待联系',
    note: text(item?.note),
    createdAt: stampOf(item?.createdAt) || now,
    updatedAt: now,
    lastFollowAt: stampOf(item?.lastFollowAt),
    nextFollowAt: stampOf(item?.nextFollowAt),
  }
}

export const collectCustomers = (tabId, items) => {
  const added = []
  const skipped = []
  for (const item of items) {
    const name = text(item?.name)
    if (name === '') continue
    if (data.customers.some(customer => customer.nameKey === nameKey(name))) {
      skipped.push(name)
      continue
    }
    const customer = buildCustomer(tabId, item)
    data.customers.push(customer)
    added.push(customer)
  }
  persist()
  return { added, skipped }
}

export const importCustomers = collectCustomers

export const createCustomer = (tabId, item) => {
  const name = text(item?.name)
  if (name === '') throw new Error('公司名不能为空')
  if (data.customers.some(customer => customer.nameKey === nameKey(name))) throw new Error('这家客户已经在客户库里了')
  const customer = buildCustomer(tabId, { ...item, name })
  data.customers.push(customer)
  persist()
  return customer
}

const CUSTOMER_PATCH_FIELDS = ['region', 'address', 'industry', 'scale', 'products', 'website', 'phone', 'note', 'status', 'rating']

export const updateCustomer = (id, patch) => {
  const customer = data.customers.find(row => row.id === id)
  if (customer === undefined) throw new Error('客户不存在，可能已被删除')
  for (const field of CUSTOMER_PATCH_FIELDS) {
    if (typeof patch[field] === 'string') customer[field] = patch[field].trim()
  }
  if (Array.isArray(patch.tags)) customer.tags = patch.tags.map(text).filter(Boolean).slice(0, 6)
  if (typeof patch.phoneVerified === 'boolean') customer.phoneVerified = patch.phoneVerified
  if (typeof patch.nextFollowAt === 'number') customer.nextFollowAt = patch.nextFollowAt
  customer.updatedAt = Date.now()
  persist()
  return customer
}

export const deleteCustomer = id => {
  const before = data.customers.length
  const mine = data.contracts.filter(contract => contract.customerId === id).map(contract => contract.id)
  data.customers = data.customers.filter(customer => customer.id !== id)
  data.followups = data.followups.filter(followup => followup.customerId !== id)
  data.contracts = data.contracts.filter(contract => contract.customerId !== id)
  if (data.customers.length === before) throw new Error('客户不存在，可能已被删除')
  dropContractFiles(mine)
  persist()
}

export const addFollowup = ({ customerId, channel, content, nextFollowAt }) => {
  const customer = data.customers.find(row => row.id === customerId)
  if (customer === undefined) throw new Error('客户不存在，可能已被删除')
  const body = text(content)
  if (body === '') throw new Error('跟进内容不能为空')
  const now = Date.now()
  const followup = {
    id: randomUUID(),
    customerId,
    at: now,
    channel: text(channel) || '电话',
    content: body,
    nextFollowAt: typeof nextFollowAt === 'number' ? nextFollowAt : 0,
  }
  data.followups.push(followup)
  customer.lastFollowAt = now
  customer.updatedAt = now
  if (followup.nextFollowAt > 0) customer.nextFollowAt = followup.nextFollowAt
  persist()
  return followup
}

const CONTRACT_TEXT_FIELDS = ['no', 'amount', 'note']

export const saveContract = (customerId, item) => {
  const customer = data.customers.find(row => row.id === customerId)
  if (customer === undefined) throw new Error('客户不存在，可能已被删除')
  const title = text(item?.title)
  if (title === '') throw new Error('合同名称不能为空')
  const startAt = stampOf(item?.startAt)
  const endAt = stampOf(item?.endAt)
  if (startAt > 0 && endAt > 0 && endAt < startAt) throw new Error('到期日期不能早于服务开始日期')
  const fields = { title, startAt, endAt }
  for (const field of CONTRACT_TEXT_FIELDS) fields[field] = text(item?.[field])
  const id = text(item?.id)
  const existing = id === '' ? undefined : data.contracts.find(row => row.id === id)
  if (existing === undefined) {
    const contract = { id: randomUUID(), customerId, ...fields, attachments: [], createdAt: Date.now(), updatedAt: Date.now() }
    data.contracts.push(contract)
    persist()
    return contract
  }
  if (existing.customerId !== customerId) throw new Error('这份合同不属于当前客户')
  Object.assign(existing, fields, { updatedAt: Date.now() })
  persist()
  return existing
}

export const deleteContract = id => {
  const before = data.contracts.length
  data.contracts = data.contracts.filter(row => row.id !== id)
  if (data.contracts.length === before) throw new Error('合同不存在，可能已被删除')
  dropContractFiles([id])
  persist()
}

const attachmentRoot = () => (filePath === null ? null : path.join(path.dirname(filePath), ATTACHMENT_DIR))

const safeId = value => String(value ?? '').replace(/[^a-zA-Z0-9-]/g, '')

const contractDir = contractId => path.join(attachmentRoot(), safeId(contractId))

const attachmentPathOf = (contractId, attachment) =>
  path.join(contractDir(contractId), `${safeId(attachment.id)}-${fileNameOf(attachment.name)}`)

const dropContractFiles = ids => {
  const root = attachmentRoot()
  if (root === null) return
  for (const id of ids) removeTree(path.join(root, id))
}

export const attachContractFile = (contractId, file) => {
  const contract = data.contracts.find(row => row.id === contractId)
  if (contract === undefined) throw new Error('合同不存在，可能已被删除')
  const name = fileNameOf(file?.name)
  if (name === '') throw new Error('附件没有文件名')
  const buffer = Buffer.from(String(file?.content ?? ''), 'base64')
  if (buffer.length === 0) throw new Error('附件内容为空')
  if (buffer.length > MAX_ATTACHMENT_BYTES) throw new Error('单个附件不能超过 25 MB')
  const id = randomUUID()
  fs.mkdirSync(contractDir(contractId), { recursive: true })
  fs.writeFileSync(attachmentPathOf(contractId, { id, name }), buffer)
  const attachment = { id, name, size: buffer.length, createdAt: Date.now() }
  contract.attachments = (contract.attachments ?? []).concat([attachment])
  contract.updatedAt = Date.now()
  persist()
  return attachment
}

export const readContractFile = (contractId, fileId) => {
  const contract = data.contracts.find(row => row.id === contractId)
  if (contract === undefined) throw new Error('合同不存在，可能已被删除')
  const attachment = (contract.attachments ?? []).find(row => row.id === fileId)
  if (attachment === undefined) throw new Error('附件不存在，可能已被删除')
  const target = attachmentPathOf(contractId, attachment)
  if (!fs.existsSync(target)) throw new Error('附件文件已被移动或删除')
  return { name: attachment.name, bytes: fs.readFileSync(target) }
}

export const removeContractFile = (contractId, fileId) => {
  const contract = data.contracts.find(row => row.id === contractId)
  if (contract === undefined) throw new Error('合同不存在，可能已被删除')
  const attachment = (contract.attachments ?? []).find(row => row.id === fileId)
  if (attachment === undefined) throw new Error('附件不存在，可能已被删除')
  removeTree(attachmentPathOf(contractId, attachment))
  contract.attachments = contract.attachments.filter(row => row.id !== fileId)
  contract.updatedAt = Date.now()
  persist()
  return attachment
}

export const renameTab = (id, name) => {
  const tab = data.tabs.find(row => row.id === id)
  if (tab === undefined) throw new Error('分组不存在')
  const title = text(name)
  if (title === '') throw new Error('分组名不能为空')
  if (data.tabs.some(row => row.id !== id && row.name === title)) throw new Error('已经有同名分组')
  tab.name = title
  persist()
  return tab
}

export const deleteTab = id => {
  const tab = data.tabs.find(row => row.id === id)
  if (tab === undefined) throw new Error('分组不存在')
  const gone = new Set(data.customers.filter(row => row.tabId === id).map(row => row.id))
  const mine = data.contracts.filter(row => gone.has(row.customerId)).map(row => row.id)
  data.customers = data.customers.filter(row => row.tabId !== id)
  data.followups = data.followups.filter(row => !gone.has(row.customerId))
  data.contracts = data.contracts.filter(row => !gone.has(row.customerId))
  data.tabs = data.tabs.filter(row => row.id !== id)
  dropContractFiles(mine)
  persist()
  return tab
}

export const addSearch = record => {
  const entry = {
    id: randomUUID(),
    query: text(record.query),
    filters: record.filters ?? {},
    provider: text(record.provider),
    model: text(record.model),
    createdAt: Date.now(),
    resultCount: Number(record.resultCount) || 0,
    collectedCount: Number(record.collectedCount) || 0,
  }
  data.searches.push(entry)
  data.searches = data.searches.slice(-50)
  persist()
  return entry
}

export const markSearchCollected = (id, collected) => {
  const entry = data.searches.find(row => row.id === id)
  if (entry !== undefined) {
    entry.collectedCount = Number(collected) || 0
    persist()
  }
}
