const { createElement: h } = require('react')
const { Button, Icon } = require('./ui.tsx')

export const ResultsPanel = ({ t, result, selected, onToggle, onToggleAll, onCollect, onClear }) => {
  const rows = result.customers
  const allChecked = rows.length > 0 && rows.every(row => selected.has(row.name))

  return h(
    'section',
    { className: 'customer-results' },
    h(
      'div',
      { className: 'customer-results__head' },
      h('input', {
        type: 'checkbox',
        className: 'customer-results__check',
        checked: allChecked,
        onChange: () => onToggleAll(!allChecked),
      }),
      h('span', { className: 'customer-results__title' }, `${t('results.found')} ${rows.length} ${t('results.unit')}`),
      result.summary === '' ? null : h('span', { className: 'customer-results__summary' }, `· ${result.summary}`),
      result.enriching === true
        ? h('span', { className: 'customer-results__enriching' }, h('span', { className: 'customer-results__enriching-dot' }), t('results.enriching'))
        : null,
      h('span', { className: 'customer-results__count' }, `${t('results.selected')} ${selected.size}`),
      h(Button, { variant: 'ghost', size: 'small', onClick: onClear }, t('results.clear')),
    ),
    h(
      'ul',
      { className: 'customer-results__list' },
      rows.map(row => h(
        'li',
        {
          key: row.name,
          className: 'customer-results__row' + (selected.has(row.name) ? ' customer-results__row--picked' : ''),
        },
        h('input', {
          type: 'checkbox',
          className: 'customer-results__check',
          checked: selected.has(row.name),
          onChange: () => onToggle(row.name),
        }),
        h(
          'div',
          { className: 'customer-results__main' },
          h('div', { className: 'customer-results__name' }, row.name),
          h(
            'div',
            { className: 'customer-results__meta' },
            row.region === '' ? null : h('span', { className: 'customer-results__meta-item' }, row.region),
            row.industry === '' ? null : h('span', { className: 'customer-results__meta-item' }, row.industry),
            row.scale === '' ? null : h('span', { className: 'customer-results__meta-item' }, row.scale),
            row.phone === ''
              ? null
              : h(
                'span',
                {
                  className: 'customer-results__meta-item'
                    + (row.phoneVerified === true ? ' customer-results__meta-item--verified' : ''),
                  title: row.phoneVerified === true ? t('results.verified') : t('results.unverified'),
                },
                row.phone,
                row.phoneVerified === true
                  ? h('span', { className: 'customer-results__verified' }, '✓')
                  : h('span', { className: 'customer-results__meta-note' }, `（${t('results.unverified')}）`),
              ),
          ),
          row.address === undefined || row.address === ''
            ? null
            : h(
              'div',
              { className: 'customer-results__address', title: row.address },
              h(Icon, { name: 'pin', className: 'customer-results__address-icon' }),
              h('span', { className: 'customer-results__address-text' }, row.address),
            ),
          row.products === '' ? null : h('div', { className: 'customer-results__meta' }, h('span', { className: 'customer-results__meta-item' }, row.products)),
          row.reason === '' ? null : h('div', { className: 'customer-results__reason' }, `${t('results.reason')}：${row.reason}`),
          row.sourceUrl === ''
            ? h('span', { className: 'customer-results__unverified' }, t('results.modelOnly'))
            : h(
              'a',
              {
                className: 'customer-results__link',
                href: row.sourceUrl,
                target: '_blank',
                rel: 'noreferrer',
              },
              `${t('results.source')}：${row.sourceTitle === '' ? row.sourceUrl : row.sourceTitle}`,
            ),
        ),
      )),
    ),
    h(
      'div',
      { className: 'customer-results__foot' },
      h('span', { className: 'customer-results__count customer-results__count--foot' }, `${t('results.selected')} ${selected.size}`),
      h(Button, { variant: 'primary', onClick: onCollect, disabled: rows.length === 0 }, t('results.collect')),
    ),
  )
}
