const { createElement: h, useEffect, useRef, useState } = require('react')
const { Icon } = require('./ui.tsx')

const MENU_WIDTH = 168
const MENU_HEIGHT = 88

export const GroupRail = ({
  t, tabs, activeTab, onTab, todayCount, showingToday, onToday,
  renewCount, showingRenew, onRenew, dataPath, onRename, onDelete,
}) => {
  const [menu, setMenu] = useState(null)
  const menuRef = useRef(null)

  useEffect(() => {
    if (menu === null) return undefined
    const close = () => setMenu(null)
    const handlePointer = event => {
      if (menuRef.current !== null && !menuRef.current.contains(event.target)) close()
    }
    const handleKey = event => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('mousedown', handlePointer)
    window.addEventListener('keydown', handleKey)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('mousedown', handlePointer)
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('scroll', close, true)
    }
  }, [menu])

  const openMenu = (tab, x, y) => {
    setMenu({
      tab,
      x: Math.max(8, Math.min(x, window.innerWidth - MENU_WIDTH - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - MENU_HEIGHT - 8)),
    })
  }

  const menuFor = menu !== null && tabs.some(tab => tab.id === menu.tab.id)
    ? menu
    : null

  return h(
    'aside',
    { className: 'customer-rail' },
    h(
      'div',
      { className: 'customer-rail__head' },
      h('span', { className: 'customer-rail__label' }, t('rail.groups')),
      tabs.length === 0 ? null : h('span', { className: 'customer-rail__total' }, tabs.length),
    ),
    tabs.length === 0
      ? h('div', { className: 'customer-rail__empty' }, t('rail.empty'))
      : tabs.map(tab => h(
        'div',
        {
          key: tab.id,
          className: 'customer-rail__item' + (menuFor !== null && menuFor.tab.id === tab.id ? ' customer-rail__item--open' : ''),
        },
        h(
          'button',
          {
            type: 'button',
            className: 'customer-rail__row'
              + (!showingToday && tab.id === activeTab ? ' customer-rail__row--active' : ''),
            onClick: () => onTab(tab.id),
            onContextMenu: event => {
              event.preventDefault()
              openMenu(tab, event.clientX, event.clientY)
            },
            title: tab.name,
          },
          h('span', { className: 'customer-rail__name' }, tab.name),
          h('span', { className: 'customer-rail__count' }, tab.count),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'customer-rail__more',
            title: t('rail.more'),
            'aria-label': t('rail.more'),
            'aria-haspopup': 'menu',
            'aria-expanded': menuFor !== null && menuFor.tab.id === tab.id,
            onClick: event => {
              event.stopPropagation()
              const rect = event.currentTarget.getBoundingClientRect()
              openMenu(tab, rect.right - 8, rect.bottom + 4)
            },
          },
          '⋯',
        ),
      )),
    todayCount === 0
      ? null
      : h(
        'div',
        null,
        h('div', { className: 'customer-rail__label customer-rail__label--gap' }, t('rail.follow')),
        h(
          'button',
          {
            type: 'button',
            className: 'customer-rail__today' + (showingToday ? ' customer-rail__today--active' : ''),
            onClick: onToday,
          },
          h('span', { className: 'customer-rail__today-title' }, `${t('rail.today')} ${todayCount} ${t('results.unit')}`),
          h('span', { className: 'customer-rail__today-hint' }, showingToday ? t('rail.todayBack') : t('rail.todayHint')),
        ),
      ),
    renewCount === 0
      ? null
      : h(
        'div',
        null,
        h('div', { className: 'customer-rail__label customer-rail__label--gap' }, t('rail.contracts')),
        h(
          'button',
          {
            type: 'button',
            className: 'customer-rail__today customer-rail__today--renew' + (showingRenew ? ' customer-rail__today--active' : ''),
            onClick: onRenew,
          },
          h('span', { className: 'customer-rail__today-title' }, `${t('rail.renew')} ${renewCount} ${t('results.unit')}`),
          h('span', { className: 'customer-rail__today-hint' }, showingRenew ? t('rail.todayBack') : t('rail.renewHint')),
        ),
      ),
    h(
      'div',
      { className: 'customer-rail__foot' },
      h(
        'div',
        { className: 'customer-rail__foot-head' },
        h(Icon, { name: 'folder', className: 'customer-rail__foot-icon' }),
        h('span', null, t('rail.dataFile')),
      ),
      h('div', { className: 'customer-rail__path', title: dataPath }, dataPath),
    ),
    menuFor === null
      ? null
      : h(
        'div',
        {
          className: 'customer-rail__menu',
          role: 'menu',
          ref: menuRef,
          style: { left: `${menuFor.x}px`, top: `${menuFor.y}px` },
        },
        h(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: 'customer-rail__menu-item',
            onClick: () => {
              const target = menuFor.tab
              setMenu(null)
              onRename(target)
            },
          },
          t('rail.rename'),
        ),
        h(
          'button',
          {
            type: 'button',
            role: 'menuitem',
            className: 'customer-rail__menu-item customer-rail__menu-item--danger',
            onClick: () => {
              const target = menuFor.tab
              setMenu(null)
              onDelete(target)
            },
          },
          t('rail.delete'),
        ),
      ),
  )
}
