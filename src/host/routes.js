import path from 'node:path'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import {
  addFollowup,
  attachContractFile,
  backupStore,
  collectCustomers,
  createCustomer,
  currentPath,
  deleteContract,
  deleteCustomer,
  deleteTab,
  importCustomers,
  loadNotice,
  markSearchCollected,
  openStore,
  readContractFile,
  removeContractFile,
  renameTab,
  saveContract,
  snapshot,
  tabWithCount,
  updateCustomer,
  upsertTab,
} from './store.js'
import { groupNameOfFile, readCustomerRows } from './csv.js'
import { noteFromContact, parseContactText } from './contacts.js'
import { copyTree } from './files.js'
import { ALL_COLUMNS, writeSettings } from './settings.js'
import { generateTalk, runSearch } from './search.js'

const BASE = '/api/dsh-customer'

const messageOf = error => (error instanceof Error ? error.message : String(error))

const json = (value, status = 200) => new Response(JSON.stringify(value), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
})

const readJson = async request => {
  try {
    const body = await request.json()
    return body !== null && typeof body === 'object' ? body : {}
  } catch {
    return {}
  }
}

const buildSnapshot = settings => {
  const data = snapshot()
  return {
    ok: true,
    settings: {
      dataPath: settings.dataPath,
      columns: settings.columns,
      lastModel: settings.lastModel,
    },
    dataPath: currentPath(),
    notice: loadNotice(),
    tabs: data.tabs.map(tabWithCount),
    customers: data.customers,
    followups: data.followups,
    contracts: data.contracts,
    searches: data.searches.slice(-20).reverse(),
  }
}

const formatTime = value => (Number(value) > 0 ? new Date(Number(value)).toLocaleString('zh-CN') : '')

const MIME_TYPES = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  txt: 'text/plain; charset=utf-8',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ofd: 'application/ofd',
  zip: 'application/zip',
  rar: 'application/vnd.rar',
}

const PREVIEW_TYPES = new Set(['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt'])

const csvCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`

const buildCsv = (tabId) => {
  const data = snapshot()
  const tab = data.tabs.find(item => item.id === tabId)
  if (tab === undefined) throw new Error('分组不存在')
  const header = ['公司名', '地域', '地址', '细分行业', '规模', '主营产品', '官网', '电话', '电话状态', '状态', '评级', '标签', '来源链接', '推荐理由', '维护合同', '合同到期', '最近跟进', '下次跟进', '收录时间']
  const rows = data.customers
    .filter(customer => customer.tabId === tabId)
    .sort((left, right) => right.createdAt - left.createdAt)
    .map(customer => {
      const contracts = data.contracts.filter(item => item.customerId === customer.id)
      const latest = contracts.filter(item => Number(item.endAt) > 0).sort((left, right) => right.endAt - left.endAt)[0]
      return [
        customer.name,
        customer.region,
        customer.address,
        customer.industry,
        customer.scale,
        customer.products,
        customer.website,
        customer.phone,
        customer.phone === '' ? '' : customer.phoneVerified ? '已核对' : '未验证',
        customer.status,
        customer.rating,
        (customer.tags ?? []).join('、'),
        customer.sourceUrl,
        customer.reason,
        contracts.length === 0 ? '' : `${contracts.length} 份`,
        latest === undefined ? '' : formatTime(latest.endAt),
        formatTime(customer.lastFollowAt),
        formatTime(customer.nextFollowAt),
        formatTime(customer.createdAt),
      ].map(csvCell).join(',')
    })
  return { tab, body: `\uFEFF${[header.map(csvCell).join(','), ...rows].join('\r\n')}` }
}

export const registerRoutes = (ctx, settings) => {
  const connection = ctx.connection

  const register = (route, handler) => ctx.effect(
    () => connection.fetch.register({ ...route, requestBody: 'buffered', fetch: request => handler(request) }),
    `customer-crm: ${route.path}`,
  )

  const guarded = handler => async request => {
    try {
      return await handler(request)
    } catch (error) {
      return json({ ok: false, message: messageOf(error) })
    }
  }

  const tabFor = body => {
    const tabId = typeof body.tabId === 'string' ? body.tabId : ''
    if (tabId !== '') {
      const found = snapshot().tabs.find(tab => tab.id === tabId)
      if (found !== undefined) return found
    }
    const name = typeof body.tabName === 'string' ? body.tabName.trim() : ''
    return upsertTab({ name: name === '' ? '我的客户' : name, keyword: '' })
  }

  register({ path: `${BASE}/models`, methods: ['GET'] }, guarded(async () => {
    const llm = ctx.get('llm')
    const providers = []
    if (llm !== undefined) {
      for (const info of llm.listProviders()) {
        let models = []
        try {
          models = (await llm.listModels(info.id)).map(model => ({ id: model.id, name: model.name }))
        } catch {
          models = []
        }
        if (models.length > 0) providers.push({ id: info.id, name: info.name, models })
      }
    }
    return json({ ok: true, providers, last: settings.lastModel })
  }))

  register({ path: `${BASE}/state`, methods: ['GET'] }, guarded(async () => json(buildSnapshot(settings))))

  register({ path: `${BASE}/search`, methods: ['POST'] }, async request => {
    const body = await readJson(request)
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const send = event => {
          try {
            controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
          } catch {
            // The page navigated away; nothing left to deliver to.
          }
        }
        try {
          for await (const event of runSearch(ctx, settings, body, request.signal)) send(event)
        } catch (error) {
          send({ type: 'error', message: messageOf(error) })
        } finally {
          try {
            controller.close()
          } catch {
            // Already closed by cancellation.
          }
        }
      },
    })
    return new Response(stream, {
      headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store' },
    })
  })

  register({ path: `${BASE}/collect`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const list = Array.isArray(body.customers) ? body.customers : []
    if (list.length === 0) throw new Error('没有可收录的客户')
    const tabName = typeof body.tabName === 'string' && body.tabName.trim() !== '' ? body.tabName.trim() : '新分组'
    const keyword = typeof body.keyword === 'string' ? body.keyword : ''
    const tab = upsertTab({ name: tabName, keyword })
    const { added, skipped } = collectCustomers(tab.id, list)
    if (typeof body.searchId === 'string' && body.searchId !== '') markSearchCollected(body.searchId, added.length)
    return json({ ...buildSnapshot(settings), added: added.length, skipped, tabId: tab.id })
  }))

  register({ path: `${BASE}/customer.create`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const tab = tabFor(body)
    const customer = createCustomer(tab.id, body.customer ?? {})
    return json({ ...buildSnapshot(settings), customerId: customer.id, tabId: tab.id })
  }))

  register({ path: `${BASE}/import.csv`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const files = Array.isArray(body.files) ? body.files : []
    if (files.length === 0) throw new Error('先选择要导入的 CSV 文件')
    const targetName = typeof body.tabName === 'string' ? body.tabName.trim() : ''
    const added = []
    const skipped = []
    for (const file of files) {
      const rows = readCustomerRows(typeof file?.content === 'string' ? file.content : '')
      if (rows.length === 0) continue
      const tab = targetName === '' ? upsertTab({ name: groupNameOfFile(file?.name), keyword: '' }) : tabFor(body)
      const result = importCustomers(tab.id, rows)
      added.push(...result.added)
      skipped.push(...result.skipped)
    }
    if (added.length === 0 && skipped.length === 0) throw new Error('这些文件里没有读到客户，请确认是从获客台导出的 CSV')
    return json({ ...buildSnapshot(settings), added: added.length, skipped, tabId: added[0]?.tabId ?? null })
  }))

  register({ path: `${BASE}/customer.update`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const customer = updateCustomer(String(body.id ?? ''), body.patch ?? {})
    return json({ ...buildSnapshot(settings), customerId: customer.id })
  }))

  register({ path: `${BASE}/customer.fill`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const customer = snapshot().customers.find(row => row.id === String(body.id ?? ''))
    if (customer === undefined) throw new Error('客户不存在，可能已被删除')
    const parsed = parseContactText(body.text)
    const patch = {}
    if (parsed.phone !== '') {
      patch.phone = parsed.phone
      patch.phoneVerified = true
    }
    if (parsed.address !== '') patch.address = parsed.address
    if (parsed.website !== '') patch.website = parsed.website
    const note = noteFromContact(parsed)
    if (note !== '' && !customer.note.includes(note)) patch.note = customer.note === '' ? note : `${customer.note} · ${note}`
    if (Object.keys(patch).length === 0) throw new Error('这段内容里没找到电话、地址或官网，换一段再试')
    const updated = updateCustomer(customer.id, patch)
    return json({ ...buildSnapshot(settings), customerId: updated.id, filled: Object.keys(patch) })
  }))

  register({ path: `${BASE}/customer.delete`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    deleteCustomer(String(body.id ?? ''))
    return json(buildSnapshot(settings))
  }))

  register({ path: `${BASE}/followup.add`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const followup = addFollowup({
      customerId: String(body.customerId ?? ''),
      channel: body.channel,
      content: body.content,
      nextFollowAt: typeof body.nextFollowAt === 'number' ? body.nextFollowAt : 0,
    })
    return json({ ...buildSnapshot(settings), followupId: followup.id })
  }))

  register({ path: `${BASE}/contract.save`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const customerId = String(body.customerId ?? '')
    const contract = saveContract(customerId, body.contract ?? {})
    return json({ ...buildSnapshot(settings), contractId: contract.id, customerId })
  }))

  register({ path: `${BASE}/contract.delete`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    deleteContract(String(body.id ?? ''))
    return json(buildSnapshot(settings))
  }))

  register({ path: `${BASE}/contract.file.add`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const attachment = attachContractFile(String(body.contractId ?? ''), body.file ?? {})
    return json({ ...buildSnapshot(settings), contractId: body.contractId, fileId: attachment.id })
  }))

  register({ path: `${BASE}/contract.file.delete`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    removeContractFile(String(body.contractId ?? ''), String(body.fileId ?? ''))
    return json(buildSnapshot(settings))
  }))

  register({ path: `${BASE}/contract.file`, methods: ['GET'] }, guarded(async request => {
    const params = new URL(request.url).searchParams
    const file = readContractFile(params.get('contract') ?? '', params.get('file') ?? '')
    const ext = path.extname(file.name).slice(1).toLowerCase()
    const inline = PREVIEW_TYPES.has(ext)
    return new Response(file.bytes, {
      headers: {
        'content-type': MIME_TYPES[ext] ?? 'application/octet-stream',
        'content-disposition': `${inline ? 'inline' : 'attachment'}; filename="contract${ext === '' ? '' : `.${ext}`}"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        'cache-control': 'no-store',
      },
    })
  }))

  register({ path: `${BASE}/tab.rename`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    renameTab(String(body.id ?? ''), body.name)
    return json(buildSnapshot(settings))
  }))

  register({ path: `${BASE}/tab.delete`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    deleteTab(String(body.id ?? ''))
    return json(buildSnapshot(settings))
  }))

  register({ path: `${BASE}/settings.set`, methods: ['POST'] }, guarded(async request => {
    const patch = await readJson(request)
    if (typeof patch.dataPath === 'string' && patch.dataPath.trim() !== '') {
      const target = path.resolve(patch.dataPath.trim())
      if (target !== path.resolve(settings.dataPath)) {
        const source = currentPath()
        if (!fs.existsSync(target) && source !== null && fs.existsSync(source)) {
          fs.mkdirSync(path.dirname(target), { recursive: true })
          fs.copyFileSync(source, target)
          const fromFiles = path.join(path.dirname(source), 'attachments')
          const toFiles = path.join(path.dirname(target), 'attachments')
          if (fs.existsSync(fromFiles) && !fs.existsSync(toFiles)) copyTree(fromFiles, toFiles)
        }
        await openStore(target)
        backupStore()
        settings.dataPath = target
      }
    }
    if (Array.isArray(patch.columns)) settings.columns = ALL_COLUMNS.filter(column => patch.columns.includes(column))
    if (patch.lastModel !== undefined && patch.lastModel !== null
      && typeof patch.lastModel.provider === 'string' && typeof patch.lastModel.model === 'string') {
      settings.lastModel = { provider: patch.lastModel.provider, model: patch.lastModel.model }
    }
    writeSettings(settings)
    return json(buildSnapshot(settings))
  }))

  register({ path: `${BASE}/pick-folder`, methods: ['POST'] }, guarded(async request => {
    const picker = ctx.get('directoryPicker')
    let capability = null
    try {
      capability = typeof picker?.capability === 'function' ? picker.capability() : null
    } catch {
      capability = null
    }
    if (capability === null || capability.kind !== 'native') {
      return json({ ok: true, path: null, unsupported: true, message: '当前环境没有系统文件夹选择器，请直接填写路径' })
    }
    const chosen = await capability.pick(request.signal)
    return json({ ok: true, path: chosen === null || chosen === undefined ? null : String(chosen) })
  }))

  register({ path: `${BASE}/open-folder`, methods: ['POST'] }, guarded(async () => {
    const dir = path.dirname(currentPath())
    const command = process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open'
    spawn(command, [dir], { detached: true, stdio: 'ignore' }).unref()
    return json({ ok: true, dir })
  }))

  register({ path: `${BASE}/talk`, methods: ['POST'] }, guarded(async request => {
    const body = await readJson(request)
    const data = snapshot()
    const customer = data.customers.find(row => row.id === body.customerId)
    if (customer === undefined) throw new Error('客户不存在，可能已被删除')
    const followups = data.followups
      .filter(row => row.customerId === customer.id)
      .sort((left, right) => left.at - right.at)
    const text = await generateTalk(ctx, settings, { customer, followups, kind: body.kind })
    return json({ ok: true, text })
  }))

  register({ path: `${BASE}/export.csv`, methods: ['GET'] }, guarded(async request => {
    const tabId = new URL(request.url).searchParams.get('tab') ?? ''
    const { tab, body } = buildCsv(tabId)
    const filename = `${tab.name}.csv`
    return new Response(body, {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': `attachment; filename="customers.csv"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        'cache-control': 'no-store',
      },
    })
  }))
}
