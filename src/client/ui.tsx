const { createElement: h, useEffect } = require('react')

const ICONS = {
  search: [
    { tag: 'circle', props: { cx: 7, cy: 7, r: 4.2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 } },
    { tag: 'path', props: { d: 'M10.2 10.2 13.4 13.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' } },
  ],
  settings: [
    { tag: 'path', props: { d: 'M2.5 5.2h11M2.5 10.8h11', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' } },
    { tag: 'circle', props: { cx: 6, cy: 5.2, r: 1.6, fill: 'var(--dsw-alias-bg-layer-1)', stroke: 'currentColor', strokeWidth: 1.4 } },
    { tag: 'circle', props: { cx: 10.4, cy: 10.8, r: 1.6, fill: 'var(--dsw-alias-bg-layer-1)', stroke: 'currentColor', strokeWidth: 1.4 } },
  ],
  history: [
    { tag: 'circle', props: { cx: 8, cy: 8, r: 5.3, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 } },
    { tag: 'path', props: { d: 'M8 5.1v3.4l2.3 1.3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' } },
  ],
  folder: [
    { tag: 'path', props: { d: 'M2.4 4.6h4l1.2 1.6h6v6.2H2.4z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinejoin: 'round' } },
  ],
  pin: [
    { tag: 'path', props: { d: 'M8 13.2c2.9-3.1 4.4-5.2 4.4-7.1a4.4 4.4 0 1 0-8.8 0c0 1.9 1.5 4 4.4 7.1z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinejoin: 'round' } },
    { tag: 'circle', props: { cx: 8, cy: 6, r: 1.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 } },
  ],
  close: [
    { tag: 'path', props: { d: 'M4 4l8 8M12 4l-8 8', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' } },
  ],
  plus: [
    { tag: 'path', props: { d: 'M8 3.4v9.2M3.4 8h9.2', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' } },
  ],
  upload: [
    { tag: 'path', props: { d: 'M8 10.8V3.6M4.9 6.5 8 3.4l3.1 3.1M2.8 11.2v1.6h10.4v-1.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' } },
  ],
}

export const Icon = ({ name, className }) => h(
  'svg',
  {
    className: ['customer-icon', className ?? ''].filter(Boolean).join(' '),
    viewBox: '0 0 16 16',
    'aria-hidden': 'true',
    focusable: 'false',
  },
  ICONS[name].map((node, index) => h(node.tag, { key: index, ...node.props })),
)

export const Button = ({ children, variant, size, onClick, disabled, title, ariaLabel, className }) => h(
  'button',
  {
    type: 'button',
    title,
    disabled,
    onClick,
    'aria-label': ariaLabel,
    className: [
      'customer-button',
      variant === undefined ? '' : `customer-button--${variant}`,
      size === undefined ? '' : `customer-button--${size}`,
      className ?? '',
    ].filter(Boolean).join(' '),
  },
  children,
)

export const Modal = ({ title, children, footer, onClose, width }) => {
  useEffect(() => {
    const handle = event => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [onClose])

  return h(
    'div',
    { className: 'customer-modal' },
    h('div', { className: 'customer-modal__mask', onClick: onClose }),
    h(
      'div',
      { className: 'customer-modal__panel', style: width === undefined ? undefined : { width } },
      h(
        'div',
        { className: 'customer-modal__head' },
        h('span', null, title),
        h(
          Button,
          { variant: 'ghost', size: 'small', className: 'customer-modal__spacer', onClick: onClose },
          '✕',
        ),
      ),
      h('div', { className: 'customer-modal__body' }, children),
      footer === undefined || footer === null ? null : h('div', { className: 'customer-modal__foot' }, footer),
    ),
  )
}

export const Field = ({ label, hint, children }) => h(
  'div',
  { className: 'customer-modal__field' },
  label === undefined ? null : h('div', { className: 'customer-modal__label' }, label),
  children,
  hint === undefined ? null : h('div', { className: 'customer-modal__hint' }, hint),
)

export const TextInput = ({ value, onChange, placeholder, onKeyDown, autoFocus }) => h('input', {
  className: 'customer-input',
  value,
  placeholder,
  autoFocus,
  onChange: event => onChange(event.target.value),
  onKeyDown,
})

export const TextArea = ({ value, onChange, placeholder, rows, onKeyDown }) => h('textarea', {
  className: 'customer-textarea',
  value,
  rows,
  placeholder,
  onChange: event => onChange(event.target.value),
  onKeyDown,
})

export const Select = ({ value, onChange, options, className }) => h(
  'select',
  {
    className: className ?? 'customer-select',
    value,
    onChange: event => onChange(event.target.value),
  },
  options.map(option => h('option', { key: option.value, value: option.value }, option.label)),
)

export const Toast = ({ message }) => (message === '' ? null : h('div', { className: 'customer-toast' }, message))

export const Empty = ({ title, hint, icon }) => h(
  'div',
  { className: 'customer-empty' },
  h('span', { className: 'customer-empty__icon' }, h(Icon, { name: icon ?? 'search', className: 'customer-empty__icon-mark' })),
  h('div', { className: 'customer-empty__title' }, title),
  hint === undefined ? null : h('div', { className: 'customer-empty__hint' }, hint),
)

const decodeCsv = buffer => {
  const bytes = new Uint8Array(buffer)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    try {
      return new TextDecoder('gbk').decode(bytes)
    } catch {
      return new TextDecoder().decode(bytes)
    }
  }
}

export const readFileText = async file => {
  if (typeof file.arrayBuffer === 'function') return decodeCsv(await file.arrayBuffer())
  const buffer = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error ?? new Error('读取文件失败'))
    reader.readAsArrayBuffer(file)
  })
  return decodeCsv(buffer)
}

const readFileBytes = async file => {
  if (typeof file.arrayBuffer === 'function') return new Uint8Array(await file.arrayBuffer())
  const buffer = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error ?? new Error('读取文件失败'))
    reader.readAsArrayBuffer(file)
  })
  return new Uint8Array(buffer)
}

export const readFileBase64 = async file => {
  const bytes = await readFileBytes(file)
  let binary = ''
  const chunk = 0x8000
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk))
  }
  return btoa(binary)
}

export const fileSize = size => {
  const bytes = Number(size) || 0
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return bytes >= 1024 ? `${Math.round(bytes / 1024)} KB` : `${bytes} B`
}

export const copyText = async value => {
  const body = String(value ?? '')
  if (body === '') return false
  try {
    await navigator.clipboard.writeText(body)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = body
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }
}

const pad = value => String(value).padStart(2, '0')

export const formatDate = value => {
  const stamp = Number(value)
  if (stamp <= 0) return ''
  const date = new Date(stamp)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const formatShort = value => {
  const stamp = Number(value)
  if (stamp <= 0) return ''
  const date = new Date(stamp)
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const formatDateTime = value => {
  const stamp = Number(value)
  if (stamp <= 0) return ''
  const date = new Date(stamp)
  return `${formatDate(stamp)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const endOfToday = () => {
  const date = new Date()
  date.setHours(23, 59, 59, 999)
  return date.getTime()
}

export const startOfWeek = () => {
  const date = new Date()
  const day = date.getDay()
  const offset = day === 0 ? 6 : day - 1
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - offset)
  return date.getTime()
}

export const toDateInput = value => {
  const stamp = Number(value)
  if (stamp <= 0) return ''
  return formatDate(stamp)
}

export const fromDateInput = value => {
  if (typeof value !== 'string' || value.trim() === '') return 0
  const parsed = new Date(`${value.trim()}T10:00:00`)
  const stamp = parsed.getTime()
  return Number.isNaN(stamp) ? 0 : stamp
}
