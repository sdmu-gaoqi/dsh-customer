const { createElement: h, useEffect, useRef, useState } = require('react')
const { Button, Icon } = require('./ui.tsx')
const { SIZES } = require('./constants.ts')

const EXAMPLE_KEYS = ['search.example1', 'search.example2', 'search.example3']

const ModelPicker = ({ t, catalog, model, onModel }) => {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const handlePointer = event => {
      if (ref.current !== null && !ref.current.contains(event.target)) {
        setOpen(false)
        setFilter('')
      }
    }
    const handleKey = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        setFilter('')
      }
    }
    window.addEventListener('mousedown', handlePointer)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('mousedown', handlePointer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const total = catalog.providers.reduce((sum, provider) => sum + provider.models.length, 0)
  const keyword = filter.trim().toLowerCase()
  const groups = catalog.providers
    .map(provider => ({
      ...provider,
      models: provider.models.filter(item => keyword === '' || `${item.name} ${item.id}`.toLowerCase().includes(keyword)),
    }))
    .filter(provider => provider.models.length > 0)

  const current = model === null || model === undefined
    ? undefined
    : catalog.providers
      .flatMap(provider => provider.models.map(item => ({ provider, item })))
      .find(entry => entry.provider.id === model.provider && entry.item.id === model.model)

  const label = current === undefined ? t('search.noModel') : current.item.name
  const providerName = current === undefined ? '' : current.provider.name

  return h(
    'div',
    { className: 'customer-model', ref },
    h(
      'button',
      {
        type: 'button',
        className: 'customer-model__trigger',
        title: providerName === '' ? `${t('search.model')}：${label}` : `${t('search.model')}：${providerName} · ${label}`,
        'aria-haspopup': 'listbox',
        'aria-expanded': open,
        onClick: () => setOpen(value => !value),
      },
      h('span', { className: 'customer-model__mark' }, '✦'),
      h('span', { className: 'customer-model__name' }, label),
      h('span', { className: 'customer-model__caret' }, '▾'),
    ),
    open
      ? h(
        'div',
        { className: 'customer-model__menu', role: 'listbox' },
        total > 8
          ? h('input', {
            className: 'customer-model__search',
            autoFocus: true,
            value: filter,
            placeholder: t('search.modelSearch'),
            onChange: event => setFilter(event.target.value),
          })
          : null,
        groups.length === 0
          ? h('div', { className: 'customer-model__empty' }, t('search.noModel'))
          : groups.map(provider => h(
            'div',
            { key: provider.id },
            h('div', { className: 'customer-model__group' }, provider.name),
            provider.models.map(item => {
              const active = model !== null && model !== undefined
                && model.provider === provider.id && model.model === item.id
              return h(
                'button',
                {
                  key: `${provider.id}:${item.id}`,
                  type: 'button',
                  role: 'option',
                  'aria-selected': active,
                  className: 'customer-model__item' + (active ? ' customer-model__item--active' : ''),
                  title: item.name,
                  onClick: () => {
                    onModel({ provider: provider.id, model: item.id })
                    setOpen(false)
                    setFilter('')
                  },
                },
                h('span', { className: 'customer-model__item-name' }, item.name),
                active ? h('span', { className: 'customer-model__check' }, '✓') : null,
              )
            }),
          )),
      )
      : null,
  )
}

const FilterInput = ({ label, value, placeholder, onChange }) => h(
  'label',
  { className: 'customer-search__filter' },
  h('span', { className: 'customer-search__filter-label' }, label),
  h('input', {
    className: 'customer-search__filter-input',
    value,
    placeholder,
    onChange: event => onChange(event.target.value),
  }),
)

export const SearchPanel = ({
  t, query, onQuery, filters, onFilters, catalog, model, onModel,
  onSearch, onStop, searching, phase, history, onReuse,
}) => {
  const [historyOpen, setHistoryOpen] = useState(false)
  const historyRef = useRef(null)

  useEffect(() => {
    if (!historyOpen) return undefined
    const handlePointer = event => {
      if (historyRef.current !== null && !historyRef.current.contains(event.target)) setHistoryOpen(false)
    }
    const handleKey = event => {
      if (event.key === 'Escape') setHistoryOpen(false)
    }
    window.addEventListener('mousedown', handlePointer)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('mousedown', handlePointer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [historyOpen])

  const update = (key, value) => onFilters({ ...filters, [key]: value })

  const submit = () => {
    if (!searching) onSearch()
  }

  return h(
    'section',
    { className: 'customer-search' },
    h(
      'div',
      { className: 'customer-search__lead' },
      h('span', { className: 'customer-search__lead-text' }, t('search.lead')),
      h('span', { className: 'customer-search__shortcut' }, t('search.shortcut')),
    ),
    h('textarea', {
      className: 'customer-search__input',
      value: query,
      placeholder: t('search.placeholder'),
      'aria-label': t('search.placeholder'),
      rows: 2,
      onChange: event => onQuery(event.target.value),
      onKeyDown: event => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          submit()
        }
      },
    }),
    query.trim() === ''
      ? h(
        'div',
        { className: 'customer-search__examples' },
        h('span', { className: 'customer-search__examples-label' }, t('search.exampleLabel')),
        EXAMPLE_KEYS.map(key => h(
          'button',
          {
            key,
            type: 'button',
            className: 'customer-search__example',
            onClick: () => onQuery(t(key)),
          },
          t(key),
        )),
      )
      : null,
    h(
      'div',
      { className: 'customer-search__bar' },
      h(
        'div',
        { className: 'customer-search__filters' },
        h(FilterInput, { label: t('search.region'), value: filters.region, placeholder: t('search.regionHint'), onChange: value => update('region', value) }),
        h(
          'label',
          { className: 'customer-search__filter' },
          h('span', { className: 'customer-search__filter-label' }, t('search.scale')),
          h(
            'select',
            {
              className: 'customer-search__filter-input customer-search__filter-input--select',
              value: filters.scale,
              onChange: event => update('scale', event.target.value),
            },
            SIZES.map(size => h('option', { key: size, value: size === SIZES[0] ? '' : size }, size)),
          ),
        ),
        h(FilterInput, { label: t('search.feature'), value: filters.feature, placeholder: t('search.featureHint'), onChange: value => update('feature', value) }),
        h(FilterInput, { label: t('search.exclude'), value: filters.exclude, placeholder: t('search.excludeHint'), onChange: value => update('exclude', value) }),
      ),
      h(
        'div',
        { className: 'customer-search__actions' },
        h(
          'div',
          { className: 'customer-search__tools' },
          h(ModelPicker, { t, catalog, model, onModel }),
          history.length === 0
            ? null
            : h(
              'div',
              { className: 'customer-model', ref: historyRef },
              h(
                Button,
                { variant: 'ghost', size: 'small', className: 'customer-search__history', onClick: () => setHistoryOpen(value => !value) },
                h(Icon, { name: 'history', className: 'customer-search__history-icon' }),
                t('search.history'),
              ),
              historyOpen
                ? h(
                  'div',
                  { className: 'customer-model__menu customer-model__menu--history' },
                  history.map(record => h(
                    'button',
                    {
                      key: record.id,
                      type: 'button',
                      className: 'customer-model__item',
                      onClick: () => {
                        onReuse(record.query)
                        setHistoryOpen(false)
                      },
                    },
                    record.query,
                  )),
                )
                : null,
            ),
        ),
        h(
          'div',
          { className: 'customer-search__submit' },
          searching
            ? h('span', { className: 'customer-searching' }, h('span', { className: 'customer-searching__dot' }), phase)
            : phase === ''
              ? null
              : h('span', { className: 'customer-search__phase' }, phase),
          searching
            ? h(Button, { variant: 'outline', className: 'customer-search__stop', onClick: onStop }, t('search.stop'))
            : h(
              Button,
              { variant: 'primary', className: 'customer-search__run', onClick: submit, disabled: query.trim() === '' },
              h(Icon, { name: 'search', className: 'customer-search__run-icon' }),
              t('search.run'),
            ),
        ),
      ),
    ),
  )
}
