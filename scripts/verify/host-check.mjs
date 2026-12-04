import { mkdtempSync, existsSync, readdirSync, readFileSync, statSync, utimesSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..', '..')
const temp = mkdtempSync(path.join(os.tmpdir(), 'customer-check-'))
process.env.DSH_PROFILE_DIR = path.join(temp, 'profile')

const settingsModule = await import(pathToFileURL(path.join(root, 'src/host/settings.js')).href)
const store = await import(pathToFileURL(path.join(root, 'src/host/store.js')).href)
const { registerRoutes } = await import(pathToFileURL(path.join(root, 'src/host/routes.js')).href)

const dataPath = path.join(temp, 'data', 'customers.json')
const settings = settingsModule.readSettings()
settings.dataPath = dataPath
await store.openStore(dataPath)
store.backupStore()

const routes = new Map()
const llmAnswer = {
  summary: '临沂板材需求方',
  tabName: '板材客户',
  customers: [
    { name: '兰山区恒信板业有限公司', region: '山东临沂', industry: '板材加工', scale: '50-200 人', products: '多层板', website: 'https://example.com/a', phone: '0539-0000000', reason: '近期扩产，有采购需求', tags: ['扩产'], sourceIndex: 1 },
    { name: '兰山区恒信板业', region: '山东临沂', industry: '板材加工', scale: '', products: '', website: '', phone: '', reason: '重复项', tags: [], sourceIndex: 1 },
  ],
}
let llmFinish = { kind: 'stop' }
let llmText = null
const llmQueue = []
let llmCalls = 0
let llmResponder = null

const planAnswer = JSON.stringify({ queries: ['临沂 板材 家具厂 采购', '临沂 板材 厂家 联系方式'] })

const queryFromPrompt = options => {
  const text = String(options?.messages?.[0]?.content?.[0]?.text ?? '')
  const match = /用户想找的客户：(.+)/.exec(text)
  return match === null ? '' : match[1].trim()
}

const llmService = {
  listProviders: () => [{ id: 'mock', name: 'Mock' }],
  listModels: async () => [{ id: 'mock-model', name: 'Mock Model' }],
  stream: async function* stream(options) {
    const system = String(options?.system ?? '')
    const text = system.includes('检索规划')
      ? JSON.stringify({ queries: [`${queryFromPrompt(options)} 厂家`, `${queryFromPrompt(options)} 采购`] })
      : llmResponder !== null
        ? llmResponder(system)
        : llmQueue.length > 0
          ? llmQueue.shift()
          : (llmText ?? JSON.stringify(llmAnswer))
    llmCalls += 1
    yield { type: 'text-delta', index: 0, text }
    yield { type: 'finish', reason: llmFinish }
  },
}

const bingHtml = `<html><body><ol>
<li class="b_algo"><h2><a href="https://example.com/a">恒信板业扩产</a></h2><div class="b_caption"><p>临沂恒信板业 2026 年新建生产线</p></div></li>
<li class="b_algo"><h2><a href="https://example.com/b">板材企业名录</a></h2><div class="b_caption"><p>临沂板材企业名单</p></div></li>
</ol></body></html>`

const queryOf = url => {
  try {
    const parsed = new URL(url)
    return parsed.searchParams.get('q') ?? parsed.searchParams.get('wd') ?? ''
  } catch {
    return ''
  }
}

const resultHtml = query => {
  const head = (query.split(/\s+/)[0] ?? '').slice(0, 6)
  return `<html><body><ul>
<li class="res-list"><h3><a data-mdurl="https://example.com/a">${head}恒信板业有限公司</a></h3><p>${query} 恒信板业有限公司 2026 年新建生产线，电话 0539-8888888</p></li>
<li class="res-list"><h3><a data-mdurl="https://example.com/b">${head}板材企业名录</a></h3><p>${query} 板材企业名单</p></li>
<li class="res-list"><h3><a data-mdurl="http://map.360.cn/?k=${encodeURIComponent(query)}">在${head}搜索${query} - 360地图</a></h3><p>${query} 周边地图</p></li>
</ul></body></html>`
}

let webMode = 'ok'
const emptyPage = '<html><body><div class="b_results"><li class="b_no">no results</li></div></body></html>'

globalThis.fetch = async input => {
  if (webMode === 'blocked') throw new Error('网络不可用')
  const url = typeof input === 'string' ? input : String(input?.url ?? '')
  const query = queryOf(url)
  const html = webMode === 'empty'
    ? emptyPage
    : webMode === 'bing-only'
      ? (url.includes('bing.com') ? bingHtml : emptyPage)
      : resultHtml(query)
  return { ok: true, status: 200, url, text: async () => html }
}

const services = {
  decoys: null,
  get: name => ({ llm: llmService, directoryPicker: undefined })[name],
  connection: {
    fetch: {
      register: route => {
        routes.set(route.path, route)
        return async () => {}
      },
    },
  },
  effect: fn => fn(),
}

// Cordis refuses undeclared service property reads; mirror that so a missing
// inject cannot pass local verification.
const allowedProperties = new Set(['get', 'effect', 'connection', 'inject', 'logger'])
const ctx = new Proxy(services, {
  get(target, key) {
    if (typeof key === 'string' && !allowedProperties.has(key)) {
      throw new Error(`cannot get property "${key}" without inject`)
    }
    return Reflect.get(target, key)
  },
})

registerRoutes(ctx, settings)

const call = async (name, method, body) => {
  const [pathname, query] = name.split('?')
  const route = routes.get(`/api/dsh-customer/${pathname}`)
  assert.ok(route !== undefined, `route ${pathname} registered`)
  const request = new Request(`http://127.0.0.1:54740/api/dsh-customer/${pathname}${query === undefined ? '' : `?${query}`}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return route.fetch(request)
}

const readEvents = async response => {
  const text = await response.text()
  return text.split('\n').filter(Boolean).map(line => JSON.parse(line))
}

const models = await (await call('models', 'GET')).json()
assert.equal(models.ok, true)
assert.equal(models.providers[0].models[0].id, 'mock-model')

const empty = await (await call('state', 'GET')).json()
assert.equal(empty.customers.length, 0)
assert.equal(empty.tabs.length, 0)

const searchResponse = await call('search', 'POST', { query: '临沂需要板材的家具厂', filters: { region: '临沂' }, model: { provider: 'mock', model: 'mock-model' } })
const events = await readEvents(searchResponse)
const result = events.find(event => event.type === 'result')
assert.ok(result !== undefined, 'search stream produced a result event')
assert.equal(result.data.customers.length, 1, 'duplicate name inside one batch is collapsed')
assert.equal(result.data.tabName, '板材客户')
assert.equal(result.data.customers[0].sourceUrl, 'https://example.com/a')

const collected = await (await call('collect', 'POST', {
  tabName: result.data.tabName,
  keyword: '临沂需要板材的家具厂',
  searchId: result.data.searchId,
  customers: result.data.customers,
})).json()
assert.equal(collected.added, 1)
assert.equal(collected.customers.length, 1)
assert.equal(collected.tabs.length, 1)
const tabId = collected.tabs[0].id
const customerId = collected.customers[0].id

const again = await (await call('collect', 'POST', { tabName: '板材客户', customers: result.data.customers })).json()
assert.equal(again.added, 0)
assert.equal(again.skipped.length, 1, 'same company is skipped on the second collect')

const followup = await (await call('followup.add', 'POST', {
  customerId,
  channel: '电话',
  content: '电话无人接，明天再打',
  nextFollowAt: Date.now() + 3600 * 1000,
})).json()
assert.equal(followup.followups.length, 1)
assert.ok(followup.customers[0].nextFollowAt > 0, 'next follow-up date stored on the customer')
assert.equal(followup.customers[0].lastFollowAt > 0, true)

const updated = await (await call('customer.update', 'POST', { id: customerId, patch: { status: '已联系', rating: 'A', tags: ['扩产', '有采购部'] } })).json()
assert.equal(updated.customers[0].status, '已联系')
assert.deepEqual(updated.customers[0].tags, ['扩产', '有采购部'])

const contractStart = Date.now()
const contractEnd = contractStart + 10 * 24 * 3600 * 1000
const savedContract = await (await call('contract.save', 'POST', {
  customerId,
  contract: { title: '2026 年度设备维护', no: 'HT-2026-018', amount: '3.6 万/年', startAt: contractStart, endAt: contractEnd, note: '每季度上门保养一次' },
})).json()
assert.equal(savedContract.ok, true)
assert.equal(savedContract.contracts.length, 1, 'a contract lands on the customer')
const contractId = savedContract.contractId
assert.equal(savedContract.contracts[0].customerId, customerId)
assert.equal(savedContract.contracts[0].title, '2026 年度设备维护')

const editedContract = await (await call('contract.save', 'POST', {
  customerId,
  contract: { id: contractId, title: '2026 年度设备维护（续签）', no: 'HT-2026-018', amount: '4.2 万/年', startAt: contractStart, endAt: contractEnd + 365 * 24 * 3600 * 1000 },
})).json()
assert.equal(editedContract.contracts.length, 1, 'editing keeps one contract per id')
assert.equal(editedContract.contracts[0].amount, '4.2 万/年')

const ledgerBytes = Buffer.from('维护合同正文', 'utf8')
const addedFile = await (await call('contract.file.add', 'POST', {
  contractId,
  file: { name: '../合同扫描件.pdf', content: ledgerBytes.toString('base64') },
})).json()
assert.equal(addedFile.ok, true)
const attachment = addedFile.contracts.find(item => item.id === contractId).attachments[0]
assert.equal(attachment.name, '合同扫描件.pdf', 'path separators are stripped from the attachment name')
assert.equal(attachment.size, ledgerBytes.length)
const attachmentFile = path.join(path.dirname(dataPath), 'attachments', contractId, `${attachment.id}-合同扫描件.pdf`)
assert.ok(existsSync(attachmentFile), 'the attachment is stored next to the data file')

const download = await call(`contract.file?contract=${contractId}&file=${attachment.id}`, 'GET')
assert.equal(download.headers.get('content-type'), 'application/pdf')
assert.equal(await download.text(), '维护合同正文', 'the attachment streams back with its bytes')

const removedFile = await (await call('contract.file.delete', 'POST', { contractId, fileId: attachment.id })).json()
assert.equal(removedFile.contracts.find(item => item.id === contractId).attachments.length, 0, 'the attachment leaves the contract')
assert.ok(!existsSync(attachmentFile), 'deleting the attachment removes the file from disk')

const keptFile = await (await call('contract.file.add', 'POST', {
  contractId,
  file: { name: '合同-2027.pdf', content: Buffer.from('%PDF-1.4 合同', 'utf8').toString('base64') },
})).json()
assert.equal(keptFile.ok, true, 'a second attachment is accepted')

const namelessContract = await (await call('contract.save', 'POST', { customerId, contract: { title: '', endAt: contractEnd } })).json()
assert.equal(namelessContract.ok, false)
assert.match(namelessContract.message, /合同名称/)

const reversedContract = await (await call('contract.save', 'POST', { customerId, contract: { title: '倒签合同', startAt: contractEnd, endAt: contractStart } })).json()
assert.equal(reversedContract.ok, false)
assert.match(reversedContract.message, /不能早于/)

const orphanContract = await (await call('contract.save', 'POST', { customerId: 'nope', contract: { title: '孤儿合同' } })).json()
assert.equal(orphanContract.ok, false)
assert.match(orphanContract.message, /客户不存在/)

const renamed = await (await call('tab.rename', 'POST', { id: tabId, name: '临沂板材' })).json()
assert.equal(renamed.tabs[0].name, '临沂板材')

const talk = await (await call('talk', 'POST', { customerId, kind: 'opener' })).json()
assert.equal(talk.ok, true)
assert.ok(talk.text.includes('板材') || talk.text.length > 0)

const csvResponse = await call(`export.csv?tab=${tabId}`, 'GET')
const csvBytes = new Uint8Array(await csvResponse.clone().arrayBuffer())
assert.deepEqual([...csvBytes.slice(0, 3)], [0xef, 0xbb, 0xbf], 'csv carries a UTF-8 BOM for Excel')
const csv = await csvResponse.text()
assert.ok(csv.includes('兰山区恒信板业有限公司'))
assert.ok(csv.includes('"维护合同"'), 'the export carries the contract columns')
assert.ok(csv.includes('"1 份"'), 'the export counts that customer contracts')
assert.ok(csvResponse.headers.get('content-type').startsWith('text/csv'))

const backupDir = path.join(path.dirname(dataPath), 'backups')
assert.ok(existsSync(backupDir), 'backup folder created')
const backups = readdirSync(backupDir)
assert.equal(backups.length, 1)
utimesSync(path.join(backupDir, backups[0]), new Date(Date.now() - 8 * 3600 * 1000), new Date(Date.now() - 8 * 3600 * 1000))
store.backupStore()
const newest = readdirSync(backupDir).sort().pop()
assert.ok(Date.now() - statSync(path.join(backupDir, newest)).mtimeMs < 5000, 'a stale backup allows a new one')

const flat = JSON.parse(readFileSync(dataPath, 'utf8'))
assert.equal(flat.customers.length, 1)
assert.equal(flat.followups.length, 1)
assert.equal(flat.tabs[0].name, '临沂板材')

const otherPath = path.join(temp, 'moved', 'customers.json')
const moved = await (await call('settings.set', 'POST', { dataPath: otherPath })).json()
assert.equal(moved.dataPath, otherPath)
assert.ok(existsSync(otherPath), 'switching to an empty path copies the current data file')
assert.equal(moved.customers.length, 1)
assert.equal(moved.settings.columns.length > 0, true)
assert.ok(existsSync(path.join(path.dirname(otherPath), 'attachments', contractId)), 'switching the data path copies the attachment folder')

const columns = await (await call('settings.set', 'POST', { columns: ['region', 'status', 'rating'] })).json()
assert.deepEqual(columns.settings.columns, ['region', 'status', 'rating'])

const savedSettings = settingsModule.readSettings()
assert.equal(savedSettings.dataPath, otherPath)
assert.deepEqual(savedSettings.columns, ['region', 'status', 'rating'])

const missing = await call('customer.update', 'POST', { id: 'nope', patch: { status: 'x' } })
const missingBody = await missing.json()
assert.equal(missingBody.ok, false)
assert.match(missingBody.message, /客户不存在/)

const disposable = await (await call('customer.create', 'POST', { tabName: '临时', customer: { name: '临时删除客户' } })).json()
const disposableId = disposable.customers.find(item => item.name === '临时删除客户').id
const disposableContract = await (await call('contract.save', 'POST', { customerId: disposableId, contract: { title: '临时合同', endAt: Date.now() + 24 * 3600 * 1000 } })).json()
await (await call('contract.file.add', 'POST', { contractId: disposableContract.contractId, file: { name: '临时.pdf', content: Buffer.from('tmp', 'utf8').toString('base64') } })).json()
const disposableDir = path.join(path.dirname(otherPath), 'attachments', disposableContract.contractId)
const afterCustomerDelete = await (await call('customer.delete', 'POST', { id: disposableId })).json()
assert.ok(!afterCustomerDelete.customers.some(item => item.id === disposableId), 'the deleted customer leaves the snapshot')
assert.ok(!afterCustomerDelete.contracts.some(item => item.customerId === disposableId), 'deleting a customer drops its contracts')
assert.ok(!existsSync(disposableDir), 'deleting a customer drops its attachment files')

const removable = await (await call('contract.save', 'POST', { customerId, contract: { title: '待删除合同', endAt: Date.now() + 86_400_000 } })).json()
const removableId = removable.contracts.find(item => item.title === '待删除合同').id
await (await call('contract.file.add', 'POST', { contractId: removableId, file: { name: '待删除附件.txt', content: Buffer.from('附件', 'utf8').toString('base64') } })).json()
const removableDir = path.join(path.dirname(otherPath), 'attachments', removableId)
assert.ok(existsSync(removableDir), 'the removable contract keeps its attachment folder')
const afterContractDelete = await (await call('contract.delete', 'POST', { id: removableId })).json()
assert.ok(!afterContractDelete.contracts.some(item => item.id === removableId), 'a contract can be deleted on its own')
assert.ok(afterContractDelete.contracts.some(item => item.id === contractId), 'other contracts survive')
assert.ok(!existsSync(removableDir), 'deleting a contract removes its attachment folder')

webMode = 'ok'
const crawlEvents = await readEvents(await call('search', 'POST', {
  query: '临沂需要板材的家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
assert.ok(crawlEvents.some(event => event.type === 'phase' && event.message.includes('检索规划') === false && event.message.startsWith('检索词：')), 'the model plans the queries first')
assert.ok(crawlEvents.some(event => event.type === 'phase' && event.message.includes('临沂需要板材的家具厂 厂家')), 'the planned queries reach the engine crawl')
const crawlResult = crawlEvents.find(event => event.type === 'result')
assert.ok(crawlResult !== undefined, 'a self-crawled search yields customers')
assert.equal(crawlResult.data.customers[0].sourceUrl, 'https://example.com/a', 'crawled sources keep their real urls')

webMode = 'bing-only'
const downshiftEvents = await readEvents(await call('search', 'POST', {
  query: '临沂需要板材的家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
const downshiftResult = downshiftEvents.find(event => event.type === 'result')
assert.ok(downshiftResult !== undefined, 'an empty Chinese engine falls through to the next engine')

webMode = 'blocked'
const failedEvents = await readEvents(await call('search', 'POST', {
  query: '临沂需要板材的家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
const failure = failedEvents.find(event => event.type === 'error')
assert.ok(failure !== undefined, 'a total failure reports an error event')
assert.equal(failure.code, 'SEARCH_FAILED')
assert.match(failure.detail, /网络不可用/)
assert.ok(failure.hint.length > 0, 'the failure carries an actionable hint')

webMode = 'ok'
llmFinish = { kind: 'max-tokens' }
const truncatedEvents = await readEvents(await call('search', 'POST', {
  query: '临沂需要板材的家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
assert.ok(truncatedEvents.some(event => event.type === 'result'), 'a max-tokens finish still yields the parsed answer')

llmFinish = { kind: 'error', failure: { code: 'RATE_LIMIT', message: 'slow down' } }
const rateLimited = await readEvents(await call('search', 'POST', {
  query: '临沂需要板材的家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
const rateError = rateLimited.find(event => event.type === 'error')
assert.ok(rateError !== undefined, 'a provider failure surfaces as an error event')
assert.equal(rateError.message, '模型调用太频繁，稍后再试', 'the failure code maps to readable text')

llmFinish = { kind: 'stop' }

llmCalls = 0
llmQueue.push(
  JSON.stringify({ summary: '', tabName: '钢筋客户', customers: [] }),
  JSON.stringify({
    summary: '补充名单',
    tabName: '钢筋客户',
    customers: [{
      name: '临沂鑫海钢铁有限公司',
      region: '山东临沂',
      industry: '钢铁',
      scale: '',
      products: '螺纹钢',
      website: '',
      phone: '',
      reason: '资料未确认：当地规模型钢铁企业',
      tags: [],
      sourceIndex: 0,
    }],
  }),
)
const relaxedEvents = await readEvents(await call('search', 'POST', {
  query: '钢筋厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
const relaxedResult = relaxedEvents.find(event => event.type === 'result')
assert.ok(relaxedResult !== undefined, 'an empty strict pass falls back to the relaxed pass')
assert.equal(relaxedResult.data.customers.length, 1, 'the relaxed pass supplies customers')
assert.equal(relaxedResult.data.customers[0].sourceUrl, '', 'model-supplied rows carry no source url')
assert.ok(llmCalls >= 4, 'planning, the strict pass, the relaxed pass and enrichment all reach the model')
assert.ok(relaxedEvents.some(event => event.type === 'phase' && event.message.includes('拿到 2 条资料')), 'two query results merge without duplicates')

llmCalls = 0
llmResponder = system => (system.includes('企业信息核对')
  ? JSON.stringify({
    region: '山东临沂',
    address: '兰山区义堂镇工业园 8 号',
    phone: '0539-8888888',
    website: 'https://example.com/a',
    products: '多层板',
    scale: '100 人',
    industry: '板材加工',
    sourceIndex: 1,
  })
  : JSON.stringify({
    summary: '临沂板材需求方',
    tabName: '板材客户',
    customers: [{
      name: '河东区恒信板业有限公司',
      region: '',
      industry: '',
      scale: '',
      products: '',
      website: '',
      phone: '',
      reason: '近期扩产',
      tags: [],
      sourceIndex: 1,
    }],
  }))

const enrichEvents = await readEvents(await call('search', 'POST', {
  query: '临沂 板材 家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
const drafts = enrichEvents.filter(event => event.type === 'result')
assert.equal(drafts.length, 2, 'a draft result and an enriched result are both pushed')
assert.ok(enrichEvents.some(event => event.type === 'enrich'), 'each enriched row arrives as an increment')
assert.ok(enrichEvents.some(event => event.type === 'phase' && event.message.includes('正在补充第 1/1 家')), 'enrichment reports its progress')

const enriched = drafts[drafts.length - 1]
assert.equal(enriched.data.customers[0].address, '兰山区义堂镇工业园 8 号', 'address is filled by the deep dive')
assert.equal(enriched.data.customers[0].phone, '0539-8888888', 'phone is filled by the deep dive')
assert.equal(enriched.data.customers[0].phoneVerified, true, 'a phone that appears in the sources is marked verified')

const collectedEnriched = await (await call('collect', 'POST', {
  tabName: '板材客户',
  customers: enriched.data.customers,
})).json()
assert.equal(collectedEnriched.customers.find(item => item.name === '河东区恒信板业有限公司').address, '兰山区义堂镇工业园 8 号', 'the collected customer keeps the enriched address')

const enrichedTab = collectedEnriched.tabs.find(tab => tab.name === '板材客户')
assert.ok(enrichedTab !== undefined, 'the enriched collect created its group')
const doomed = new Set(collectedEnriched.customers.filter(item => item.tabId === enrichedTab.id).map(item => item.id))
const doomedCustomerId = [...doomed][0]
const doomedContract = await (await call('contract.save', 'POST', { customerId: doomedCustomerId, contract: { title: '随分组删除的维护合同', endAt: Date.now() + 86_400_000 } })).json()
await (await call('contract.file.add', 'POST', { contractId: doomedContract.contractId, file: { name: '分组附件.pdf', content: Buffer.from('pdf', 'utf8').toString('base64') } })).json()
const doomedDir = path.join(path.dirname(otherPath), 'attachments', doomedContract.contractId)
assert.ok(existsSync(doomedDir), 'the doomed contract has its attachment folder')
const afterDelete = await (await call('tab.delete', 'POST', { id: enrichedTab.id })).json()
assert.ok(!afterDelete.tabs.some(tab => tab.id === enrichedTab.id), 'the deleted group leaves the snapshot')
assert.ok(!afterDelete.customers.some(item => item.tabId === enrichedTab.id), 'the group customers are removed with it')
assert.ok(!afterDelete.followups.some(item => doomed.has(item.customerId)), 'their follow-ups are removed too')
assert.ok(!afterDelete.contracts.some(item => doomed.has(item.customerId)), 'their contracts are removed too')
assert.ok(!existsSync(doomedDir), 'their attachment folders are removed too')
assert.ok(afterDelete.tabs.some(tab => tab.name === '临沂板材'), 'other groups survive the delete')

llmResponder = system => (system.includes('企业信息核对')
  ? JSON.stringify({})
  : JSON.stringify([
    { name: '兰山区测试木业有限公司', region: '山东临沂', industry: '板材加工', products: '多层板', reason: '在扩产', tags: ['扩产'] },
  ]))
const arrayEvents = await readEvents(await call('search', 'POST', {
  query: '临沂 板材 有限公司',
  model: { provider: 'mock', model: 'mock-model' },
}))
const arrayResult = arrayEvents.find(event => event.type === 'result')
assert.ok(arrayResult !== undefined, 'a bare JSON array of companies is accepted')
assert.equal(arrayResult.data.customers[0].name, '兰山区测试木业有限公司', 'array rows map to customers')

llmResponder = system => {
  if (system.includes('企业信息核对')) return JSON.stringify({})
  if (system.includes('公开认知')) {
    return JSON.stringify({
      summary: '按行业补齐',
      tabName: '板材客户',
      customers: ['兰山测试一号木业', '兰山测试二号木业', '兰山测试三号木业', '兰山测试四号木业', '兰山测试五号木业']
        .map(name => ({ name, region: '山东临沂', industry: '板材加工', products: '多层板', reason: '资料未确认：当地板材厂', tags: [] })),
    })
  }
  return JSON.stringify({ summary: '资料没有企业', tabName: '板材客户', customers: [] })
}
const knowledgeEvents = await readEvents(await call('search', 'POST', {
  query: '临沂 板材厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
assert.ok(knowledgeEvents.some(event => event.type === 'phase' && event.message.includes('直接按行业列真实候选')), 'an empty result triggers the knowledge-only pass')
const knowledgeResult = knowledgeEvents.find(event => event.type === 'result')
assert.ok(knowledgeResult !== undefined, 'the knowledge pass turns empty sources into candidates')
assert.equal(knowledgeResult.data.customers.length, 5, 'the knowledge pass supplies the requested minimum')
assert.ok(knowledgeResult.data.customers[0].reason.startsWith('资料未确认：'), 'knowledge candidates stay marked as unverified')

webMode = 'ok'
llmResponder = system => {
  if (system.includes('检索规划')) return planAnswer
  if (system.includes('公开认知')) {
    return JSON.stringify({
      summary: '按行业补齐',
      tabName: '板材客户',
      customers: ['兰山测试一号木业', '兰山测试二号木业', '兰山测试三号木业', '兰山测试四号木业', '兰山测试五号木业']
        .map(name => ({ name, region: '山东临沂', industry: '板材加工', reason: '资料未确认：当地板材厂', tags: [] })),
    })
  }
  return JSON.stringify({ customers: [] })
}
const blankEvents = await readEvents(await call('search', 'POST', {
  query: '临沂需要板材的家具厂',
  model: { provider: 'mock', model: 'mock-model' },
}))
assert.ok(blankEvents.some(event => event.type === 'phase' && event.message.includes('直接按行业列真实候选')), 'sources without companies trigger the knowledge pass')
const blankResult = blankEvents.find(event => event.type === 'result')
assert.ok(blankResult !== undefined, 'the knowledge pass still returns candidates')
assert.equal(blankResult.data.customers.length, 5, 'the knowledge pass supplies the requested minimum')
llmResponder = null

const beforeCreate = store.snapshot().customers.length
const created = await (await call('customer.create', 'POST', {
  tabName: '临沂板材',
  customer: { name: '沂南县德胜板厂', region: '山东临沂', products: '胶合板', tags: ['扩产'], note: '展会认识' },
})).json()
assert.equal(created.ok, true)
assert.equal(created.customers.length, beforeCreate + 1)
assert.equal(created.tabId, tabId, 'a manual customer follows the group name')
const createdCustomer = created.customers.find(item => item.name === '沂南县德胜板厂')
assert.equal(createdCustomer.status, '待联系')
assert.equal(createdCustomer.note, '展会认识')

const duplicate = await (await call('customer.create', 'POST', { tabId, customer: { name: '沂南县德胜板厂' } })).json()
assert.equal(duplicate.ok, false)
assert.match(duplicate.message, /已经在客户库里/)

const aid = await (await call('customer.create', 'POST', {
  tabName: '临沂板材',
  customer: { name: '临沂爱德家具厂', region: '山东省临沂市临沭县', industry: '家具制造' },
})).json()
const aidId = aid.customers.find(item => item.name === '临沂爱德家具厂').id

const fillText = [
  '临沂爱德家具厂',
  '开业 A级纳税人(2025)',
  '统一社会信用代码： 91371329MA3UJFPDXE',
  '电话： 15553916836 更多电话1 同电话企业',
  '投资人： 韩彬 履历',
  '邮箱： 516339908@qq.com 获取更多邮箱',
  '官网： 暂无网址 免费建官网',
  '注册资本： 50万(元)',
  '地址： 山东省临沂市临沭县石门镇陈官庄村石梁路8号',
  '注册时间： 2020-12-08',
].join('\n')

const filled = await (await call('customer.fill', 'POST', { id: aidId, text: fillText })).json()
assert.equal(filled.ok, true)
const filledCustomer = filled.customers.find(item => item.id === aidId)
assert.equal(filledCustomer.phone, '15553916836', 'a pasted aiqicha page yields its phone')
assert.equal(filledCustomer.phoneVerified, true)
assert.ok(filledCustomer.address.includes('石梁路8号'), 'the pasted address lands on the customer')
assert.match(filledCustomer.note, /韩彬/)
assert.match(filledCustomer.note, /91371329MA3UJFPDXE/)
assert.match(filledCustomer.note, /516339908@qq.com/)
assert.ok(filled.filled.includes('phone'), 'the response reports which fields were filled')

const emptyFill = await (await call('customer.fill', 'POST', { id: aidId, text: '今天天气不错' })).json()
assert.equal(emptyFill.ok, false)
assert.match(emptyFill.message, /没找到电话/)

const csvHeader = '"公司名","地域","地址","细分行业","规模","主营产品","官网","电话","电话状态","状态","评级","标签","来源链接","推荐理由","最近跟进","下次跟进","收录时间"'
const csvRow = name => `"${name}","山东临沂","兰山区义堂镇","板材加工","50-200 人","多层板","https://example.com/x","0539-7777777","已核对","已成交","A","扩产、老客户","https://example.com/s","老客户介绍","2026/11/20 09:30:00","2026/12/20 09:30:00","2026/10/01 08:00:00"`
const csvFile = (name, rows) => ({ name, content: `\uFEFF${[csvHeader, ...rows].join('\r\n')}` })

const imported = await (await call('import.csv', 'POST', {
  files: [
    csvFile('木材客户.csv', [csvRow('费县茂林木业'), csvRow('沂南县德胜板厂')]),
    csvFile('钢材客户.csv', [csvRow('临沂鑫海钢铁有限公司')]),
  ],
})).json()
assert.equal(imported.added, 2, 'two csv files import in one go')
assert.deepEqual(imported.skipped, ['沂南县德胜板厂'], 'an existing company is skipped')
const woodTab = imported.tabs.find(tab => tab.name === '木材客户')
assert.ok(woodTab !== undefined, 'each file becomes its own group')
assert.equal(woodTab.count, 1)
assert.equal(imported.tabs.find(tab => tab.name === '钢材客户').count, 1)

const importedCustomer = imported.customers.find(item => item.name === '费县茂林木业')
assert.equal(importedCustomer.status, '已成交', 'csv keeps the status')
assert.equal(importedCustomer.rating, 'A', 'csv keeps the rating')
assert.deepEqual(importedCustomer.tags, ['扩产', '老客户'], 'csv keeps the tags')
assert.equal(importedCustomer.phoneVerified, true, 'csv keeps the verified phone flag')
assert.equal(importedCustomer.phone, '0539-7777777')
assert.ok(importedCustomer.nextFollowAt > 0, 'csv keeps the next follow-up date')
assert.ok(importedCustomer.createdAt < Date.now() - 24 * 3600 * 1000, 'csv keeps the created date')

const merged = await (await call('import.csv', 'POST', {
  tabName: '临沂板材',
  files: [csvFile('升级版.csv', [csvRow('兰山区测试木业有限公司')])],
})).json()
assert.equal(merged.added, 1)
assert.equal(merged.customers.find(item => item.name === '兰山区测试木业有限公司').tabId, tabId, 'an explicit group overrides the file name')
assert.ok(!merged.tabs.some(tab => tab.name === '升级版'), 'the file name is ignored when a group is given')

const emptyImport = await (await call('import.csv', 'POST', { files: [{ name: 'x.csv', content: '' }] })).json()
assert.equal(emptyImport.ok, false)
assert.match(emptyImport.message, /没有读到客户/)

const noFiles = await (await call('import.csv', 'POST', { files: [] })).json()
assert.equal(noFiles.ok, false)

console.log('host check passed')
console.log(`  routes: ${[...routes.keys()].length}`)
console.log(`  data: ${statSync(otherPath).size} bytes`)
console.log(`  temp: ${temp}`)
