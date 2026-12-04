const { useEffect, useState } = require('react')
const { streamPost } = require('./api.ts')

const empty = () => ({
  query: '',
  filters: { region: '', scale: '', feature: '', exclude: '' },
  model: null,
  searching: false,
  phase: '',
  error: null,
  result: null,
  selected: new Set(),
})

let state = empty()
let controller = null
const listeners = new Set()

const publish = patch => {
  state = { ...state, ...patch }
  listeners.forEach(listener => listener(state))
}

export const searchSession = {
  get: () => state,
  subscribe: listener => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  setQuery: query => publish({ query }),
  setFilters: filters => publish({ filters }),
  setModel: model => publish({ model }),
  setSelected: selected => publish({ selected }),
  clearError: () => publish({ error: null }),
  clearResult: () => publish({ result: null, selected: new Set(), error: null, phase: '' }),
  stop: () => {
    if (controller !== null) controller.abort()
  },
  start: async ({ body, failureMessage }) => {
    if (controller !== null) controller.abort()
    const next = new AbortController()
    controller = next
    publish({ searching: true, phase: '', error: null, result: null, selected: new Set() })
    try {
      await streamPost('search', body, event => {
        if (event.type === 'phase') publish({ phase: String(event.message) })
        if (event.type === 'error') {
          publish({
            phase: '',
            error: {
              message: String(event.message ?? failureMessage),
              detail: String(event.detail ?? ''),
              hint: String(event.hint ?? ''),
            },
          })
        }
        if (event.type === 'result') {
          const data = event.data
          publish({
            phase: '',
            error: null,
            result: { ...data },
            selected: data.enriching === true ? new Set(data.customers.map(item => item.name)) : state.selected,
          })
        }
        if (event.type === 'enrich') {
          publish({
            result: state.result === null
              ? state.result
              : {
                ...state.result,
                customers: state.result.customers.map(item => (item.name === event.name ? { ...item, ...event.patch } : item)),
              },
          })
        }
      }, next.signal)
    } catch (error) {
      if (error?.name !== 'AbortError') {
        publish({ phase: '', error: { message: failureMessage, detail: error.message, hint: '' } })
      }
    } finally {
      if (controller === next) controller = null
      publish({ searching: false })
    }
  },
}

export const useSearchSession = () => {
  const [value, setValue] = useState(state)
  useEffect(() => searchSession.subscribe(setValue), [])
  return value
}
