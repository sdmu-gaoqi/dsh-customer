export type ModelRef = { provider: string; model: string }

export type ModelProvider = {
  id: string
  name: string
  models: { id: string; name: string }[]
}

export type ModelCatalog = {
  providers: ModelProvider[]
  last: ModelRef | null
}

export type Customer = {
  id: string
  tabId: string
  name: string
  region: string
  address: string
  industry: string
  scale: string
  products: string
  website: string
  phone: string
  phoneVerified: boolean
  sourceUrl: string
  sourceTitle: string
  reason: string
  rating: string
  tags: string[]
  status: string
  note: string
  createdAt: number
  updatedAt: number
  lastFollowAt: number
  nextFollowAt: number
}

export type Tab = {
  id: string
  name: string
  keyword: string
  createdAt: number
  count: number
}

export type Followup = {
  id: string
  customerId: string
  at: number
  channel: string
  content: string
  nextFollowAt: number
}

export type Contract = {
  id: string
  customerId: string
  title: string
  no: string
  startAt: number
  endAt: number
  amount: string
  note: string
  createdAt: number
  updatedAt: number
}

export type SearchRecord = {
  id: string
  query: string
  createdAt: number
  provider: string
  model: string
  resultCount: number
  collectedCount: number
}

export type Snapshot = {
  ok: boolean
  settings: { dataPath: string; columns: string[]; lastModel: ModelRef | null }
  dataPath: string
  notice: string | null
  tabs: Tab[]
  customers: Customer[]
  followups: Followup[]
  contracts: Contract[]
  searches: SearchRecord[]
}

export type ResultItem = {
  name: string
  region: string
  address: string
  industry: string
  scale: string
  products: string
  website: string
  phone: string
  phoneVerified?: boolean
  reason: string
  tags: string[]
  sourceUrl: string
  sourceTitle: string
}

export type SearchResult = {
  searchId: string
  summary: string
  tabName: string
  model: ModelRef
  customers: ResultItem[]
}

export type MutationResult = Snapshot & {
  added?: number
  skipped?: string[]
  tabId?: string
}

export type TFn = (key: string) => string

export type ColumnKey =
  | 'region'
  | 'industry'
  | 'scale'
  | 'products'
  | 'status'
  | 'contract'
  | 'rating'
  | 'tags'
  | 'lastFollowAt'
  | 'nextFollowAt'
  | 'sourceUrl'
  | 'reason'
