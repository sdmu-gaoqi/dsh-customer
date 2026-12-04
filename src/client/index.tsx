const { createElement: h, useEffect } = require('react')
const { CustomerWorkspace } = require('./workspace.tsx')
const { takeover, useTakeover } = require('./takeover.ts')
const { NS, dictionaries } = require('./locale.ts')

export const inject = ['slots', 'locale', 'layout']

export { CustomerWorkspace }

const PANEL_ID = 'customer-crm'
const PANEL_ORDER = 30

const PanelIcon = ({ size }) => h(
  'svg',
  { width: size, height: size, viewBox: '0 0 36 36', 'aria-hidden': true, focusable: 'false' },
  h('rect', { x: 5, y: 7, width: 26, height: 22, rx: 4, fill: '#4176E6' }),
  h('circle', { cx: 13, cy: 15.5, r: 3.4, fill: '#FFFFFF' }),
  h('path', { d: 'M8.4 23.6c0-2.8 2.1-4.6 4.6-4.6s4.6 1.8 4.6 4.6z', fill: '#FFFFFF' }),
  h('rect', { x: 20.4, y: 12.6, width: 7.4, height: 2.2, rx: 1.1, fill: '#FFFFFF', opacity: 0.92 }),
  h('rect', { x: 20.4, y: 17.4, width: 5.6, height: 2.2, rx: 1.1, fill: '#FFFFFF', opacity: 0.72 }),
  h('rect', { x: 20.4, y: 22.2, width: 6.6, height: 2.2, rx: 1.1, fill: '#FFFFFF', opacity: 0.52 }),
)

export const apply = ctx => {
  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'customer-crm: dictionaries')
  const t = ctx.locale.bind(NS)

  let previousPanel = null
  ctx.effect(() => ctx.layout.panelInfo.subscribe(() => {
    const active = ctx.layout.panelInfo.getSnapshot().activePanelId
    if (active !== PANEL_ID) previousPanel = active ?? null
  }), 'customer-crm: remember the panel to return to')

  const restorePanel = () => {
    try {
      ctx.layout.selectPanel(previousPanel)
    } catch {
      ctx.layout.selectPanel(null)
    }
  }

  const EntryPanel = () => {
    useEffect(() => {
      takeover.open()
      restorePanel()
    }, [])
    return null
  }

  const TakeoverOverlay = props => {
    const open = useTakeover()
    if (!open) return null
    return h(CustomerWorkspace, {
      t: typeof props.t === 'function' ? props.t : t,
      onBack: () => takeover.close(),
    })
  }

  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
    { name: 'sidebar.panellist', id: PANEL_ID, order: PANEL_ORDER, locale: NS, label: () => t('panel.label') },
    PanelIcon,
  ))

  ctx.slots.inject('main', () => ctx.slots.register(
    { name: 'main', key: PANEL_ID, locale: NS },
    EntryPanel,
  ))

  ctx.slots.inject('shell.overlay', () => ctx.slots.register(
    { name: 'shell.overlay', id: PANEL_ID, locale: NS },
    TakeoverOverlay,
  ))
}
