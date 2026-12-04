import { ENRICH_SYSTEM, buildEnrichPrompt, buildKnowledgePrompt, buildSearchSystem, KNOWLEDGE_SYSTEM, TALK_SYSTEM, buildPlanPrompt, buildSearchPrompt, buildTalkPrompt, PLAN_SYSTEM } from './prompt.js'
import { contactPageUrls, crawlSources, fetchPageText } from './engine.js'
import { extractPhonesNear, parseContactText } from './contacts.js'
import { addSearch } from './store.js'

const MAX_RESULTS = 15

const clean = value => (typeof value === 'string' ? value.trim() : '')

const messageOf = error => (error instanceof Error ? error.message : String(error))

const failureMessage = failure => {
  const code = failure?.code
  const detail = failure?.message
  if (code === 'MISSING_CREDENTIAL' || code === 'AUTH' || code === 'INVALID_CREDENTIAL') return '模型凭据不可用，请先在 DSH 设置里登录或配置 API Key'
  if (code === 'QUOTA' || code === 'ACCOUNT_QUOTA') return '模型额度已用尽'
  if (code === 'RATE_LIMIT') return '模型调用太频繁，稍后再试'
  if (detail) return String(detail)
  return code === undefined ? '模型调用返回了未知错误' : `模型调用失败（${code}）`
}

export const buildFallbackQueries = ({ query, filters = {} }) => {
  const body = clean(query)
  const region = clean(filters.region)
  const base = region !== '' && !body.includes(region) ? `${body} ${region}` : body
  const extra = [clean(filters.feature), clean(filters.scale)].filter(Boolean).join(' ')
  const exclude = clean(filters.exclude)
  const tail = exclude === '' ? '' : ` -${exclude}`
  const queries = [
    `${base} ${extra}${tail}`,
    `${base} 厂家${tail}`,
    `${base} 公司${tail}`,
  ]
  return [...new Set(queries.map(item => item.replace(/\s+/g, ' ').trim()).filter(Boolean))]
}

const parseChunk = (body, open, close) => {
  const start = body.indexOf(open)
  const end = body.lastIndexOf(close)
  if (start < 0 || end <= start) return null
  try {
    return JSON.parse(body.slice(start, end + 1))
  } catch {
    return null
  }
}

const parseJson = value => {
  const body = String(value ?? '').replace(/```(?:json)?/gi, '').trim()
  const object = parseChunk(body, '{', '}')
  const array = parseChunk(body, '[', ']')
  const objectOk = object !== null && typeof object === 'object' && !Array.isArray(object)
  if (Array.isArray(array) && array.length > 0 && (!objectOk || !Array.isArray(object.customers))) {
    return { customers: array, summary: objectOk ? clean(object.summary) : '', tabName: objectOk ? clean(object.tabName) : '' }
  }
  if (objectOk) return object
  return Array.isArray(array) ? { customers: array } : null
}

const nameKey = name => String(name ?? '').replace(/[\s（）()、,，]/g, '').replace(/(股份有限公司|有限责任公司|有限公司|公司)$/, '').toLowerCase()

const FIELD_ALIASES = {
  name: ['name', 'company', 'companyName', '公司', '公司名', '公司名称', '企业', '企业名称'],
  region: ['region', 'city', 'area', 'province', '地域', '地区', '城市'],
  address: ['address', 'addr', '地址'],
  industry: ['industry', '行业', '细分行业'],
  scale: ['scale', 'size', '规模'],
  products: ['products', 'product', '主营', '主营产品'],
  website: ['website', 'url', 'homepage', '官网'],
  phone: ['phone', 'tel', 'telephone', 'mobile', '电话'],
  reason: ['reason', 'why', '理由', '推荐理由'],
}

const readField = (row, field) => {
  for (const alias of FIELD_ALIASES[field]) {
    const value = row[alias]
    if (typeof value === 'string' && value.trim() !== '') return value.trim()
  }
  return ''
}

const readTags = row => {
  const value = row.tags ?? row.标签
  if (Array.isArray(value)) return value.map(clean).filter(Boolean).slice(0, 6)
  const body = clean(value)
  return body === '' ? [] : body.split(/[、,，]/).map(clean).filter(Boolean).slice(0, 6)
}

const normalizeCustomers = (payload, sources) => {
  const rows = Array.isArray(payload) ? payload
    : Array.isArray(payload?.customers) ? payload.customers
      : Array.isArray(payload?.companies) ? payload.companies
        : Array.isArray(payload?.data) ? payload.data
          : []
  const seen = new Set()
  const customers = []
  for (const row of rows) {
    if (row === null || typeof row !== 'object') continue
    const name = readField(row, 'name')
    if (name === '') continue
    const key = nameKey(name)
    if (seen.has(key)) continue
    seen.add(key)
    const index = Number(row.sourceIndex ?? row.source ?? row.index)
    const source = Number.isInteger(index) && index > 0 ? sources[index - 1] : undefined
    customers.push({
      name,
      region: readField(row, 'region'),
      address: readField(row, 'address'),
      industry: readField(row, 'industry'),
      scale: readField(row, 'scale'),
      products: readField(row, 'products'),
      website: readField(row, 'website'),
      phone: readField(row, 'phone'),
      phoneVerified: false,
      reason: readField(row, 'reason'),
      tags: readTags(row),
      sourceUrl: clean(source?.url),
      sourceTitle: clean(source?.title),
    })
    if (customers.length >= MAX_RESULTS) break
  }
  return customers
}

const fallbackTabName = query => {
  const body = clean(query).replace(/[，,。.;；:：]/g, ' ')
  const first = body.split(/\s+/).find(Boolean) ?? ''
  const cut = first.slice(0, 6)
  return cut === '' ? '新分组' : `${cut}客户`
}

const resolveModel = async (ctx, settings, wanted) => {
  const llm = ctx.get('llm')
  if (llm === undefined) throw new Error('模型服务不可用')
  if (wanted !== undefined && wanted !== null && typeof wanted.provider === 'string' && typeof wanted.model === 'string') {
    return { provider: wanted.provider, model: wanted.model }
  }
  if (settings.lastModel !== null && settings.lastModel !== undefined) return settings.lastModel
  for (const provider of llm.listProviders()) {
    try {
      const models = await llm.listModels(provider.id)
      const first = models[0]
      if (first !== undefined) return { provider: provider.id, model: first.id }
    } catch {
      continue
    }
  }
  throw new Error('没有可用模型，请先在 DSH 里配置模型提供方')
}

const generate = async (llm, model, { system, prompt, maxTokens, temperature, signal }) => {
  const chunks = []
  let truncated = false
  const stream = llm.stream({
    provider: model.provider,
    model: model.model,
    system,
    messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
    temperature: temperature ?? 0.2,
    maxTokens,
    signal,
  })
  for await (const chunk of stream) {
    if (chunk.type === 'text-delta') chunks.push(chunk.text)
    if (chunk.type !== 'finish') continue
    const reason = chunk.reason ?? {}
    if (reason.kind === 'aborted') throw new Error('已取消')
    if (reason.kind === 'error') throw new Error(failureMessage(reason.failure))
    if (reason.kind === 'max-tokens') truncated = true
  }
  return { text: chunks.join(''), truncated }
}

const PLAN_LIMIT = 4
const RETRY_BELOW = 6

const planQueries = async (llm, model, { query, filters, titles = [], signal }) => {
  try {
    const answer = await generate(llm, model, {
      system: PLAN_SYSTEM,
      prompt: buildPlanPrompt({ query, filters, titles }),
      maxTokens: 400,
      temperature: 0.2,
      signal,
    })
    const body = String(answer.text ?? '').replace(/```(?:json)?/gi, '').trim()
    const chunk = parseChunk(body, '{', '}')
    const queries = (Array.isArray(chunk?.queries) ? chunk.queries : [])
      .map(clean)
      .filter(item => item !== '')
    if (queries.length > 0) return [...new Set(queries)].slice(0, PLAN_LIMIT)
  } catch (error) {
    if (signal?.aborted === true) throw error
  }
  return buildFallbackQueries({ query, filters }).slice(0, PLAN_LIMIT)
}

export async function* runSearch(ctx, settings, payload, signal) {
  const llm = ctx.get('llm')
  if (llm === undefined) {
    yield { type: 'error', message: '模型服务不可用' }
    return
  }
  const query = clean(payload.query)
  if (query === '') {
    yield { type: 'error', message: '先写清楚要找什么客户' }
    return
  }
  const filters = payload.filters ?? {}
  const model = await resolveModel(ctx, settings, payload.model)

  yield { type: 'phase', message: '正在让模型拆检索词…' }
  const queries = await planQueries(llm, model, { query, filters, signal })
  if (signal?.aborted === true) return
  yield { type: 'phase', message: `检索词：${queries.join(' · ')}` }

  let engines = ''
  const merged = new Map()
  try {
    const crawled = await crawlSources(queries, query, signal)
    engines = crawled.engines.join(' / ')
    for (const source of crawled.sources) merged.set(source.url, source)
  } catch (error) {
    if (signal?.aborted === true) return
    yield {
      type: 'error',
      code: 'SEARCH_FAILED',
      message: '联网检索没跑通',
      detail: messageOf(error),
      hint: '搜索引擎页面偶尔会拦截请求，稍后再试一次；一直失败可以换个网络环境再搜。',
    }
    return
  }

  if (merged.size < RETRY_BELOW) {
    const more = await planQueries(llm, model, {
      query,
      filters,
      titles: [...merged.values()].map(source => source.title),
      signal,
    })
    const extra = more.filter(item => !queries.includes(item))
    if (extra.length > 0) {
      yield { type: 'phase', message: `资料偏少，再补一轮：${extra.join(' · ')}` }
      try {
        const second = await crawlSources(extra, query, signal)
        for (const source of second.sources) if (!merged.has(source.url)) merged.set(source.url, source)
        if (engines === '') engines = second.engines.join(' / ')
      } catch {
        // 补抓失败就用第一轮的资料
      }
    }
  }

  const sources = [...merged.values()].slice(0, 24)
  if (sources.length === 0) {
    yield {
      type: 'error',
      code: 'SEARCH_EMPTY',
      message: '没有检索到公开资料',
      detail: '',
      hint: '换个说法或放宽条件再试。',
    }
    return
  }
  yield { type: 'phase', message: `拿到 ${sources.length} 条资料，正在整理客户名单…` }

  let parsed = null
  let lastText = ''
  let customers = []
  for (let attempt = 0; attempt < 2 && parsed === null; attempt += 1) {
    if (signal?.aborted === true) return
    const answer = await generate(llm, model, {
      system: buildSearchSystem(false),
      prompt: buildSearchPrompt({ query, filters, sources, strict: attempt > 0 }),
      maxTokens: attempt === 0 ? 2600 : 4200,
      signal,
    })
    lastText = answer.text
    parsed = parseJson(answer.text)
  }

  customers = parsed === null ? [] : normalizeCustomers(parsed, sources)

  if (customers.length === 0) {
    yield { type: 'phase', message: '资料里没挑出企业，让模型按行业补齐名单…' }
    const answer = await generate(llm, model, {
      system: buildSearchSystem(true),
      prompt: buildSearchPrompt({ query, filters, sources, allowUnverified: true }),
      maxTokens: 3200,
      temperature: 0.4,
      signal,
    })
    lastText = answer.text
    const relaxed = parseJson(answer.text)
    if (relaxed !== null) {
      parsed = relaxed
      customers = normalizeCustomers(relaxed, sources)
    }
  }

  if (customers.length === 0) {
    yield { type: 'phase', message: '资料里没有企业，直接按行业列真实候选…' }
    const answer = await generate(llm, model, {
      system: KNOWLEDGE_SYSTEM,
      prompt: buildKnowledgePrompt({ query, filters }),
      maxTokens: 3200,
      temperature: 0.4,
      signal,
    })
    lastText = answer.text
    const known = parseJson(answer.text)
    if (known !== null) {
      parsed = known
      customers = normalizeCustomers(known, [])
    }
  }

  if (parsed === null) {
    yield {
      type: 'error',
      code: 'MODEL_OUTPUT',
      message: '模型没给出可用的客户名单',
      detail: `返回内容不是合法 JSON，或输出被截断。开头：${clean(lastText).slice(0, 160)}`,
      hint: '换个说法再试；反复失败时换一个更强的模型。',
    }
    return
  }

  if (customers.length === 0) {
    const samples = sources.slice(0, 3).map(source => clean(source.title)).filter(Boolean).join(' / ')
    const note = clean(parsed?.summary)
    yield {
      type: 'error',
      code: 'NO_MATCH',
      message: '没有整理出客户',
      detail: `检索到 ${sources.length} 条资料${engines === '' ? '' : `（来自 ${engines}）`}，模型没从里面认出企业${note === '' ? '' : `（模型说明：${note.slice(0, 60)}）`}。资料样例：${samples}`,
      hint: '把需求写得更具体（地域 + 品类 + 用途，如「临沂 板材 家具厂」），或换一个更强的模型再试。',
    }
    return
  }

  const tabName = clean(parsed.tabName).slice(0, 10) || fallbackTabName(query)
  const summary = clean(parsed.summary)
  const entry = addSearch({
    query,
    filters,
    provider: model.provider,
    model: model.model,
    resultCount: customers.length,
  })
  yield { type: 'result', data: { searchId: entry.id, summary, tabName, model, customers, enriching: true } }

  const limit = Math.min(customers.length, ENRICH_LIMIT)
  const enrichStartedAt = Date.now()
  for (let index = 0; index < limit; index += 1) {
    if (signal?.aborted === true) return
    if (Date.now() - enrichStartedAt > ENRICH_BUDGET_MS) break
    const customer = customers[index]
    yield { type: 'phase', message: `正在补充第 ${index + 1}/${limit} 家：${customer.name}` }
    try {
      const patch = await enrichCustomer(llm, model, customer, signal)
      if (Object.keys(patch).length > 0) {
        Object.assign(customer, patch)
        yield { type: 'enrich', name: customer.name, patch }
      }
    } catch {
      // 单家补全失败不影响整批结果
    }
  }

  yield { type: 'result', data: { searchId: entry.id, summary, tabName, model, customers, enriching: false } }
}
const ENRICH_LIMIT = 8
const ENRICH_BUDGET_MS = 90000

const searchOnce = async (query, signal) => {
  try {
    const result = await crawlSources([query], query, signal)
    return result.sources
  } catch {
    return []
  }
}

const CORE_SUFFIX = /(股份有限公司|有限责任公司|有限公司|公司|工厂|厂|商行|门市)$/

const coreName = name => String(name ?? '').replace(CORE_SUFFIX, '')

const readablePages = async (sources, name, signal) => {
  const urls = contactPageUrls(sources, 2)
  const core = coreName(name)
  const fetched = await Promise.all(urls.map(async url => ({ url, text: await fetchPageText(url, signal) })))
  return fetched.filter(page => page.text.length >= 80 && (core === '' || page.text.includes(core)))
}

const enrichCustomer = async (llm, model, customer, signal) => {
  const sources = await searchOnce(`${customer.name} 电话 地址 官网`, signal)
  const pages = await readablePages(sources, customer.name, signal)
  if (sources.length === 0 && pages.length === 0) return {}
  const answer = await generate(llm, model, {
    system: ENRICH_SYSTEM,
    prompt: buildEnrichPrompt({ name: customer.name, sources, pages }),
    maxTokens: 700,
    signal,
  })
  const parsed = parseJson(answer.text) ?? {}
  const patch = {}
  for (const field of ['region', 'address', 'phone', 'website', 'products', 'scale', 'industry']) {
    const value = clean(parsed[field])
    if (value !== '' && !/[*＊]/.test(value)) patch[field] = value
  }
  const snippets = sources.map(source => `${source.title ?? ''} ${source.snippet ?? ''}`).join(' ')
  const pageText = pages.map(page => page.text).join('\n')
  if (typeof patch.phone === 'string' && patch.phone !== '') {
    const digits = patch.phone.replace(/[^\d]/g, '')
    patch.phoneVerified = snippets.includes(patch.phone) || pageText.replace(/[^\d]/g, '').includes(digits)
  }
  const fromPage = pages.length === 0 ? null : parseContactText(pageText)
  if (patch.phone === undefined) {
    const core = coreName(customer.name)
    const found = pages.flatMap(page => extractPhonesNear(page.text, core))
    const phone = found[0] ?? fromPage?.phone ?? ''
    if (phone !== '') {
      patch.phone = phone
      patch.phoneVerified = true
    }
  }
  if (patch.address === undefined && fromPage !== null && fromPage.address !== '') patch.address = fromPage.address
  if (patch.website === undefined && fromPage !== null && fromPage.website !== '') patch.website = fromPage.website
  return patch
}

export const generateTalk = async (ctx, settings, payload) => {
  const llm = ctx.get('llm')
  if (llm === undefined) throw new Error('模型服务不可用')
  const customer = payload.customer
  if (customer === undefined || customer === null || clean(customer.name) === '') throw new Error('客户信息不完整')
  const model = await resolveModel(ctx, settings, settings.lastModel)
  const followups = Array.isArray(payload.followups) ? payload.followups : []
  const answer = await generate(llm, model, {
    system: TALK_SYSTEM,
    prompt: buildTalkPrompt({ customer, followups, kind: payload.kind === 'followup' ? 'followup' : 'opener' }),
    maxTokens: 600,
  })
  return clean(answer.text)
}
