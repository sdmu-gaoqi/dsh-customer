import path from 'node:path'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const root = path.resolve(import.meta.dirname, '..', '..')
const tools = createRequire(path.join(root, '.tools', 'anchor.js'))
const { JSDOM } = tools('jsdom')

const html = fs.readFileSync(path.join(root, 'prototype', 'customer-desk.html'), 'utf8')
const errors = []
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  url: 'http://127.0.0.1:54740/prototype',
  beforeParse(window) {
    window.addEventListener('error', event => errors.push(event.error ?? event.message))
  },
})
const { window } = dom
const document = window.document
const $ = id => document.getElementById(id)

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const click = node => {
  assert.ok(node !== null && node !== undefined, 'clickable node exists')
  node.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
}

assert.deepEqual(errors, [], 'prototype scripts parse and run')
assert.equal($('screenDsh').hidden, false, '原始工作台默认可见')
assert.equal($('screenCrm').hidden, true, '获客台默认隐藏')

click($('enterCrm'))
assert.equal($('screenCrm').hidden, false, '点击获客台后接管整页')
assert.equal($('screenDsh').hidden, true, '原始工作台被替换')

assert.equal($('tableBody').querySelectorAll('tr').length > 0, true, '接管后直接看到客户清单')
assert.equal($('searchBtn').disabled, true, '空输入时搜索按钮不可点')

const query = $('query')
query.value = '临沂地区需要板材的中小型家具厂'
query.dispatchEvent(new window.Event('input', { bubbles: true }))
assert.equal($('searchBtn').disabled, false, '输入后搜索按钮可点')

click($('searchBtn'))
await wait(2200)
assert.equal($('results').classList.contains('is-open'), true, '搜索后出现结果区')
assert.equal($('resultList').querySelectorAll('.result-row').length, 6, '结果区渲染 6 条线索')
assert.equal($('selectedCount').textContent, '已选 6', '默认全选')

const firstCheckbox = $('resultList').querySelector('input[type=checkbox]')
firstCheckbox.checked = false
firstCheckbox.dispatchEvent(new window.Event('change', { bubbles: true }))
assert.equal($('selectedCount').textContent, '已选 5', '取消勾选后计数更新')

const rowsBefore = $('tableBody').querySelectorAll('tr').length
click($('collectAll'))
assert.equal($('modal').hidden, false, '收录弹窗打开')
assert.ok($('modalPanel').textContent.includes('全部收录'), '弹窗提供全部收录')
assert.ok($('modalPanel').textContent.includes('只收录勾选的'), '弹窗提供勾选收录')

click($('confirmCollect'))
await wait(50)
assert.equal($('modal').hidden, true, '确认后弹窗关闭')
assert.equal($('results').classList.contains('is-open'), false, '确认后结果区收起')
assert.equal($('tableBody').querySelectorAll('tr').length >= rowsBefore, true, '收录后客户清单更新')
assert.ok($('toast').textContent.includes('已收录'), '收录后有反馈')

const row = $('tableBody').querySelector('tr')
click(row)
assert.equal($('drawer').hidden, false, '点行打开右侧抽屉')
assert.ok($('drawer').textContent.includes('基本信息'), '抽屉含基本信息')
assert.ok($('drawer').textContent.includes('保存跟进'), '抽屉可记跟进')

const quick = $('drawer').querySelector('[data-fill]')
click(quick)
assert.ok($('followText').value.length > 0, '快捷标签填入跟进内容')

const before = $('timeline').querySelectorAll('.timeline__item').length
click($('saveFollow'))
await wait(30)
assert.equal($('timeline').querySelectorAll('.timeline__item').length, before + 1, '保存跟随后时间线增加')

click($('closeDrawer'))
assert.equal($('drawer').hidden, true, '抽屉可关闭')

click($('settingsBtn'))
assert.ok($('modalPanel').textContent.includes('数据文件路径'), '设置弹窗可打开')
click($('modalPanel').querySelector('[data-close="1"]'))
assert.equal($('modal').hidden, true, '设置弹窗可关闭')

click($('todayCard'))
assert.equal($('groupTitle').textContent, '今天该跟进', '今日待跟进筛选生效')

click($('backBtn'))
assert.equal($('screenDsh').hidden, false, '返回按钮回到原始工作台')
assert.equal($('screenCrm').hidden, true, '获客台已退出')

assert.deepEqual(errors, [], '交互过程没有脚本报错')

console.log('prototype check passed')
console.log(`  结果行: 6 · 客户行: ${rowsBefore} · 无脚本错误`)
