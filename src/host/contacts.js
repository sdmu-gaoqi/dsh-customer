const UNREAL = [
  /^(\d)\1{6,}$/,
  /^0?1234567890?$/,
  /^1[3-9]0{9}$/,
  /^1(?:23|34|45|56|67|78|89)\d{8}$/,
]

const isReal = value => {
  const digits = String(value).replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 12) return false
  return !UNREAL.some(pattern => pattern.test(digits))
}

const tidy = value => String(value ?? '')
  .replace(/\s*(附近公司|查看地图|复制|查看更多|展开|收起|更多电话|同电话企业).*$/u, '')
  .replace(/\s+/g, ' ')
  .trim()

const pick = (body, patterns) => {
  for (const pattern of patterns) {
    const match = pattern.exec(body)
    if (match === null) continue
    const value = tidy(match[1])
    if (value !== '') return value
  }
  return ''
}

export const extractPhones = value => {
  const body = String(value ?? '')
  const found = [
    ...(body.match(/(?<!\d)1[3-9]\d{9}(?!\d)/g) ?? []),
    ...(body.match(/(?<!\d)0\d{2,3}[-\s]?\d{7,8}(?!\d)/g) ?? []),
  ]
  const seen = new Set()
  return found
    .filter(item => isReal(item))
    .map(item => item.replace(/\s+/g, ''))
    .filter(item => {
      if (seen.has(item)) return false
      seen.add(item)
      return true
    })
}

export const extractPhonesNear = (value, keyword) => {
  const body = String(value ?? '')
  const core = String(keyword ?? '').trim()
  const index = core === '' ? -1 : body.indexOf(core)
  if (index < 0) return []
  return extractPhones(body.slice(Math.max(0, index - 200), index + 900))
}

export const extractEmail = value => {
  const match = String(value ?? '').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/)
  return match === null ? '' : match[0]
}

export const extractSite = value => {
  const body = String(value ?? '')
  const labeled = /(?:官网|网址|网站)[：:]\s*((?:https?:\/\/)?[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/[^\s，。；]*)?)/.exec(body)
  if (labeled !== null) return labeled[1]
  const plain = body.match(/https?:\/\/(?!.*(?:baidu|so\.com|bing|google)\.)[^\s，。；)）"']{4,120}/)
  return plain === null ? '' : plain[0]
}

export const parseContactText = value => {
  const body = String(value ?? '').replace(/\r/g, '\n')
  const labeled = pick(body, [
    /(?:联系电话|固定电话|公司电话|电话|手机号|手机)[：:]\s*([\d\-\s()+]{7,24})/u,
  ])
  const phone = isReal(labeled === '' ? '' : labeled)
    ? labeled.replace(/[^\d-]/g, '')
    : (extractPhones(body)[0] ?? '')
  return {
    phone,
    address: pick(body, [/(?:注册地址|办公地址|工厂地址|公司地址|地址)[：:]\s*([^\n]{4,80})/u]),
    website: extractSite(body),
    email: extractEmail(body),
    legalPerson: pick(body, [/(?:法定代表人|法人代表|投资人|法人)[：:]\s*([^\s\n，。]{2,12})/u]),
    capital: pick(body, [/(?:注册资本|注册资金)[：:]\s*([^\n]{2,30})/u]),
    registeredAt: pick(body, [/(?:注册时间|成立时间|成立日期|注册日期)[：:]\s*([\d]{4}[-/年]\d{1,2}[-/月]\d{1,2}日?)/u]),
    creditCode: pick(body, [/(?:统一社会信用代码|信用代码)[：:]\s*([0-9A-Z]{18})/u]),
  }
}

export const noteFromContact = parsed => [
  parsed.legalPerson === '' ? '' : `法人 ${parsed.legalPerson}`,
  parsed.capital === '' ? '' : `注册资本 ${parsed.capital}`,
  parsed.registeredAt === '' ? '' : `注册时间 ${parsed.registeredAt}`,
  parsed.creditCode === '' ? '' : `统一社会信用代码 ${parsed.creditCode}`,
  parsed.email === '' ? '' : `邮箱 ${parsed.email}`,
].filter(Boolean).join(' · ')
