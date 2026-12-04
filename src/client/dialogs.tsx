const { createElement: h, useState } = require('react')
const { Button, Field, Icon, Modal, TextArea, TextInput, fileSize, readFileText, toDateInput, fromDateInput } = require('./ui.tsx')
const { COLUMN_KEYS, COLUMN_LABEL_KEYS } = require('./constants.ts')

const ADD_FIELDS = [
  { key: 'region', label: 'table.region', placeholder: '山东临沂' },
  { key: 'industry', label: 'table.industry', placeholder: '板材加工' },
  { key: 'products', label: 'table.products', placeholder: '多层板' },
  { key: 'phone', label: 'drawer.phone', placeholder: '0539-1234567' },
  { key: 'website', label: 'drawer.website', placeholder: 'https://' },
  { key: 'sourceUrl', label: 'table.source', placeholder: 'https://' },
  { key: 'address', label: 'drawer.address', placeholder: '兰山区义堂镇工业园' },
]

export const AddCustomerDialog = ({ t, defaultTab, onCancel, onSubmit, busy, error }) => {
  const [form, setForm] = useState({
    name: '',
    tabName: defaultTab,
    region: '',
    industry: '',
    products: '',
    phone: '',
    website: '',
    sourceUrl: '',
    address: '',
    tags: '',
    note: '',
  })

  const set = (key, value) => setForm(current => ({ ...current, [key]: value }))

  const submit = () => onSubmit({
    tabName: form.tabName,
    customer: {
      ...form,
      tags: form.tags.split(/[、,，;；\s]+/).map(item => item.trim()).filter(Boolean),
    },
  })

  return h(
    Modal,
    {
      title: t('add.title'),
      width: '640px',
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(Button, { variant: 'primary', onClick: submit, disabled: busy || form.name.trim() === '' }, t('add.save')),
      ),
    },
    h(Field, { label: `${t('table.name')} *` }, h(TextInput, { value: form.name, onChange: value => set('name', value), placeholder: t('add.nameHint'), autoFocus: true })),
    h(Field, { label: t('add.tab') }, h(TextInput, { value: form.tabName, onChange: value => set('tabName', value), placeholder: '板材客户' })),
    h(
      'div',
      { className: 'customer-form__grid' },
      ADD_FIELDS.map(field => h(
        'div',
        { key: field.key, className: 'customer-form__cell' },
        h(Field, { label: t(field.label) }, h(TextInput, {
          value: form[field.key],
          onChange: value => set(field.key, value),
          placeholder: field.placeholder,
        })),
      )),
    ),
    h(Field, { label: t('drawer.tags'), hint: t('add.tagsHint') }, h(TextInput, { value: form.tags, onChange: value => set('tags', value), placeholder: '扩产、新厂' })),
    h(Field, { label: t('drawer.note') }, h(TextArea, { value: form.note, onChange: value => set('note', value), rows: 2, placeholder: t('add.noteHint') })),
    error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
  )
}

export const ImportDialog = ({ t, tabs, onCancel, onSubmit, busy, error }) => {
  const [files, setFiles] = useState([])
  const [tabName, setTabName] = useState('')
  const [reading, setReading] = useState(false)
  const [readError, setReadError] = useState('')

  const options = [{ value: '', label: t('import.byFile') }]
    .concat(tabs.map(tab => ({ value: tab.name, label: tab.name })))

  const submit = async () => {
    setReading(true)
    setReadError('')
    try {
      const payload = await Promise.all(files.map(async file => ({ name: file.name, content: await readFileText(file) })))
      await onSubmit(payload, tabName)
    } catch (submitError) {
      setReadError(submitError.message)
    } finally {
      setReading(false)
    }
  }

  const message = error !== '' ? error : readError

  return h(
    Modal,
    {
      title: t('import.title'),
      width: '600px',
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(
          Button,
          { variant: 'primary', onClick: submit, disabled: busy || reading || files.length === 0 },
          reading ? t('import.reading') : `${t('import.save')}（${files.length}）`,
        ),
      ),
    },
    h(
      'label',
      { className: 'customer-upload' },
      h(Icon, { name: 'upload', className: 'customer-upload__icon' }),
      h('span', { className: 'customer-upload__text' }, t('import.pick')),
      h('input', {
        type: 'file',
        multiple: true,
        accept: '.csv,text/csv',
        className: 'customer-upload__input',
        onChange: event => setFiles([...event.target.files]),
      }),
    ),
    files.length === 0
      ? h('div', { className: 'customer-upload__empty' }, t('import.empty'))
      : h(
        'ul',
        { className: 'customer-upload__list' },
        files.map(file => h(
          'li',
          { key: file.name, className: 'customer-upload__item' },
          h('span', { className: 'customer-upload__name', title: file.name }, file.name),
          h('span', { className: 'customer-upload__size' }, fileSize(file.size)),
        )),
      ),
    h(
      Field,
      { label: t('import.target'), hint: t('import.targetHint') },
      h(
        'select',
        {
          className: 'customer-select customer-import__target',
          value: tabName,
          onChange: event => setTabName(event.target.value),
        },
        options.map(option => h('option', { key: option.value, value: option.value }, option.label)),
      ),
    ),
    message === '' ? null : h('div', { className: 'customer-modal__error' }, message),
  )
}

export const FillDialog = ({ t, busy, error, onCancel, onSubmit }) => {
  const [text, setText] = useState('')

  return h(
    Modal,
    {
      title: t('fill.title'),
      width: '580px',
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(
          Button,
          { variant: 'primary', onClick: () => onSubmit(text), disabled: busy || text.trim() === '' },
          busy ? t('fill.busy') : t('fill.save'),
        ),
      ),
    },
    h('div', { className: 'customer-modal__hint' }, t('fill.hint')),
    h(TextArea, {
      value: text,
      onChange: setText,
      rows: 9,
      placeholder: t('fill.placeholder'),
    }),
    error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
  )
}

export const ContractDialog = ({ t, contract, onCancel, onSubmit, busy, error }) => {
  const [files, setFiles] = useState([])
  const [form, setForm] = useState({
    title: contract === null ? '' : contract.title,
    no: contract === null ? '' : contract.no,
    amount: contract === null ? '' : contract.amount,
    startAt: contract === null ? '' : toDateInput(contract.startAt),
    endAt: contract === null ? '' : toDateInput(contract.endAt),
    note: contract === null ? '' : contract.note,
  })

  const set = (key, value) => setForm(current => ({ ...current, [key]: value }))

  const submit = () => onSubmit({
    id: contract === null ? '' : contract.id,
    title: form.title,
    no: form.no,
    amount: form.amount,
    note: form.note,
    startAt: fromDateInput(form.startAt),
    endAt: fromDateInput(form.endAt),
    files,
  })

  return h(
    Modal,
    {
      title: contract === null ? t('contract.new') : t('contract.edit'),
      width: '560px',
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(Button, { variant: 'primary', onClick: submit, disabled: busy || form.title.trim() === '' }, t('contract.save')),
      ),
    },
    h(Field, { label: `${t('contract.name')} *` }, h(TextInput, {
      value: form.title,
      onChange: value => set('title', value),
      placeholder: t('contract.nameHint'),
      autoFocus: true,
    })),
    h(
      'div',
      { className: 'customer-form__grid' },
      h('div', { className: 'customer-form__cell' }, h(Field, { label: t('contract.no') }, h(TextInput, {
        value: form.no,
        onChange: value => set('no', value),
        placeholder: t('contract.noHint'),
      }))),
      h('div', { className: 'customer-form__cell' }, h(Field, { label: t('contract.amount') }, h(TextInput, {
        value: form.amount,
        onChange: value => set('amount', value),
        placeholder: t('contract.amountHint'),
      }))),
      h('div', { className: 'customer-form__cell' }, h(Field, { label: t('contract.start') }, h('input', {
        className: 'customer-input customer-contract__date',
        type: 'date',
        value: form.startAt,
        onChange: event => set('startAt', event.target.value),
      }))),
      h('div', { className: 'customer-form__cell' }, h(Field, { label: t('contract.end') }, h('input', {
        className: 'customer-input customer-contract__date',
        type: 'date',
        value: form.endAt,
        onChange: event => set('endAt', event.target.value),
      }))),
    ),
    h(Field, { label: t('contract.note') }, h(TextArea, {
      value: form.note,
      onChange: value => set('note', value),
      rows: 3,
      placeholder: t('contract.noteHint'),
    })),
    h(
      'label',
      { className: 'customer-upload customer-contract__upload' },
      h(Icon, { name: 'upload', className: 'customer-upload__icon' }),
      h('span', { className: 'customer-upload__text' }, t('contract.upload')),
      h('input', {
        type: 'file',
        multiple: true,
        className: 'customer-upload__input',
        onChange: event => setFiles([...event.target.files]),
      }),
    ),
    files.length === 0
      ? h('div', { className: 'customer-modal__hint' }, t('contract.uploadHint'))
      : h(
        'ul',
        { className: 'customer-upload__list' },
        files.map(file => h(
          'li',
          { key: `${file.name}-${file.size}`, className: 'customer-upload__item' },
          h('span', { className: 'customer-upload__name', title: file.name }, file.name),
          h('span', { className: 'customer-upload__size' }, fileSize(file.size)),
        )),
      ),
    error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
  )
}

export const CollectDialog = ({ t, result, selectedCount, defaultTab, onCancel, onSubmit, busy, error }) => {
  const [tabName, setTabName] = useState(defaultTab)
  const total = result.customers.length

  return h(
    Modal,
    {
      title: t('collect.title'),
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(
          Button,
          { variant: 'outline', onClick: () => onSubmit('selected', tabName), disabled: busy || selectedCount === 0 },
          `${t('collect.selected')}（${selectedCount}）`,
        ),
        h(
          Button,
          { variant: 'primary', onClick: () => onSubmit('all', tabName), disabled: busy },
          `${t('collect.all')}（${total}）`,
        ),
      ),
    },
    h(
      Field,
      { label: t('collect.tab') },
      h(TextInput, { value: tabName, onChange: setTabName, placeholder: '板材客户' }),
    ),
    h('div', { className: 'customer-modal__hint' }, t('collect.hint')),
    h('div', { className: 'customer-modal__hint' }, `${t('results.found')} ${total} ${t('results.unit')} · ${t('results.selected')} ${selectedCount}`),
    error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
  )
}

export const RenameDialog = ({ t, tab, onCancel, onSubmit, busy, error }) => {
  const [name, setName] = useState(tab.name)

  return h(
    Modal,
    {
      title: t('rename.title'),
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(Button, { variant: 'primary', onClick: () => onSubmit(name), disabled: busy || name.trim() === '' }, t('common.save')),
      ),
    },
    h(Field, { label: t('rename.label') }, h(TextInput, { value: name, onChange: setName, autoFocus: true })),
    error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
  )
}

export const ColumnsDialog = ({ t, columns, onCancel, onSave }) => {
  const [picked, setPicked] = useState(columns)

  const toggle = column => {
    setPicked(current => (current.includes(column)
      ? current.filter(item => item !== column)
      : COLUMN_KEYS.filter(item => current.includes(item) || item === column)))
  }

  return h(
    Modal,
    {
      title: t('columns.title'),
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(Button, { variant: 'primary', onClick: () => onSave(picked) }, t('common.save')),
      ),
    },
    h('div', { className: 'customer-columns' },
      COLUMN_KEYS.map(column => h(
        'label',
        { key: column, className: 'customer-columns__item' },
        h('input', {
          type: 'checkbox',
          checked: picked.includes(column),
          onChange: () => toggle(column),
        }),
        t(COLUMN_LABEL_KEYS[column]),
      )),
    ),
    h('div', { className: 'customer-modal__hint' }, t('columns.hint')),
  )
}

export const SettingsDialog = ({ t, settings, onCancel, onSave, onPickFolder, onOpenFolder, busy, error }) => {
  const [dataPath, setDataPath] = useState(settings.dataPath)

  return h(
    Modal,
    {
      title: t('settings.title'),
      onClose: onCancel,
      footer: h(
        'div',
        { className: 'customer-drawer__row', style: { width: '100%' } },
        h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
        h('div', { className: 'customer-modal__spacer' }),
        h(Button, { variant: 'primary', onClick: () => onSave(dataPath), disabled: busy || dataPath.trim() === '' }, t('settings.save')),
      ),
    },
    h(
      Field,
      { label: t('settings.dataPath') },
      h(TextInput, { value: dataPath, onChange: setDataPath }),
    ),
    h(
      'div',
      { className: 'customer-drawer__row' },
      h(
        Button,
        {
          variant: 'outline',
          size: 'small',
          onClick: async () => {
            const folder = await onPickFolder()
            if (typeof folder === 'string' && folder !== '') setDataPath(`${folder.replace(/[\\/]+$/, '')}\\customers.json`)
          },
        },
        t('settings.chooseFolder'),
      ),
      h(Button, { variant: 'ghost', size: 'small', onClick: onOpenFolder }, t('settings.openFolder')),
    ),
    h('div', { className: 'customer-modal__hint' }, t('settings.backup')),
    h('div', { className: 'customer-modal__hint' }, t('settings.switchHint')),
    error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
  )
}

export const DeleteTabDialog = ({ t, tab, busy, error, onCancel, onConfirm }) => h(
  Modal,
  {
    title: t('rail.delete'),
    onClose: onCancel,
    footer: h(
      'div',
      { className: 'customer-drawer__row', style: { width: '100%' } },
      h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
      h('div', { className: 'customer-modal__spacer' }),
      h(Button, { variant: 'danger', onClick: onConfirm, disabled: busy }, t('common.delete')),
    ),
  },
  h('div', { className: 'customer-modal__hint' }, `${tab.name} · ${tab.count} ${t('library.count')}`),
  h('div', { className: 'customer-modal__hint' }, t('rail.deleteHint')),
  error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
)

export const TalkDialog = ({ t, kind, text, loading, error, onGenerate, onClose, onCopy }) => h(
  Modal,
  {
    title: `${t('talk.title')} · ${kind === 'followup' ? t('talk.followup') : t('talk.opener')}`,
    onClose,
    footer: h(
      'div',
      { className: 'customer-drawer__row', style: { width: '100%' } },
      h(Button, { variant: 'ghost', onClick: onGenerate, disabled: loading }, loading ? t('common.loading') : t('talk.generate')),
      h(Button, { variant: 'ghost', onClick: () => onCopy(text), disabled: text === '' }, t('talk.copy')),
      h('div', { className: 'customer-modal__spacer' }),
      h(Button, { variant: 'primary', onClick: onClose }, t('common.close')),
    ),
  },
  text === ''
    ? h('div', { className: 'customer-modal__hint' }, loading ? t('common.loading') : t('talk.empty'))
    : h('div', { className: 'customer-talk' }, text),
  error === '' ? null : h('div', { className: 'customer-modal__error' }, error),
)
