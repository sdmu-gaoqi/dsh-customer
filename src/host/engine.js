const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const FETCH_TIMEOUT_MS = 8000
const BUDGET_MS = 20000
const HOST_LIMIT = 4
const QUERY_TARGET = 4
const GOOD_TARGET = 12
const MAX_SOURCES = 24

const ENTITIES = {
  '&nbsp;': ' ', '&ensp;': ' ', '&emsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
  '&ldquo;': '“', '&rdquo;': '”', '&middot;': '·', '&hellip;': '…', '&mdash;': '—',
}

const messageOf = error => (error instanceof Error ? error.message : String(error))

const stripTags = value => String(value ?? '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;|&ensp;|&emsp;|&amp;|&lt;|&gt;|&quot;|&#39;|&ldquo;|&rdquo;|&middot;|&hellip;|&mdash;/g, match => ENTITIES[match])
  .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
  .replace(/\s+/g, ' ')
  .replace(/(?<=[\u4e00-\u9fa5])\s+(?=[\u4e00-\u9fa5])/g, '')
  .trim()

export const fetchPageText = async (url, signal) => {
  try {
    return stripTags(await httpGet(url, signal, 5000)).slice(0, 6000)
  } catch {
    return ''
  }
}

const blocksOf = (html, marker) => String(html ?? '').split(marker).slice(1).map(raw => {
  const start = raw.indexOf('>')
  return start < 0 ? raw : raw.slice(start + 1)
})

const firstText = (block, patterns) => {
  for (const pattern of patterns) {
    const match = pattern.exec(block)
    if (match === null) continue
    const text = stripTags(match[1])
    if (text !== '') return text
  }
  return ''
}

const unwrapBingUrl = url => {
  if (!url.includes('bing.com/ck/a')) return url
  try {
    const target = new URL(url).searchParams.get('u') ?? ''
    if (!target.startsWith('a1')) return url
    return Buffer.from(target.slice(2).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
  } catch {
    return url
  }
}

const parseBing = html => {
  const sources = []
  for (const block of blocksOf(html, '<li class="b_algo"')) {
    const link = /<h2[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(block)
    if (link === null) continue
    const title = stripTags(link[2])
    if (title === '') continue
    sources.push({
      url: unwrapBingUrl(link[1]),
      title,
      snippet: firstText(block, [/<p[^>]*>([\s\S]*?)<\/p>/i]),
    })
  }
  return sources
}

const parse360 = html => {
  const sources = []
  for (const block of blocksOf(html, '<li class="res-list"')) {
    const heading = /<h3[^>]*>([\s\S]*?)<\/h3>/i.exec(block)
    if (heading === null) continue
    const direct = /data-mdurl="([^"]+)"/i.exec(block)
    const href = /<a[^>]+href="([^"]+)"/i.exec(block)
    const target = direct !== null ? direct[1] : href === null ? '' : href[1]
    if (target === '') continue
    const title = stripTags(heading[1])
    if (title === '') continue
    const snippet = firstText(block, [/data-result-summary[^>]*>([\s\S]*?)<\/span>/i, /<p[^>]*>([\s\S]*?)<\/p>/i])
    sources.push({
      url: target.replace(/&amp;/g, '&'),
      title,
      snippet: snippet.slice(0, 240),
    })
  }
  return sources
}

const parseBaidu = html => {
  const sources = []
  for (const block of blocksOf(html, '<div class="result c-container')) {
    const heading = /<h3[^>]*>([\s\S]*?)<\/h3>/i.exec(block)
    if (heading === null) continue
    const href = /href="(https?:\/\/[^"]+)"/i.exec(heading[1])
    if (href === null) continue
    const title = stripTags(heading[1])
    if (title === '') continue
    const body = stripTags(block).replace(title, '')
    sources.push({
      url: href[1].replace(/&amp;/g, '&'),
      title,
      snippet: body.slice(0, 200),
    })
  }
  return sources
}

const ENGINES = [
  { id: '360', url: query => `https://www.so.com/s?q=${encodeURIComponent(query)}`, parse: parse360 },
  { id: '百度', url: query => `https://www.baidu.com/s?wd=${encodeURIComponent(query)}`, parse: parseBaidu },
  { id: '必应', url: query => `https://cn.bing.com/search?q=${encodeURIComponent(query)}`, parse: parseBing },
]

const BLOCKED_HOSTS = ['360kan.com', 'hao.360.com', 'so.com', 'map.360.cn', 'map.so.com', 'baike.baidu.com', 'zhidao.baidu.com', 'map.baidu.com', 'qcc.com']

const hostOf = url => {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return ''
  }
}

const blocked = url => {
  const host = hostOf(url)
  return host === '' || BLOCKED_HOSTS.some(item => host === item || host.endsWith(`.${item}`))
}

const usableSources = sources => sources
  .filter(source => /^https?:\/\//.test(source.url) && source.title !== '' && !blocked(source.url))
  .slice(0, 20)

const GENERIC_TOKENS = new Set(['公司', '有限', '限公', '企业', '厂家', '供应', '供应商', '名单', '名录', '电话', '地址', '官网'])

const ENTERPRISE_HINT = /(有限公司|有限责任公司|股份|集团|工厂|厂|公司|企业|商行|门市|黄页|名录|企查|天眼查|爱企查|1688|阿里巴巴|顺企网|招聘)/

const anchorTokens = anchor => {
  const tokens = new Set()
  for (const piece of String(anchor ?? '').split(/[\s,，。.;；:：/|、]+/)) {
    const body = piece.trim()
    if (body.length < 2 || GENERIC_TOKENS.has(body)) continue
    tokens.add(body)
    for (let index = 0; index + 2 <= body.length; index += 1) {
      const gram = body.slice(index, index + 2)
      if (!GENERIC_TOKENS.has(gram)) tokens.add(gram)
    }
  }
  return [...tokens]
}

const keepRelevant = (sources, tokens) => {
  if (tokens.length === 0) return sources
  return sources
    .map(source => {
      const haystack = `${source.title} ${source.snippet}`
      const hits = tokens.filter(token => haystack.includes(token)).length
      const hint = ENTERPRISE_HINT.test(haystack) ? 1 : 0
      return { source, hits, score: hits * 2 + hint }
    })
    .filter(row => row.hits >= 2 || (row.hits >= 1 && row.score >= 3))
    .sort((left, right) => right.score - left.score)
    .map(row => row.source)
}

export const httpGet = async (url, signal, timeoutMs = FETCH_TIMEOUT_MS) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const relay = () => controller.abort()
  signal?.addEventListener?.('abort', relay)
  try {
    const response = await fetch(url, {
      headers: {
        'user-agent': USER_AGENT,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'zh-CN,zh;q=0.9',
      },
      redirect: 'follow',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.text()
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener?.('abort', relay)
  }
}

export const crawlSources = async (queries, anchor, signal) => {
  const tokens = anchorTokens(anchor)
  const seen = new Set()
  const hosts = new Map()
  const sources = []
  const engines = []
  const failures = []
  const startedAt = Date.now()
  for (const query of queries) {
    let gained = 0
    for (const engine of ENGINES) {
      if (signal?.aborted === true) throw new Error('已取消')
      if (gained >= QUERY_TARGET) break
      if (Date.now() - startedAt > BUDGET_MS) break
      try {
        const html = await httpGet(engine.url(query), signal)
        const ranked = keepRelevant(usableSources(engine.parse(html)), tokens)
        if (ranked.length === 0) {
          failures.push(`${engine.id} 没有相关结果`)
          continue
        }
        for (const source of ranked) {
          if (seen.has(source.url)) continue
          const host = hostOf(source.url)
          if ((hosts.get(host) ?? 0) >= HOST_LIMIT) continue
          seen.add(source.url)
          hosts.set(host, (hosts.get(host) ?? 0) + 1)
          sources.push(source)
          gained += 1
        }
        if (gained > 0 && !engines.includes(engine.id)) engines.push(engine.id)
      } catch (error) {
        if (signal?.aborted === true) throw new Error('已取消')
        failures.push(`${engine.id} ${messageOf(error)}`)
      }
    }
    if (sources.length >= GOOD_TARGET) break
  }
  if (sources.length === 0) throw new Error(failures.join('；') || '搜索引擎没有返回结果')
  return { sources: sources.slice(0, MAX_SOURCES), engines, failures }
}

const DETAIL_HOSTS = ['11467.com', '1688.com', 'huangye88.com', 'b2b168.com', 'china.cn', 'made-in-china.com', 'qy.58.com', 'shuidi.cn', 'qichamao.com', 'zhaopin.com', 'liepin.com', 'kanzhun.com', 'jobui.com', 'gongsi.com', 'qianzhan.com']

const RENDER_ONLY_HOSTS = ['aiqicha.baidu.com', 'qcc.com', 'tianyancha.com', 'qixin.com', 'maimai.cn', 'weibo.com', 'douyin.com']

const detailScore = url => {
  const host = hostOf(url)
  let score = 0
  if (DETAIL_HOSTS.some(item => host === item || host.endsWith(`.${item}`))) score += 3
  if (/\/(qiye|company|co|shop|vip|gongsi|info|f)\//i.test(url)) score += 2
  return score
}

export const contactPageUrls = (sources, limit = 3) => sources
  .filter(source => {
    const host = hostOf(source.url)
    return host !== '' && !RENDER_ONLY_HOSTS.some(item => host === item || host.endsWith(`.${item}`))
  })
  .sort((left, right) => detailScore(right.url) - detailScore(left.url))
  .slice(0, limit)
  .map(source => source.url)
