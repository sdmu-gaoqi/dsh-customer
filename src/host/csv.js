const HEADER_FIELDS = {
  公司名: 'name',
  客户名称: 'name',
  名称: 'name',
  name: 'name',
  地域: 'region',
  地区: 'region',
  region: 'region',
  地址: 'address',
  address: 'address',
  细分行业: 'industry',
  行业: 'industry',
  industry: 'industry',
  规模: 'scale',
  scale: 'scale',
  主营产品: 'products',
  产品: 'products',
  products: 'products',
  官网: 'website',
  网址: 'website',
  website: 'website',
  电话: 'phone',
  phone: 'phone',
  电话状态: 'phoneStatus',
  状态: 'status',
  status: 'status',
  评级: 'rating',
  rating: 'rating',
  标签: 'tags',
  tags: 'tags',
  来源链接: 'sourceUrl',
  来源网址: 'sourceUrl',
  sourceurl: 'sourceUrl',
  推荐理由: 'reason',
  理由: 'reason',
  reason: 'reason',
  备注: 'note',
  note: 'note',
  最近跟进: 'lastFollowAt',
  下次跟进: 'nextFollowAt',
  收录时间: 'createdAt',
}

const TIME_FIELDS = new Set(['lastFollowAt', 'nextFollowAt', 'createdAt'])

const normalizeHeader = value => String(value ?? '').replace(/\s+/g, '').replace(/^\uFEFF/, '').toLowerCase()

const fieldOfHeader = value => {
  const cell = String(value ?? '').replace(/\s+/g, '').replace(/^\uFEFF/, '')
  return HEADER_FIELDS[cell] ?? HEADER_FIELDS[cell.toLowerCase()] ?? ''
}

const parseTime = value => {
  const body = String(value ?? '').trim()
  if (body === '') return 0
  const match = body.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/)
  if (match === null) {
    const stamp = Date.parse(body)
    return Number.isNaN(stamp) ? 0 : stamp
  }
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4] ?? 0),
    Number(match[5] ?? 0),
    Number(match[6] ?? 0),
  )
  return date.getTime()
}

const splitTags = value => String(value ?? '')
  .split(/[、,，;；|]+/)
  .map(item => item.trim())
  .filter(Boolean)

export const parseCsv = source => {
  const input = String(source ?? '').replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index]
    if (quoted) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          cell += '"'
          index += 1
        } else {
          quoted = false
        }
        continue
      }
      cell += char
      continue
    }
    if (char === '"') {
      quoted = true
      continue
    }
    if (char === ',') {
      row.push(cell)
      cell = ''
      continue
    }
    if (char === '\r') continue
    if (char === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
      continue
    }
    cell += char
  }
  row.push(cell)
  rows.push(row)
  return rows.filter(item => item.some(value => String(value).trim() !== ''))
}

export const readCustomerRows = content => {
  const rows = parseCsv(content)
  if (rows.length < 2) return []
  const header = rows[0]
  const fields = header.map(fieldOfHeader)
  if (!fields.includes('name')) return []
  const items = []
  for (const cells of rows.slice(1)) {
    const item = { tags: [] }
    let filled = false
    fields.forEach((field, index) => {
      if (field === '') return
      const raw = String(cells[index] ?? '').trim()
      if (field === 'tags') {
        item.tags = splitTags(raw)
        if (item.tags.length > 0) filled = true
        return
      }
      if (field === 'phoneStatus') {
        item.phoneVerified = /已核对|已核实|verified|true/i.test(raw)
        return
      }
      if (TIME_FIELDS.has(field)) {
        item[field] = parseTime(raw)
        return
      }
      item[field] = raw
      if (raw !== '') filled = true
    })
    if (filled && String(item.name ?? '') !== '') items.push(item)
  }
  return items
}

export const groupNameOfFile = filename => {
  const base = String(filename ?? '').split(/[\\/]/).pop() ?? ''
  const name = base.replace(/\.csv$/i, '').trim()
  if (name === '' || normalizeHeader(name) === 'customers') return '导入的分组'
  return name
}
