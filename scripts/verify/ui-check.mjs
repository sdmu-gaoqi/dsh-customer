import path from 'node:path'
import fs from 'node:fs'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const root = path.resolve(import.meta.dirname, '..', '..')
const tools = createRequire(path.join(root, '.tools', 'anchor.js'))
const { JSDOM } = tools('jsdom')

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://127.0.0.1:54740/',
  pretendToBeVisual: true,
})

const { window } = dom
const expose = (name, value) => {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
}
expose('window', window)
expose('document', window.document)
expose('navigator', window.navigator)
expose('HTMLElement', window.HTMLElement)
expose('HTMLTextAreaElement', window.HTMLTextAreaElement)
expose('HTMLInputElement', window.HTMLInputElement)
expose('Element', window.Element)
expose('Node', window.Node)
expose('Event', window.Event)
expose('MouseEvent', window.MouseEvent)
expose('File', window.File)
expose('MutationObserver', window.MutationObserver)
expose('getComputedStyle', window.getComputedStyle.bind(window))
expose('requestAnimationFrame', callback => setTimeout(callback, 0))
expose('cancelAnimationFrame', id => clearTimeout(id))
expose('IS_REACT_ACT_ENVIRONMENT', false)

const React = tools('react')
const { createRoot } = tools('react-dom/client')

const now = Date.now()
const day = 24 * 3600 * 1000

const state = {
  ok: true,
  settings: { dataPath: 'C:\\Users\\demo\\Documents\\获客台\\customers.json', columns: ['region', 'status', 'contract', 'lastFollowAt', 'sourceUrl'], lastModel: { provider: 'mock', model: 'mock-1' } },
  dataPath: 'C:\\Users\\demo\\Documents\\获客台\\customers.json',
  notice: null,
  tabs: [
    { id: 'tab-board', name: '板材客户', keyword: '板材', createdAt: now, count: 2 },
    { id: 'tab-wood', name: '木材客户', keyword: '木材', createdAt: now, count: 1 },
  ],
  customers: [
    { id: 'c1', tabId: 'tab-board', name: '兰山区恒信板业有限公司', region: '山东临沂', industry: '板材加工', scale: '50-200 人', products: '多层板', website: '', phone: '0539-1234567', phoneVerified: false, sourceUrl: 'https://example.com/a', sourceTitle: '恒信板业扩产', reason: '近期扩产', rating: 'A', tags: ['扩产'], status: '已联系', note: '', createdAt: now - day, updatedAt: now, lastFollowAt: now - day, nextFollowAt: now + 1000 },
    { id: 'c2', tabId: 'tab-board', name: '罗庄区顺发木业', region: '山东临沂', industry: '板材加工', scale: '10-50 人', products: '生态板', website: '', phone: '', phoneVerified: false, sourceUrl: '', sourceTitle: '', reason: '新厂投产', rating: 'B', tags: [], status: '待联系', note: '', createdAt: now - 2 * day, updatedAt: now, lastFollowAt: 0, nextFollowAt: 0 },
    { id: 'c3', tabId: 'tab-wood', name: '费县茂林木业', region: '山东临沂', industry: '木材贸易', scale: '10 人以下', products: '原木', website: '', phone: '', phoneVerified: false, sourceUrl: '', sourceTitle: '', reason: '有采购需求', rating: 'C', tags: [], status: '待联系', note: '', createdAt: now - 3 * day, updatedAt: now, lastFollowAt: 0, nextFollowAt: 0 },
  ],
  followups: [
    { id: 'f1', customerId: 'c1', at: now - day, channel: '电话', content: '已沟通，下周发样品', nextFollowAt: now + 1000 },
  ],
  contracts: [
    { id: 'k1', customerId: 'c1', title: '2026 年度设备维护', no: 'HT-2026-018', startAt: now - 200 * day, endAt: now + 12 * day, amount: '3.6 万/年', note: '每季度上门保养一次', attachments: [{ id: 'a1', name: '维护合同-2026.pdf', size: 2048, createdAt: now - 200 * day }], createdAt: now - 200 * day, updatedAt: now - 200 * day },
    { id: 'k2', customerId: 'c3', title: '原木打包机维护', no: '', startAt: now - 400 * day, endAt: now - 20 * day, amount: '', note: '', attachments: [], createdAt: now - 400 * day, updatedAt: now - 400 * day },
  ],
  searches: [{ id: 's1', query: '临沂需要板材的家具厂', createdAt: now - day, provider: 'mock', model: 'mock-1', resultCount: 8, collectedCount: 2 }],
}

const catalog = {
  ok: true,
  providers: [{ id: 'mock', name: 'Mock 提供方', models: [{ id: 'mock-1', name: 'Mock 一号' }, { id: 'mock-2', name: 'Mock 二号' }] }],
  last: { provider: 'mock', model: 'mock-1' },
}

const calls = []

const json = value => new Response(JSON.stringify(value), { status: 200, headers: { 'content-type': 'application/json' } })

const searchEvents = [
  { type: 'phase', message: '正在联网检索：临沂 板材' },
  { type: 'phase', message: '拿到 6 条资料，正在整理客户名单…' },
  {
    type: 'result',
    data: {
      searchId: 's2',
      enriching: true,
      summary: '临沂板材需求方',
      tabName: '板材客户',
      model: { provider: 'mock', model: 'mock-1' },
      customers: [
        { name: '河东区新元木业有限公司', region: '山东临沂', industry: '板材加工', scale: '50-200 人', products: '多层板', website: '', phone: '', reason: '在扩产', tags: ['扩产'], sourceUrl: 'https://example.com/c', sourceTitle: '新元木业' },
        { name: '沂南县德胜板厂', region: '山东临沂', industry: '板材加工', scale: '10-50 人', products: '胶合板', website: '', phone: '', reason: '新建产线', tags: [], sourceUrl: 'https://example.com/d', sourceTitle: '德胜板厂' },
      ],
    },
  },
  { type: 'enrich', name: '河东区新元木业有限公司', patch: { address: '兰山区义堂镇工业园 8 号', phone: '0539-8888888', phoneVerified: true } },
]

const searchFailure = [
  { type: 'phase', message: '正在联网检索：临沂 板材' },
  { type: 'error', message: '联网检索没跑通', detail: 'Command Code web search failed (HTTP 400): BAD_REQUEST — insufficient credits', hint: '可以在「设置 → 联网搜索」里换一个可用的检索通道' },
]

let searchOutcome = 'ok'
let releaseSearch = null

const streamOf = events => new ReadableStream({
  start(controller) {
    const encoder = new TextEncoder()
    for (const event of events) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
    controller.close()
  },
})

const stalledStream = () => new ReadableStream({
  start(controller) {
    const encoder = new TextEncoder()
    controller.enqueue(encoder.encode(`${JSON.stringify({ type: 'phase', message: '正在抓取搜索引擎结果…' })}\n`))
    releaseSearch = () => {
      for (const event of searchEvents.slice(2)) {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
      }
      controller.close()
      releaseSearch = null
    }
  },
  cancel() {
    releaseSearch = null
  },
})

const fetchMock = async (input, init = {}) => {
  const url = String(input)
  calls.push({ url, method: init.method ?? 'GET', body: init.body })
  if (url.includes('/state')) return json(state)
  if (url.includes('/models')) return json(catalog)
  if (url.includes('/settings.set')) return json(state)
  if (url.includes('/search')) {
    if (searchOutcome === 'stalled') return new Response(stalledStream(), { status: 200 })
    return new Response(streamOf(searchOutcome === 'error' ? searchFailure : searchEvents), { status: 200 })
  }
  if (url.includes('/collect')) {
    const body = JSON.parse(init.body)
    const added = body.customers.map((item, index) => ({
      id: `new-${index}`,
      tabId: 'tab-board',
      name: item.name,
      region: item.region,
      industry: item.industry,
      scale: item.scale,
      products: item.products,
      website: '',
      phone: '',
      phoneVerified: false,
      sourceUrl: item.sourceUrl,
      sourceTitle: item.sourceTitle,
      reason: item.reason,
      rating: 'B',
      tags: item.tags,
      status: '待联系',
      note: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastFollowAt: 0,
      nextFollowAt: 0,
    }))
    state.customers = state.customers.concat(added)
    state.tabs = state.tabs.map(tab => (tab.id === 'tab-board' ? { ...tab, count: tab.count + added.length } : tab))
    return json({ ...state, added: added.length, skipped: [], tabId: 'tab-board' })
  }
  if (url.includes('/customer.create')) {
    const body = JSON.parse(init.body)
    const customer = {
      id: 'created-1',
      tabId: 'tab-board',
      name: body.customer.name,
      region: body.customer.region,
      address: body.customer.address,
      industry: body.customer.industry,
      scale: body.customer.scale,
      products: body.customer.products,
      website: body.customer.website,
      phone: body.customer.phone,
      phoneVerified: false,
      sourceUrl: body.customer.sourceUrl,
      sourceTitle: '',
      reason: '',
      rating: 'B',
      tags: body.customer.tags,
      status: '待联系',
      note: body.customer.note,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastFollowAt: 0,
      nextFollowAt: 0,
    }
    state.customers = state.customers.concat([customer])
    state.tabs = state.tabs.map(tab => (tab.id === 'tab-board' ? { ...tab, count: tab.count + 1 } : tab))
    return json({ ...state, customerId: 'created-1', tabId: 'tab-board' })
  }
  if (url.includes('/import.csv')) {
    const body = JSON.parse(init.body)
    const added = body.files.map((file, index) => ({
      id: `import-${index}`,
      tabId: 'tab-wood',
      name: `导入 ${index + 1}`,
      region: '山东临沂',
      address: '',
      industry: '',
      scale: '',
      products: '',
      website: '',
      phone: '',
      phoneVerified: false,
      sourceUrl: '',
      sourceTitle: '',
      reason: '',
      rating: 'B',
      tags: [],
      status: '待联系',
      note: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastFollowAt: 0,
      nextFollowAt: 0,
      fileName: file.name,
    }))
    state.customers = state.customers.concat(added)
    state.tabs = state.tabs.map(tab => (tab.id === 'tab-wood' ? { ...tab, count: tab.count + added.length } : tab))
    return json({ ...state, added: added.length, skipped: [], tabId: 'tab-wood' })
  }
  if (url.includes('/customer.fill')) {
    const body = JSON.parse(init.body)
    state.customers = state.customers.map(item => (item.id === body.id
      ? { ...item, phone: '15553916836', phoneVerified: true, note: '法人 韩彬' }
      : item))
    return json({ ...state, customerId: body.id, filled: ['phone', 'address'] })
  }
  if (url.includes('/customer.update')) {
    const body = JSON.parse(init.body)
    state.customers = state.customers.map(item => (item.id === body.id ? { ...item, ...body.patch } : item))
    return json(state)
  }
  if (url.includes('/tab.delete')) {
    const body = JSON.parse(init.body)
    const gone = new Set(state.customers.filter(item => item.tabId === body.id).map(item => item.id))
    state.customers = state.customers.filter(item => item.tabId !== body.id)
    state.followups = state.followups.filter(item => !gone.has(item.customerId))
    state.tabs = state.tabs.filter(tab => tab.id !== body.id)
    return json(state)
  }
  if (url.includes('/followup.add')) {
    const body = JSON.parse(init.body)
    state.followups = state.followups.concat([{ id: 'f2', customerId: body.customerId, at: Date.now(), channel: body.channel, content: body.content, nextFollowAt: body.nextFollowAt }])
    return json({ ...state, followupId: 'f2' })
  }
  if (url.includes('/contract.save')) {
    const body = JSON.parse(init.body)
    const contract = {
      id: body.contract.id === '' ? 'k-new' : body.contract.id,
      customerId: body.customerId,
      title: body.contract.title,
      no: body.contract.no,
      startAt: body.contract.startAt,
      endAt: body.contract.endAt,
      amount: body.contract.amount,
      note: body.contract.note,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    state.contracts = state.contracts.some(item => item.id === contract.id)
      ? state.contracts.map(item => (item.id === contract.id ? contract : item))
      : state.contracts.concat([contract])
    return json({ ...state, contractId: contract.id, customerId: body.customerId })
  }
  if (url.includes('/contract.file.add')) {
    const body = JSON.parse(init.body)
    const attachment = { id: 'a-new', name: body.file.name, size: Math.max(1, Math.round((body.file.content.length * 3) / 4)), createdAt: Date.now() }
    state.contracts = state.contracts.map(item => (item.id === body.contractId
      ? { ...item, attachments: (item.attachments ?? []).concat([attachment]) }
      : item))
    return json({ ...state, contractId: body.contractId, fileId: attachment.id })
  }
  if (url.includes('/contract.file.delete')) {
    const body = JSON.parse(init.body)
    state.contracts = state.contracts.map(item => (item.id === body.contractId
      ? { ...item, attachments: (item.attachments ?? []).filter(file => file.id !== body.fileId) }
      : item))
    return json(state)
  }
  if (url.includes('/contract.delete')) {
    const body = JSON.parse(init.body)
    state.contracts = state.contracts.filter(item => item.id !== body.id)
    return json(state)
  }
  if (url.includes('/talk')) return json({ ok: true, text: '王总您好，看到新厂在扩产' })
  if (url.includes('/pick-folder')) return json({ ok: true, path: null, unsupported: true, message: '当前环境没有系统文件夹选择器，请直接填写路径' })
  if (url.includes('/open-folder')) return json({ ok: true })
  return json({ ok: false, message: `unmocked ${url}` })
}

const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
let entry = null
const sandbox = {
  window: { __ModuleLoader__: { load: value => { entry = value } }, addEventListener() {}, removeEventListener() {} },
  document: window.document,
  navigator: window.navigator,
  fetch: (input, init) => fetchMock(input, init),
  Response,
  Request,
  Headers,
  ReadableStream,
  TextEncoder,
  TextDecoder,
  AbortController,
  btoa: value => window.btoa(value),
  FileReader: window.FileReader,
  setTimeout,
  clearTimeout,
  console,
}
sandbox.globalThis = sandbox
vm.createContext(sandbox)
vm.runInContext(source, sandbox)

assert.ok(entry !== null, 'client.js registers a module loader entry')
assert.equal(entry.id, JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).name, 'the client module id follows the package name')

const module = entry.factory(name => {
  if (name === 'react') return React
  throw new Error(`unexpected require: ${name}`)
})

const registered = []
const ctx = {
  effect: fn => {
    const disposer = fn()
    return typeof disposer === 'function' ? disposer : () => {}
  },
  locale: {
    register: () => () => {},
    bind: () => key => key,
  },
  slots: {
    inject: (slot, factory) => {
      factory()
    },
    register: (options, component) => {
      registered.push({ options, component })
      return () => {}
    },
    registerFactory: (options, component) => {
      registered.push({ options, component })
      return () => {}
    },
  },
  layout: {
    panelInfo: {
      getSnapshot: () => ({ activePanelId: null }),
      subscribe: () => () => {},
    },
    selectPanel: () => {},
  },
}

module.apply(ctx)
assert.deepEqual([...module.inject].sort(), ['layout', 'locale', 'slots'])

const page = registered.find(item => item.options.name === 'main')
const panel = registered.find(item => item.options.name === 'sidebar.panellist')
assert.ok(page !== undefined, 'registers a main panel')
assert.equal(page.options.key, 'customer-crm')
assert.ok(panel !== undefined, 'registers a sidebar entry')
assert.equal(panel.options.id, 'customer-crm')
assert.equal(typeof panel.options.label, 'function')

const dictionary = {
  'panel.label': '获客台',
  'search.placeholder': '描述你要找的客户',
  'search.lead': '一句话描述目标客户',
  'search.shortcut': 'Ctrl / ⌘ + Enter',
  'search.exampleLabel': '试试',
  'search.example1': '临沂需要板材的家具厂',
  'search.example2': '佛山做定制柜的工厂',
  'search.example3': '苏州新开的电子组装厂',
  'search.run': '搜索',
  'search.stop': '停止',
  'search.region': '地域',
  'search.regionHint': '如 临沂',
  'search.scale': '规模',
  'search.feature': '采购特征',
  'search.featureHint': '如 扩产',
  'search.exclude': '排除词',
  'search.excludeHint': '如 贸易商',
  'search.history': '搜索历史',
  'search.model': '模型',
  'search.noModel': '未配置模型',
  'search.modelSearch': '搜索模型',
  'search.failed': '搜索没跑通',
  'search.emptyQuery': '先写一句你要找什么客户',
  'results.found': '找到',
  'results.unit': '家',
  'results.selected': '已选',
  'results.collect': '收录客户',
  'results.clear': '清空',
  'results.source': '来源',
  'results.unverified': '未验证',
  'results.verified': '已核实',
  'results.enriching': '正在补全地址与电话',
  'results.reason': '推荐理由',
  'library.search': '搜索公司名、产品、标签',
  'library.all': '全部',
  'library.columns': '显示列',
  'library.export': '导出 CSV',
  'library.add': '添加客户',
  'library.import': '导入 CSV',
  'library.count': '家客户',
  'library.noMatch': '没有符合条件的客户',
  'library.empty': '还没有客户',
  'library.emptyHint': '一句话就能开始',
  'table.name': '公司名',
  'table.region': '地域',
  'table.industry': '细分行业',
  'table.scale': '规模',
  'table.products': '主营产品',
  'table.status': '状态',
  'table.contract': '维护合同',
  'table.rating': '评级',
  'table.tags': '标签',
  'table.lastFollow': '最近跟进',
  'table.nextFollow': '下次跟进',
  'table.source': '来源',
  'table.reason': '推荐理由',
  'today.title': '今天该跟进',
  'today.view': '只看这些',
  'status.pending': '待联系',
  'status.contacted': '已联系',
  'status.quoted': '已报价',
  'status.won': '已成交',
  'status.lost': '已流失',
  'channel.phone': '电话',
  'channel.wechat': '微信',
  'channel.visit': '拜访',
  'channel.quote': '报价',
  'channel.mail': '邮件',
  'drawer.title': '客户详情',
  'drawer.basic': '基本信息',
  'drawer.address': '地址',
  'drawer.website': '官网',
  'drawer.phone': '电话',
  'drawer.copy': '复制',
  'drawer.copied': '已复制',
  'drawer.followups': '跟进记录',
  'drawer.noFollowup': '还没有跟进记录',
  'drawer.addFollowup': '记一条跟进',
  'drawer.channel': '方式',
  'drawer.content': '内容',
  'drawer.contentHint': '例如：电话无人接',
  'drawer.nextFollow': '下次跟进',
  'drawer.saveFollowup': '保存跟进',
  'drawer.talk': '生成话术',
  'drawer.delete': '删除客户',
  'drawer.deleteConfirm': '删除后跟进记录一起消失，确定吗？',
  'drawer.note': '备注',
  'drawer.tags': '标签',
  'drawer.tagHint': '输入后回车添加',
  'fill.open': '粘贴页面补全',
  'fill.title': '从页面内容补全',
  'fill.hint': '在爱企查、天眼查这类页面全选复制，粘贴进来',
  'fill.placeholder': '把页面上的公司信息整段粘进来',
  'fill.save': '识别并补全',
  'fill.busy': '识别中',
  'fill.done': '已补全客户资料',
  'drawer.close': '关闭',
  'drawer.empty': '未填写',
  'contract.title': '维护合同',
  'contract.add': '记一份合同',
  'contract.new': '新增维护合同',
  'contract.edit': '编辑合同',
  'contract.save': '保存合同',
  'contract.saved': '维护合同已保存',
  'contract.deleted': '维护合同已删除',
  'contract.delete': '删除',
  'contract.deleteConfirm': '删除这份合同？',
  'contract.empty': '还没有维护合同',
  'contract.emptyHint': '签下的维护合同记在这里',
  'contract.name': '合同名称',
  'contract.nameHint': '例如：2026 年度设备维护',
  'contract.no': '合同编号',
  'contract.noHint': '例如：HT-2026-018',
  'contract.start': '服务开始',
  'contract.end': '服务到期',
  'contract.period': '服务期',
  'contract.amount': '合同金额',
  'contract.amountHint': '例如：3.6 万/年',
  'contract.note': '服务内容',
  'contract.noteHint': '例如：每季度上门保养一次',
  'contract.openEnd': '长期有效',
  'contract.none': '没有合同',
  'contract.dayAfter': '天后到期',
  'contract.state.open': '长期有效',
  'contract.state.active': '服务中',
  'contract.state.expiring': '即将到期',
  'contract.state.expired': '已到期',
  'contract.state.pending': '未开始',
  'contract.noDue': '近 30 天没有要续签的合同',
  'contract.noDueHint': '合同到期前 30 天会出现在这里',
  'contract.noFile': '还没有附件',
  'contract.upload': '上传附件',
  'contract.uploadHint': '合同扫描件、PDF 都可以，单个不超过 25 MB',
  'contract.fileDelete': '删除附件',
  'contract.fileDeleteConfirm': '删除这份附件？',
  'contract.uploaded': '附件已上传',
  'contract.fileDeleted': '附件已删除',
  'collect.title': '收录客户',
  'collect.tab': '收录到分组',
  'collect.all': '全部收录',
  'collect.selected': '只收录勾选的',
  'collect.hint': '已存在的公司会自动跳过',
  'collect.done': '已收录',
  'collect.skipped': '已跳过重复',
  'add.title': '添加客户',
  'add.tab': '收录到分组',
  'add.nameHint': '例如：兰山区恒信板业有限公司',
  'add.tagsHint': '多个标签用顿号或逗号分开',
  'add.noteHint': '例如：展会认识',
  'add.save': '保存客户',
  'add.done': '已添加客户',
  'import.title': '导入客户',
  'import.pick': '选择 CSV 文件（可多选）',
  'import.empty': '还没有选文件',
  'import.target': '导入到',
  'import.targetHint': '默认按文件名分组建组',
  'import.byFile': '按文件名分组建组',
  'import.save': '导入',
  'import.reading': '正在读取',
  'import.done': '已导入',
  'import.skipped': '跳过重复',
  'rename.title': '重命名分组',
  'rename.label': '分组名',
  'columns.title': '显示的列',
  'columns.hint': '公司名固定显示',
  'settings.title': '设置',
  'settings.dataPath': '数据文件路径',
  'settings.chooseFolder': '选择文件夹',
  'settings.openFolder': '打开所在文件夹',
  'settings.backup': '每次启动自动备份',
  'settings.switchHint': '选择空文件夹会把当前客户复制过去',
  'settings.save': '保存',
  'talk.title': '生成话术',
  'talk.opener': '开场白',
  'talk.followup': '跟进话术',
  'talk.empty': '点下面的按钮生成',
  'talk.generate': '生成',
  'talk.copy': '复制',
  'common.cancel': '取消',
  'common.delete': '删除',
  'common.confirm': '确定',
  'common.save': '保存',
  'common.loading': '加载中',
  'common.retry': '重试',
  'common.close': '关闭',
  'common.never': '—',
  'followup.saved': '已记录本次跟进',
  'stats.total': '客户',
  'stats.week': '本周新增',
  'top.back': '返回工作台',
  'top.badge': '本地数据',
  'rail.groups': '分组',
  'rail.follow': '跟进',
  'rail.contracts': '维护合同',
  'rail.renew': '合同待续签',
  'rail.renewHint': '点这里只看这些',
  'rail.more': '分组操作',
  'rail.rename': '重命名分组',
  'rail.delete': '删除分组',
  'rail.deleteHint': '分组里的客户和跟进记录会一起删除，删了就找不回来。',
  'rail.deleted': '已删除分组',
  'rail.today': '今天该跟进',
  'rail.todayHint': '点这里只看这些',
  'rail.todayBack': '点这里看全部',
  'rail.dataFile': '数据文件',
  'rail.empty': '还没有分组，先在上面搜一批客户',
}

const t = key => dictionary[key] ?? key
const container = window.document.getElementById('root')
const reactRoot = createRoot(container)

const flush = async () => {
  for (let index = 0; index < 8; index += 1) {
    await new Promise(resolve => setTimeout(resolve, 12))
  }
}

const text = () => container.textContent ?? ''
const buttonByText = label => [...container.querySelectorAll('button')].find(node => (node.textContent ?? '').includes(label))
const buttonExact = label => [...container.querySelectorAll('button')].find(node => (node.textContent ?? '').trim() === label)
const click = node => {
  assert.ok(node !== undefined, 'clickable node exists')
  node.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
}
const setValue = (node, value) => {
  const prototype = node.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(node, value)
  node.dispatchEvent(new window.Event('input', { bubbles: true }))
}

let backCount = 0
reactRoot.render(React.createElement(module.CustomerWorkspace, { t, onBack: () => { backCount += 1 } }))
await flush()

assert.ok(text().includes('获客台'), 'takeover top bar renders its title')
assert.ok(text().includes('兰山区恒信板业有限公司'), 'customers table renders seeded customer')
assert.ok(text().includes('板材客户'), 'group rail renders the active group')
assert.ok(text().includes('今天该跟进 1'), 'rail counts due customers')
assert.ok(container.querySelector('.customer-rail__path').textContent.includes('customers.json'), 'rail shows the data file path')

const bar = container.querySelector('.customer-search__bar')
assert.ok(bar !== null, 'filters and search actions share one bar')
assert.ok(bar.querySelector('.customer-search__filters') !== null, 'bar holds the filters')
assert.ok(bar.querySelector('.customer-search__actions') !== null, 'bar holds the search actions')
assert.equal(container.querySelector('.customer-search__footer'), null, 'the separate footer row is gone')
assert.ok(bar.querySelector('.customer-search__actions').textContent.includes('搜索'), 'search button sits in the same bar')
assert.ok(container.querySelector('.customer-takeover__count') !== null, 'the header shows the customer count')
assert.ok(container.querySelector('.customer-takeover__settings') !== null, 'settings lives in the header actions')

const styleText = container.querySelector('style').textContent
assert.ok(styleText.includes('--dsh-frame-chrome-top'), 'takeover clears the native window chrome')
assert.ok(styleText.includes('--dsh-frame-top-clearance'), 'takeover falls back to the macOS clearance')
assert.ok(/\.customer-drawer \{[^}]*position: absolute/.test(styleText), 'drawer is positioned inside the takeover, not the viewport')
assert.ok(/\.customer-model__menu \{[^}]*left: 0/.test(styleText), 'the model menu opens to the right of its trigger')

click(buttonByText('木材客户'))
await flush()
assert.ok(text().includes('费县茂林木业'), 'switching tab shows that tab customers')
assert.ok(!text().includes('兰山区恒信板业有限公司'), 'other tab customers leave the table')

click(buttonByText('板材客户'))
await flush()
assert.ok(container.querySelector('.customer-table .customer-contract__state--expiring') !== null, 'the contract column flags a contract that ends soon')
assert.equal(container.querySelector('.customer-rail__today--renew').textContent.includes('合同待续签 2'), true, 'the rail counts customers whose contracts need renewing')

click(container.querySelector('.customer-table__row'))
await flush()
assert.ok(text().includes('基本信息'), 'drawer opens with detail section')
assert.ok(text().includes('已沟通，下周发样品'), 'drawer shows follow-up history')
assert.ok(text().includes('保存跟进'), 'drawer offers a follow-up form')
assert.ok(text().includes('维护合同 1'), 'drawer shows the contract section with its count')
assert.ok(text().includes('2026 年度设备维护'), 'the maintenance contract renders in the drawer')
assert.ok(container.querySelector('.customer-drawer .customer-contract__state--expiring') !== null, 'a contract ending within 30 days is flagged')
assert.equal(container.querySelector('.customer-contract__left').textContent.includes('天后到期'), true, 'the card counts down to expiry')
assert.ok(text().includes('维护合同-2026.pdf'), 'the contract lists its attachment')
assert.ok(container.querySelector('.customer-contract__file').textContent.includes('2 KB'), 'the attachment shows its size')

const fileAdds = calls.filter(item => item.url.includes('/contract.file.add'))
const attachInput = container.querySelector('.customer-contract__attach-input')
const attachmentUpload = new window.File(['%PDF-1.4 续签'], '续签合同.pdf', { type: 'application/pdf' })
Object.defineProperty(attachInput, 'files', { value: [attachmentUpload] })
attachInput.dispatchEvent(new window.Event('change', { bubbles: true }))
await flush()
assert.equal(calls.filter(item => item.url.includes('/contract.file.add')).length, fileAdds.length + 1, 'the attachment reaches the host')
assert.ok(text().includes('续签合同.pdf'), 'the uploaded attachment joins the card')
assert.ok(text().includes('附件已上传'), 'the toast confirms the upload')

click(container.querySelector('.customer-contract__file .customer-contract__action--danger'))
await flush()
assert.ok(text().includes('删除这份附件？'), 'deleting an attachment asks for confirmation')
const fileDeletes = calls.filter(item => item.url.includes('/contract.file.delete'))
click(buttonExact('确定'))
await flush()
assert.equal(calls.filter(item => item.url.includes('/contract.file.delete')).length, fileDeletes.length + 1, 'the attachment delete reaches the host')
assert.ok(text().includes('附件已删除'), 'the toast confirms the attachment delete')
assert.ok(!text().includes('维护合同-2026.pdf'), 'the deleted attachment leaves the card')

const contractSaves = calls.filter(item => item.url.includes('/contract.save'))
click(buttonByText('记一份合同'))
await flush()
assert.ok(text().includes('新增维护合同'), 'the contract dialog opens from the drawer')
assert.equal(buttonByText('保存合同').disabled, true, 'saving waits for a contract name')
setValue(container.querySelector('.customer-modal .customer-input'), '2027 年度产线维护')
await flush()
assert.equal(buttonByText('保存合同').disabled, false, 'a contract name enables saving')
const dialogUpload = container.querySelector('.customer-modal .customer-upload__input')
const contractScan = new window.File(['scan'], '扫描件.pdf', { type: 'application/pdf' })
Object.defineProperty(dialogUpload, 'files', { value: [contractScan] })
dialogUpload.dispatchEvent(new window.Event('change', { bubbles: true }))
await flush()
assert.ok(text().includes('扫描件.pdf'), 'the dialog lists the picked attachment')
click(buttonByText('保存合同'))
await flush()
assert.equal(calls.filter(item => item.url.includes('/contract.save')).length, contractSaves.length + 1, 'the contract reaches the host')
assert.equal(calls.filter(item => item.url.includes('/contract.file.add')).length, fileAdds.length + 2, 'the dialog attachment is uploaded after the contract is saved')
assert.ok(text().includes('维护合同已保存'), 'the toast confirms the saved contract')
assert.ok(text().includes('2027 年度产线维护'), 'the new contract joins the drawer list')
assert.ok(container.querySelector('.customer-contract__file-name').getAttribute('href').includes('contract.file?'), 'the attachment links to the host file route')

click(container.querySelector('.customer-contract__actions .customer-contract__action--danger'))
await flush()
assert.ok(text().includes('删除这份合同？'), 'deleting a contract asks for confirmation')
const contractDeletes = calls.filter(item => item.url.includes('/contract.delete'))
click(buttonExact('确定'))
await flush()
assert.equal(calls.filter(item => item.url.includes('/contract.delete')).length, contractDeletes.length + 1, 'the contract delete reaches the host')
assert.ok(text().includes('维护合同已删除'), 'the toast confirms the delete')
assert.ok(!text().includes('2026 年度设备维护'), 'the deleted contract leaves the drawer')

const followupPosts = calls.filter(item => item.url.includes('/followup.add'))
click(container.querySelector('.customer-quick__item'))
await flush()
assert.equal(buttonByText('保存跟进').disabled, false, 'quick template fills the follow-up form')
click(buttonByText('保存跟进'))
await flush()
assert.equal(calls.filter(item => item.url.includes('/followup.add')).length, followupPosts.length + 1, 'saving a follow-up calls the host')

click(buttonByText('开场白'))
await flush()
assert.ok(text().includes('生成话术'), 'talk dialog opens')
click(buttonByText('关闭'))
await flush()

const fillCalls = calls.filter(item => item.url.includes('/customer.fill'))
click(buttonByText('粘贴页面补全'))
await flush()
assert.ok(text().includes('从页面内容补全'), 'fill dialog opens from the drawer')
const fillArea = container.querySelector('.customer-modal .customer-textarea')
assert.ok(fillArea !== null, 'the fill dialog offers a paste box')
setValue(fillArea, '临沂爱德家具厂 电话： 15553916836')
await flush()
click(buttonByText('识别并补全'))
await flush()
assert.equal(calls.filter(item => item.url.includes('/customer.fill')).length, fillCalls.length + 1, 'the pasted page reaches the host')
assert.ok(text().includes('已补全客户资料'), 'the toast confirms the fill')
assert.ok(container.querySelector('.customer-drawer__phone-input').value === '15553916836', 'the filled phone shows in the drawer')

container.querySelector('.customer-mask').dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
await flush()
assert.ok(!text().includes('基本信息'), 'drawer closes')

click(buttonByText('搜索历史'))
await flush()
click(container.querySelector('.customer-model__item'))
await flush()
assert.equal(container.querySelector('.customer-search__input').value, '临沂需要板材的家具厂', 'search history fills the query')
click(buttonExact('搜索'))
await flush()
assert.ok(text().includes('河东区新元木业有限公司'), 'search results render')
assert.ok(text().includes('已选 2'), 'all results preselected')
assert.ok(text().includes('兰山区义堂镇工业园 8 号'), 'the deep-dive patch lands on the result row')
assert.ok(container.querySelector('.customer-results__enriching') !== null, 'the result head reports the running enrichment')
assert.ok(container.querySelector('.customer-results__address') !== null, 'the enriched address renders on its own line')

click(buttonByText('收录客户'))
await flush()
assert.ok(text().includes('收录到分组'), 'collect dialog opens')
assert.ok(text().includes('全部收录（2）'), 'collect dialog offers collect-all with the count')

click(buttonByText('全部收录'))
await flush()
assert.ok(text().includes('已收录 2'), 'collect toast reports the added count')
assert.ok(calls.some(item => item.url.includes('/collect')), 'collect reached the host')

click(container.querySelector('.customer-model__trigger'))
await flush()
const modelItems = container.querySelectorAll('.customer-model__item')
assert.ok(modelItems.length >= 2, 'the model menu lists the available models')
assert.ok(container.querySelector('.customer-model__item--active') !== null, 'the current model is marked')
click(modelItems[1])
await flush()
assert.ok(container.querySelector('.customer-model__trigger').textContent.includes('Mock 二号'), 'picking a model updates the trigger')

searchOutcome = 'stalled'
click(buttonExact('搜索'))
await flush()
assert.ok(container.querySelector('.customer-searching') !== null, 'a running search shows its progress')

reactRoot.render(null)
await flush()
assert.equal(container.textContent, '', 'leaving the takeover unmounts the workspace')

reactRoot.render(React.createElement(module.CustomerWorkspace, { t, onBack: () => { backCount += 1 } }))
await flush()
assert.ok(text().includes('正在抓取搜索引擎结果'), 'the running search survives leaving and returning')
assert.ok(container.querySelector('.customer-searching') !== null, 'the progress line is still shown after returning')

releaseSearch()
await flush()
assert.ok(text().includes('河东区新元木业有限公司'), 'the result of the resumed search lands in the panel')
assert.ok(container.querySelector('.customer-results__enriching') !== null, 'the resumed search keeps enriching')

searchOutcome = 'error'
click(buttonExact('搜索'))
await flush()
const errorCard = container.querySelector('.customer-search-error')
assert.ok(errorCard !== null, 'a failed search shows an actionable error card')
assert.ok(errorCard.textContent.includes('insufficient credits'), 'the error card keeps the provider detail')
assert.ok(errorCard.textContent.includes('换一个可用的检索通道'), 'the error card says where to fix the channel')
assert.equal(container.querySelector('.customer-search__phase'), null, 'the phase line clears on failure')

searchOutcome = 'ok'
click(buttonByText('重试'))
await flush()
assert.equal(container.querySelector('.customer-search-error'), null, 'retry clears the error card')
assert.ok(text().includes('河东区新元木业有限公司'), 'retry renders the results')

click(buttonByText('显示列'))
await flush()
assert.ok(text().includes('显示的列'), 'columns dialog opens')
click(buttonByText('保存'))
await flush()

const createCalls = calls.filter(item => item.url.includes('/customer.create'))
click(buttonByText('添加客户'))
await flush()
assert.ok(text().includes('保存客户'), 'add customer dialog opens from the library toolbar')
assert.equal(buttonByText('保存客户').disabled, true, 'saving waits for a company name')
setValue(container.querySelector('.customer-modal .customer-input'), '沂南县德胜板厂')
await flush()
assert.equal(buttonByText('保存客户').disabled, false, 'a company name enables saving')
click(buttonByText('保存客户'))
await flush()
assert.equal(calls.filter(item => item.url.includes('/customer.create')).length, createCalls.length + 1, 'a manual customer reaches the host')
assert.ok(text().includes('已添加客户'), 'the toast confirms the new customer')
assert.ok(text().includes('沂南县德胜板厂'), 'the new customer joins the table')

click(buttonByText('导入 CSV'))
await flush()
assert.ok(text().includes('选择 CSV 文件（可多选）'), 'import dialog opens from the library toolbar')
const uploadInput = container.querySelector('.customer-upload__input')
assert.ok(uploadInput !== null, 'the dialog offers a multi-file picker')
assert.equal(uploadInput.multiple, true, 'the picker accepts several files at once')
const firstFile = new window.File(['"公司名","地域"\r\n"费县茂林木业","山东临沂"'], '木材客户.csv', { type: 'text/csv' })
const secondFile = new window.File(['"公司名","地域"\r\n"临沂鑫海钢铁有限公司","山东临沂"'], '钢材客户.csv', { type: 'text/csv' })
Object.defineProperty(uploadInput, 'files', { value: [firstFile, secondFile] })
uploadInput.dispatchEvent(new window.Event('change', { bubbles: true }))
await flush()
assert.ok(text().includes('木材客户.csv'), 'the first picked file is listed')
assert.ok(text().includes('钢材客户.csv'), 'the second picked file is listed')
click(buttonByText('导入（2）'))
await flush()
assert.ok(calls.some(item => item.url.includes('/import.csv')), 'the import reaches the host')
assert.ok(text().includes('已导入 2'), 'the toast reports how many customers came in')

click(container.querySelector('.customer-takeover__settings'))
await flush()
assert.ok(text().includes('数据文件路径'), 'settings dialog opens')
assert.ok(container.querySelector('.customer-input').value.includes('customers.json'), 'settings dialog shows the data path')
click(buttonByText('取消'))
await flush()

click(container.querySelector('.customer-rail__today'))
await flush()
assert.equal(container.querySelector('.customer-library__title').textContent, '今天该跟进', 'today filter titles the table')
assert.ok(container.querySelector('.customer-library__toolbar').textContent.includes('全部'), 'today filter offers a way back')
click(buttonByText('全部'))
await flush()
assert.notEqual(container.querySelector('.customer-library__title').textContent, '今天该跟进', 'leaving the today filter restores the group title')

click(container.querySelector('.customer-rail__today--renew'))
await flush()
assert.equal(container.querySelector('.customer-library__title').textContent, '合同待续签', 'the renew filter titles the table')
assert.ok(text().includes('费县茂林木业'), 'the renew filter lists a customer whose contract has expired')
assert.ok(!text().includes('兰山区恒信板业有限公司'), 'customers without a due contract stay out')
click(buttonByText('全部'))
await flush()
assert.notEqual(container.querySelector('.customer-library__title').textContent, '合同待续签', 'leaving the renew filter restores the group title')

const woodRow = [...container.querySelectorAll('.customer-rail__row')].find(node => (node.textContent ?? '').includes('木材客户'))
assert.ok(woodRow !== undefined, 'the wood group row exists')
woodRow.dispatchEvent(new window.MouseEvent('contextmenu', { bubbles: true, clientX: 80, clientY: 240 }))
await flush()
assert.ok(container.querySelector('.customer-rail__menu') !== null, 'right click opens the group menu')
assert.ok(text().includes('重命名分组'), 'the group menu offers rename')
click(buttonByText('重命名分组'))
await flush()
assert.ok(text().includes('分组名'), 'rename dialog opens from the group menu')
click(buttonByText('取消'))
await flush()

woodRow.dispatchEvent(new window.MouseEvent('contextmenu', { bubbles: true, clientX: 80, clientY: 240 }))
await flush()
click(buttonByText('删除分组'))
await flush()
assert.ok(text().includes('删了就找不回来'), 'delete dialog warns about the cascade')
click(buttonExact('删除'))
await flush()
assert.ok(!text().includes('木材客户'), 'the deleted group leaves the rail')
assert.ok(calls.some(item => item.url.includes('/tab.delete')), 'group delete reached the host')

const closeButton = container.querySelector('.customer-takeover__close')
assert.ok(closeButton !== null, 'the header offers a close control for leaving the takeover')
click(closeButton)
assert.equal(backCount, 1, 'the close control leaves the takeover')

const overlayEntry = registered.find(item => item.options.name === 'shell.overlay')
assert.ok(overlayEntry !== undefined, 'registers a full-page overlay entry')
assert.equal(overlayEntry.options.id, 'customer-crm')
const entryPanel = registered.find(item => item.options.name === 'main')
assert.ok(entryPanel !== undefined, 'registers the main-panel entry that opens the takeover')

console.log('ui check passed')
console.log(`  rendered nodes: ${container.querySelectorAll('*').length}`)
console.log(`  host calls: ${calls.length}`)
