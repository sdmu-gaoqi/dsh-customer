export const STATUSES = ['待联系', '已联系', '已报价', '已成交', '已流失']

export const CHANNELS = ['电话', '微信', '拜访', '报价', '邮件']

export const RATINGS = ['A', 'B', 'C']

export const SIZES = ['不限规模', '10 人以下', '10-50 人', '50-200 人', '200-1000 人', '1000 人以上']

export const COLUMN_KEYS = [
  'region', 'industry', 'scale', 'products', 'status', 'contract', 'rating', 'tags',
  'lastFollowAt', 'nextFollowAt', 'sourceUrl', 'reason',
]

export const COLUMN_LABEL_KEYS = {
  region: 'table.region',
  industry: 'table.industry',
  scale: 'table.scale',
  products: 'table.products',
  status: 'table.status',
  contract: 'table.contract',
  rating: 'table.rating',
  tags: 'table.tags',
  lastFollowAt: 'table.lastFollow',
  nextFollowAt: 'table.nextFollow',
  sourceUrl: 'table.source',
  reason: 'table.reason',
}

export const COLUMN_WIDTHS = {
  region: 11,
  industry: 12,
  scale: 9,
  products: 17,
  status: 9,
  contract: 13,
  rating: 7,
  tags: 10,
  lastFollowAt: 10,
  nextFollowAt: 10,
  sourceUrl: 8,
  reason: 20,
}

const STATUS_KEYS = {
  '待联系': 'status.pending',
  '已联系': 'status.contacted',
  '已报价': 'status.quoted',
  '已成交': 'status.won',
  '已流失': 'status.lost',
}

const STATUS_CLASSES = {
  '待联系': '',
  '已联系': 'contacted',
  '已报价': 'quoted',
  '已成交': 'won',
  '已流失': 'lost',
}

const CHANNEL_KEYS = {
  '电话': 'channel.phone',
  '微信': 'channel.wechat',
  '拜访': 'channel.visit',
  '报价': 'channel.quote',
  '邮件': 'channel.mail',
}

export const statusKey = status => STATUS_KEYS[status] ?? 'status.pending'

export const statusClass = status => STATUS_CLASSES[status] ?? ''

export const channelKey = channel => CHANNEL_KEYS[channel] ?? 'channel.phone'

export const QUICK_NOTES = {
  '电话': '电话无人接，明天再打',
  '微信': '已加微信，等对方回复',
  '报价': '已发报价，等对方确认',
  '拜访': '约了下周上门拜访',
}

const CONTRACT_DAY = 24 * 3600 * 1000

export const CONTRACT_WARN_DAYS = 30

const CONTRACT_STATE_KEYS = {
  open: 'contract.state.open',
  active: 'contract.state.active',
  expiring: 'contract.state.expiring',
  expired: 'contract.state.expired',
  pending: 'contract.state.pending',
}

export const contractState = contract => {
  const end = Number(contract.endAt) || 0
  if (end === 0) return 'open'
  const now = Date.now()
  if (end < now) return 'expired'
  if (end - now <= CONTRACT_WARN_DAYS * CONTRACT_DAY) return 'expiring'
  if ((Number(contract.startAt) || 0) > now) return 'pending'
  return 'active'
}

export const contractStateKey = state => CONTRACT_STATE_KEYS[state] ?? CONTRACT_STATE_KEYS.active

export const contractDue = contract => {
  const state = contractState(contract)
  return state === 'expiring' || state === 'expired'
}

export const contractDaysLeft = contract => {
  const end = Number(contract.endAt) || 0
  return end === 0 ? 0 : Math.ceil((end - Date.now()) / CONTRACT_DAY)
}

export const customerContracts = (contracts, customerId) => contracts.filter(contract => contract.customerId === customerId)

export const featuredContract = (contracts, customerId) => {
  const list = customerContracts(contracts, customerId)
  if (list.length === 0) return null
  const due = list.filter(contractDue).sort((left, right) => left.endAt - right.endAt)[0]
  if (due !== undefined) return due
  return list.sort((left, right) => (right.endAt || Number.MAX_SAFE_INTEGER) - (left.endAt || Number.MAX_SAFE_INTEGER))[0]
}
