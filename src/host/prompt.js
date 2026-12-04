const SCHEMA_LINE = '只输出 JSON，不要解释，不要 Markdown 代码块。结构：\n{"summary":"一句话概括这批线索","tabName":"6 字以内的分组名，形如「板材客户」","customers":[{"name":"企业全称","region":"所在省市","industry":"细分行业","scale":"规模判断，如 50-200 人","products":"主营产品","website":"官网地址","phone":"公开电话","reason":"为什么符合需求，40 字以内","tags":["特征标签"],"sourceIndex":1}]}'

const RULES_STRICT = `规则：
1. 只能使用资料里出现过的企业，绝不虚构企业、电话、网址。
2. 资料里没有的字段留空字符串，不要猜。
3. sourceIndex 是该企业所在资料的编号（资料以 [1] [2] 编号），必填。
4. 最多 15 家，按匹配度从高到低排序。
5. phone 只在资料中出现公开电话时填写，否则留空。
6. 「XX黄页」「XX厂家列表」「XX批发市场」这类列表页，只从摘要里出现的企业名取样，不要把列表页标题当成企业名。
7. 一家企业的名字写成工商全称，不要带「厂家」「有限公司黄页」这类后缀。`

const RULES_RELAXED = `规则：
1. 资料里能确认的企业优先列出，sourceIndex 填该企业的资料编号。
2. 资料里往往只有百科、资讯页，未必有企业。挑不出企业时，必须凭行业知识补充该地域、该行业真实存在、网上能查到的企业（当地知名厂、上市公司、产业园区企业、招聘信息里出现过的公司），至少 5 家，customers 不得为空数组。
3. 补充的企业 sourceIndex 填 0，reason 必须以「资料未确认：」开头，说明推荐依据。
4. 电话、网址、规模这些没有把握的字段留空字符串，不要编造。
5. 最多 15 家，按匹配度从高到低排序。`

export const PLAN_SYSTEM = `你是 B2B 获客检索规划助手。把用户想找的客户类型变成能在中文搜索引擎上跑出企业名单的检索词。

只输出 JSON，不要解释，不要 Markdown 代码块。结构：
{"queries":["检索词 1","检索词 2","检索词 3"]}

规则：
1. 输出 3 条中文检索词，每条 2-4 个词，用空格分隔。
2. 检索词要像真实采购人员会搜的，例如「临沂 板材 家具厂 采购」「临沂 板材 加工厂 联系方式」。
3. 最多一条用 site: 限定在黄页或名录站，例如 site:11467.com、site:1688.com。
4. 不要出现「需要」「想找」「有哪些」「推荐」这类口语词，也不要用英文。
5. 三条分别覆盖：具体厂家、行业名录、带联系方式的页面。`

export const buildPlanPrompt = ({ query, filters = {}, titles = [] }) => {
  const lines = [`用户想找的客户：${query}`, ...filterLines(filters)]
  if (titles.length > 0) {
    const sample = titles.map(title => String(title ?? '').slice(0, 40)).filter(Boolean).slice(0, 8)
    if (sample.length > 0) lines.push(`已经搜到的结果（换个角度，别重复）：${sample.join(' / ')}`)
  }
  return `${lines.join('\n')}\n\n只输出 JSON。`
}

export const buildSearchSystem = allowUnverified => `你是 toB 客户线索整理助手。你会收到一份联网检索资料和用户想找的客户类型，请整理出可以直接打电话的客户名单。

${SCHEMA_LINE}

${allowUnverified ? RULES_RELAXED : RULES_STRICT}`

const filterLines = filters => {
  const lines = []
  if (filters.region) lines.push(`目标地域：${filters.region}`)
  if (filters.scale) lines.push(`企业规模：${filters.scale}`)
  if (filters.feature) lines.push(`采购特征：${filters.feature}`)
  if (filters.exclude) lines.push(`排除：${filters.exclude}`)
  return lines
}

export const buildSearchPrompt = ({ query, filters, sources, strict, allowUnverified }) => {
  const material = sources
    .map((source, index) => {
      const body = String(source.summary ?? source.snippet ?? '').replace(/\s+/g, ' ').slice(0, 300)
      return `[${index + 1}] ${source.title ?? '无标题'}\n链接：${source.url}\n摘要：${body}`
    })
    .join('\n\n')
  const requirement = [`用户想找的客户：${query}`, ...filterLines(filters)].join('\n')
  const tail = strict
    ? '上一次输出不是合法 JSON。这次只输出 JSON 本身，第一个字符必须是 {。'
    : allowUnverified
      ? '资料里可能没有企业。按规则整理：能确认的优先，其余按「资料未确认」补齐，customers 至少 5 家。'
      : '请依据资料整理客户名单。'
  return `${requirement}\n\n资料：\n${material}\n\n${tail}`
}

export const KNOWLEDGE_SYSTEM = `你是 toB 客户线索整理助手。用户会给出想找的客户类型，你要凭公开认知列出真实存在的企业候选，供销售逐一核实。

${SCHEMA_LINE}

规则：
1. 只列真实存在、网上能查到的企业，绝不编造公司名。
2. 每条 reason 以「资料未确认：」开头，说明为什么可能符合需求。
3. 电话、网址、规模、地址没有把握就留空字符串，不要猜。
4. customers 至少 5 家、最多 15 家，按匹配度排序，不得返回空数组。
5. sourceIndex 固定填 0。`

export const buildKnowledgePrompt = ({ query, filters = {} }) => {
  const requirement = [`用户想找的客户：${query}`, ...filterLines(filters)].join('\n')
  return `${requirement}\n\n检索资料里没有可用的企业。请换一个思路：直接列出符合上述需求的真实企业候选（至少 5 家），reason 以「资料未确认：」开头。只输出 JSON。`
}

export const TALK_SYSTEM = `你是 toB 销售助手，帮销售写发给客户的开场白和跟进话术。要求：中文，口语，像真人微信聊天，不超过 120 字，不要出现"您好，我是"这种空话，直接说清来意和价值，不承诺做不到的事。
只输出话术正文，不要解释，不要加引号。`

export const buildTalkPrompt = ({ customer, followups, kind }) => {
  const facts = [
    `公司：${customer.name}`,
    customer.industry === '' ? '' : `行业：${customer.industry}`,
    customer.region === '' ? '' : `地区：${customer.region}`,
    customer.products === '' ? '' : `主营：${customer.products}`,
    customer.scale === '' ? '' : `规模：${customer.scale}`,
    customer.tags.length === 0 ? '' : `标签：${customer.tags.join('、')}`,
  ].filter(Boolean).join('\n')
  const history = followups.length === 0
    ? '还没有联系过这家客户。'
    : followups.map(item => `${new Date(item.at).toLocaleDateString('zh-CN')} ${item.channel}：${item.content}`).join('\n')
  const task = kind === 'followup'
    ? '写一段下一次跟进时发给对方的话，基于上面的沟通记录往前推进一步。'
    : '写一段第一次联系对方时发的开场白，目标是拿到对方的采购负责人联系方式或约一次简短沟通。'
  return `客户信息：\n${facts}\n\n沟通记录：\n${history}\n\n${task}`
}

export const ENRICH_SYSTEM = `你是企业信息核对助手。资料里是关于某一家企业的公开信息，请抽取可以直接用来联系的字段。

只输出 JSON，不要解释，不要 Markdown 代码块。结构：
{"region":"省市区","address":"详细地址，到门牌号","phone":"公开电话","website":"官网地址","products":"主营产品","scale":"规模判断","industry":"细分行业","sourceIndex":1}

规则：
1. 只填资料里明确出现的内容，没有就填空字符串，绝不猜测或编造。
2. 电话按资料原样保留：11 位手机号、带区号的座机都算，多个只留第一个；带 * 的打码号码一律不要输出。
3. 网页正文里「电话 / 联系方式 / 手机」附近的号码优先采用，但号码必须出现在同一份资料里。
4. address 只要到门牌号，不要重复公司名。
5. sourceIndex 是这条信息所在的资料编号。`

export const buildEnrichPrompt = ({ name, sources, pages = [] }) => {
  const material = sources
    .map((source, index) => {
      const body = String(source.summary ?? source.snippet ?? '').replace(/\s+/g, ' ').slice(0, 400)
      return `[${index + 1}] ${source.title ?? '无标题'}\n链接：${source.url}\n摘要：${body}`
    })
    .join('\n\n')
  const pageText = pages
    .map((page, index) => `[网页${index + 1}] ${page.url}\n正文：${String(page.text).replace(/\s+/g, ' ').slice(0, 1500)}`)
    .join('\n\n')
  return `目标企业：${name}\n\n资料：\n${material}\n\n${pageText === '' ? '' : `网页正文：\n${pageText}\n\n`}请只针对「${name}」输出 JSON。`
}
