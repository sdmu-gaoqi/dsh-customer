const { createElement: h } = require('react')
const { Button, Empty, Icon, formatShort, formatDate, endOfToday } = require('./ui.tsx')
const {
  COLUMN_LABEL_KEYS, COLUMN_WIDTHS, STATUSES, statusKey, statusClass,
  contractState, contractStateKey, featuredContract,
} = require('./constants.ts')

const cellText = (customer, key) => {
  if (key === 'region') return customer.region
  if (key === 'industry') return customer.industry
  if (key === 'scale') return customer.scale
  if (key === 'products') return customer.products
  if (key === 'reason') return customer.reason
  if (key === 'lastFollowAt') return formatShort(customer.lastFollowAt)
  if (key === 'nextFollowAt') return formatShort(customer.nextFollowAt)
  return ''
}

const Cell = ({ t, customer, column, contracts }) => {
  if (column === 'status') {
    return h('span', { className: `customer-status customer-status--${statusClass(customer.status)}` }, t(statusKey(customer.status)))
  }
  if (column === 'contract') {
    const contract = featuredContract(contracts, customer.id)
    if (contract === null) return h('span', { className: 'customer-void' }, t('common.never'))
    const state = contractState(contract)
    return h('span', { className: `customer-contract__state customer-contract__state--${state}` }, t(contractStateKey(state)))
  }
  if (column === 'rating') {
    return h('span', { className: `customer-rating customer-rating--${customer.rating.toLowerCase()}` }, customer.rating)
  }
  if (column === 'tags') {
    return customer.tags.length === 0
      ? null
      : h('span', null, customer.tags.map(tag => h('span', { key: tag, className: 'customer-tag' }, tag)))
  }
  if (column === 'sourceUrl') {
    if (customer.sourceUrl === '') return null
    return h(
      'a',
      {
        className: 'customer-table__link',
        href: customer.sourceUrl,
        target: '_blank',
        rel: 'noreferrer',
        onClick: event => event.stopPropagation(),
      },
      t('table.source'),
    )
  }
  const value = cellText(customer, column)
  if (column === 'nextFollowAt' && Number(customer.nextFollowAt) > 0 && Number(customer.nextFollowAt) <= endOfToday()) {
    return h('span', { className: 'customer-table__due' }, value)
  }
  return value === '' ? null : value
}

const contractTitle = (t, contracts, customer) => {
  const contract = featuredContract(contracts, customer.id)
  if (contract === null) return ''
  return `${contract.title} · ${t('contract.end')} ${formatDate(contract.endAt) || t('contract.openEnd')}`
}

export const CustomerTable = ({
  t, title, customers, columns, contracts, keyword, onKeyword, status, onStatus,
  onOpen, onColumns, onExport, onAdd, onImport, showingToday, onShowAll, emptyTitle, emptyHint,
}) => {
  const nameWidth = 24
  const totalWeight = columns.reduce((sum, column) => sum + (COLUMN_WIDTHS[column] ?? 10), 0) || 1
  const options = [{ value: '', label: t('library.all') }]
    .concat(STATUSES.map(item => ({ value: item, label: t(statusKey(item)) })))

  return h(
    'section',
    { className: 'customer-library' },
    h(
      'div',
      { className: 'customer-library__toolbar' },
      h(
        'div',
        { className: 'customer-library__heading' },
        h('span', { className: 'customer-library__title' }, title),
        h('span', { className: 'customer-library__count' }, `${customers.length} ${t('library.count')}`),
      ),
      h(
        Button,
        { variant: 'primary', size: 'small', className: 'customer-library__add', onClick: onAdd },
        h(Icon, { name: 'plus', className: 'customer-library__add-icon' }),
        t('library.add'),
      ),
      h(
        Button,
        { variant: 'ghost', size: 'small', className: 'customer-library__import', onClick: onImport },
        h(Icon, { name: 'upload', className: 'customer-library__import-icon' }),
        t('library.import'),
      ),
      showingToday && onShowAll !== undefined
        ? h(Button, { variant: 'ghost', size: 'small', className: 'customer-library__all', onClick: onShowAll }, t('library.all'))
        : null,
      h('div', { className: 'customer-modal__spacer' }),
      h(
        'div',
        { className: 'customer-library__search' },
        h(Icon, { name: 'search', className: 'customer-library__search-icon' }),
        h('input', {
          className: 'customer-library__search-input',
          value: keyword,
          placeholder: t('library.search'),
          onChange: event => onKeyword(event.target.value),
        }),
      ),
      h(
        'select',
        {
          className: 'customer-select customer-library__status',
          value: status,
          onChange: event => onStatus(event.target.value),
        },
        options.map(option => h('option', { key: option.value, value: option.value }, option.label)),
      ),
      h(Button, { variant: 'ghost', size: 'small', onClick: onColumns }, t('library.columns')),
      h(Button, { variant: 'outline', size: 'small', onClick: onExport }, t('library.export')),
    ),
    h(
      'div',
      { className: 'customer-library__body' },
      customers.length === 0
        ? h(Empty, { title: emptyTitle ?? t('library.empty'), hint: emptyHint ?? t('library.emptyHint') })
        : h(
          'table',
          { className: 'customer-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', { className: 'customer-table__head', style: { width: `${nameWidth}%` } }, t('table.name')),
              columns.map(column => h(
                'th',
                {
                  key: column,
                  className: 'customer-table__head',
                  style: { width: `${(76 * (COLUMN_WIDTHS[column] ?? 10)) / totalWeight}%` },
                },
                t(COLUMN_LABEL_KEYS[column]),
              )),
            ),
          ),
          h(
            'tbody',
            null,
            customers.map(customer => h(
              'tr',
              {
                key: customer.id,
                className: 'customer-table__row',
                onClick: () => onOpen(customer.id),
              },
              h(
                'td',
                { className: 'customer-table__cell customer-table__cell--name', title: customer.name },
                h('div', { className: 'customer-table__name' }, customer.name),
                customer.address === undefined || customer.address === ''
                  ? null
                  : h('div', { className: 'customer-table__name-address', title: customer.address }, customer.address),
              ),
              columns.map(column => h(
                'td',
                {
                  key: column,
                  className: 'customer-table__cell',
                  title: column === 'contract' ? contractTitle(t, contracts, customer) : cellText(customer, column),
                },
                h(Cell, { t, customer, column, contracts }),
              )),
            )),
          ),
        ),
    ),
  )
}
