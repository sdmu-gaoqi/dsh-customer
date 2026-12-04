const { useEffect, useState } = require('react')

let open = false
const listeners = new Set()

const publish = () => {
  listeners.forEach(listener => listener())
}

export const takeover = {
  isOpen: () => open,
  open: () => {
    if (open) return
    open = true
    publish()
  },
  close: () => {
    if (!open) return
    open = false
    publish()
  },
  subscribe: listener => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

export const useTakeover = () => {
  const [value, setValue] = useState(open)
  useEffect(() => takeover.subscribe(() => setValue(open)), [])
  return value
}
