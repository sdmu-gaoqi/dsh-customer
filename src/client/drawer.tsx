const { createElement: h, useEffect, useState } = require('react')
const { Button, Icon, formatDate, formatDateTime, copyText, fileSize, toDateInput, fromDateInput } = require('./ui.tsx')
const { contractFileUrl } = require('./api.ts')
const {
  CHANNELS, RATINGS, STATUSES, QUICK_NOTES, statusKey, statusClass, channelKey,
  contractState, contractStateKey, contractDaysLeft,
} = require('./constants.ts')
const { FillDialog } = require('./dialogs.tsx')

const ContractCard = ({ t, contract, confirming, onEdit, onAskDelete, onCancelDelete, onDelete, onUploadFiles, onRemoveFile }) => {
  const [confirmingFile, setConfirmingFile] = useState('')
  const state = contractState(contract)
  const days = contractDaysLeft(contract)
  const start = formatDate(contract.startAt)
  const end = formatDate(contract.endAt)
  const attachments = contract.attachments ?? []

  return h(
    'div',
    { className: `customer-contract customer-contract--${state}` },
    h(
      'div',
      { className: 'customer-contract__head' },
      h('span', { className: 'customer-contract__name' }, contract.title),
      h('span', { className: `customer-contract__state customer-contract__state--${state}` }, t(contractStateKey(state))),
    ),
    h(
      'div',
      { className: 'customer-contract__meta' },
      contract.no === '' ? null : h('span', null, `${t('contract.no')} ${contract.no}`),
      h('span', null, `${t('contract.period')} ${start === '' ? t('common.never') : start} ~ ${end === '' ? t('contract.openEnd') : end}`),
      contract.amount === '' ? null : h('span', null, `${t('contract.amount')} ${contract.amount}`),
    ),
    contract.note === '' ? null : h('div', { className: 'customer-contract__note' }, contract.note),
    h(
      'div',
      { className: 'customer-contract__files' },
      attachments.length === 0
        ? h('div', { className: 'customer-contract__files-empty' }, t('contract.noFile'))
        : attachments.map(file => h(
          'div',
          { key: file.id, className: 'customer-contract__file' },
          h('a', {
            className: 'customer-contract__file-name',
            href: contractFileUrl(contract.id, file.id),
            target: '_blank',
            rel: 'noreferrer',
            title: file.name,
          }, file.name),
          h('span', { className: 'customer-contract__file-size' }, fileSize(file.size)),
          confirmingFile === file.id
            ? h(
              'span',
              { className: 'customer-contract__confirm' },
              h('span', { className: 'customer-muted' }, t('contract.fileDeleteConfirm')),
              h(Button, {
                variant: 'danger',
                size: 'small',
                onClick: () => {
                  setConfirmingFile('')
                  onRemoveFile(file.id)
                },
              }, t('common.confirm')),
              h(Button, { variant: 'ghost', size: 'small', onClick: () => setConfirmingFile('') }, t('common.cancel')),
            )
            : h('button', {
              type: 'button',
              className: 'customer-contract__action customer-contract__action--danger',
              title: t('contract.fileDelete'),
              'aria-label': t('contract.fileDelete'),
              onClick: () => setConfirmingFile(file.id),
            }, '✕'),
        )),
      h(
        'label',
        { className: 'customer-contract__attach' },
        h(Icon, { name: 'upload', className: 'customer-contract__attach-icon' }),
        h('span', null, t('contract.upload')),
        h('input', {
          type: 'file',
          multiple: true,
          className: 'customer-contract__attach-input',
          onChange: event => {
            const picked = [...event.target.files]
            event.target.value = ''
            if (picked.length > 0) onUploadFiles(picked)
          },
        }),
      ),
    ),
    h(
      'div',
      { className: 'customer-contract__actions' },
      state === 'expiring' ? h('span', { className: 'customer-contract__left' }, `${days} ${t('contract.dayAfter')}`) : null,
      h('div', { className: 'customer-modal__spacer' }),
      confirming
        ? h(
          'span',
          { className: 'customer-contract__confirm' },
          h('span', { className: 'customer-muted' }, t('contract.deleteConfirm')),
          h(Button, { variant: 'danger', size: 'small', onClick: onDelete }, t('common.confirm')),
          h(Button, { variant: 'ghost', size: 'small', onClick: onCancelDelete }, t('common.cancel')),
        )
        : h(
          'span',
          { className: 'customer-contract__confirm' },
          h('button', { type: 'button', className: 'customer-contract__action', onClick: onEdit }, t('contract.edit')),
          h('button', { type: 'button', className: 'customer-contract__action customer-contract__action--danger', onClick: onAskDelete }, t('contract.delete')),
        ),
    ),
  )
}

export const CustomerDrawer = ({
  t, customer, followups, contracts, onClose, onUpdate, onAddFollowup, onDelete, onTalk, onFill,
  onEditContract, onDeleteContract, onUploadContractFiles, onDeleteContractFile, toast,
}) => {
  const [channel, setChannel] = useState(CHANNELS[0])
  const [content, setContent] = useState('')
  const [phone, setPhone] = useState(customer.phone)
  const [nextFollow, setNextFollow] = useState(toDateInput(customer.nextFollowAt))
  const [tagInput, setTagInput] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [confirmContract, setConfirmContract] = useState('')
  const [fill, setFill] = useState({ open: false, busy: false, error: '' })

  useEffect(() => {
    setPhone(customer.phone)
  }, [customer.phone])

  const submitFill = async text => {
    setFill(current => ({ ...current, busy: true, error: '' }))
    try {
      await onFill(text)
      setFill({ open: false, busy: false, error: '' })
    } catch (fillError) {
      setFill(current => ({ ...current, busy: false, error: fillError.message }))
    }
  }

  const copy = async (value, message) => {
    const ok = await copyText(value)
    toast(ok ? message : '复制失败')
  }

  const addTag = () => {
    const value = tagInput.trim()
    if (value === '' || customer.tags.includes(value)) return
    onUpdate({ tags: [...customer.tags, value] })
    setTagInput('')
  }

  const ordered = followups.slice().sort((left, right) => right.at - left.at)
  const orderedContracts = contracts
    .slice()
    .sort((left, right) => (left.endAt || Number.MAX_SAFE_INTEGER) - (right.endAt || Number.MAX_SAFE_INTEGER))

  return h(
    'div',
    null,
    h('div', { className: 'customer-mask', onClick: onClose }),
    h(
      'aside',
      { className: 'customer-drawer' },
      h(
        'div',
        { className: 'customer-drawer__head' },
        h(
          'div',
          { className: 'customer-drawer__headline' },
          h('div', { className: 'customer-drawer__title' }, customer.name),
          h(
            'div',
            { className: 'customer-drawer__meta' },
            h('span', { className: `customer-status customer-status--${statusClass(customer.status)}` }, t(statusKey(customer.status))),
            customer.region === '' ? null : h('span', { className: 'customer-drawer__meta-item' }, customer.region),
            customer.industry === '' ? null : h('span', { className: 'customer-drawer__meta-item' }, customer.industry),
          ),
        ),
        h(Button, { variant: 'ghost', size: 'small', className: 'customer-drawer__close', onClick: onClose, title: t('drawer.close') }, '✕'),
      ),
      h(
        'div',
        { className: 'customer-drawer__body' },
        h(
          'div',
          { className: 'customer-drawer__section' },
          h(
            'div',
            { className: 'customer-drawer__row' },
            h(
              'select',
              {
                className: 'customer-select customer-drawer__status-select',
                value: customer.status,
                onChange: event => onUpdate({ status: event.target.value }),
              },
              STATUSES.map(item => h('option', { key: item, value: item }, t(statusKey(item)))),
            ),
            h(
              'select',
              {
                className: 'customer-select customer-drawer__rating-select',
                value: customer.rating,
                onChange: event => onUpdate({ rating: event.target.value }),
              },
              RATINGS.map(item => h('option', { key: item, value: item }, item)),
            ),
            h('div', { className: 'customer-modal__spacer' }),
            h(Button, { variant: 'outline', size: 'small', onClick: () => setFill({ open: true, busy: false, error: '' }) }, t('fill.open')),
            h(Button, { variant: 'outline', size: 'small', onClick: () => onTalk('opener') }, t('talk.opener')),
            h(Button, { variant: 'ghost', size: 'small', onClick: () => onTalk('followup') }, t('talk.followup')),
          ),
        ),
        h(
          'div',
          { className: 'customer-drawer__section' },
          h('div', { className: 'customer-drawer__section-title' }, t('drawer.basic')),
          h(
            'div',
            { className: 'customer-drawer__grid' },
            customer.region === '' ? null : h('div', { className: 'customer-drawer__label' }, t('table.region')),
            customer.region === '' ? null : h('div', { className: 'customer-drawer__value' }, customer.region),
            customer.address === undefined || customer.address === '' ? null : h('div', { className: 'customer-drawer__label' }, t('drawer.address')),
            customer.address === undefined || customer.address === '' ? null : h('div', { className: 'customer-drawer__value' }, customer.address),
            customer.industry === '' ? null : h('div', { className: 'customer-drawer__label' }, t('table.industry')),
            customer.industry === '' ? null : h('div', { className: 'customer-drawer__value' }, customer.industry),
            customer.scale === '' ? null : h('div', { className: 'customer-drawer__label' }, t('table.scale')),
            customer.scale === '' ? null : h('div', { className: 'customer-drawer__value' }, customer.scale),
            customer.products === '' ? null : h('div', { className: 'customer-drawer__label' }, t('table.products')),
            customer.products === '' ? null : h('div', { className: 'customer-drawer__value' }, customer.products),
            h('div', { className: 'customer-drawer__label' }, t('table.rating')),
            h('div', { className: 'customer-drawer__value' }, h('span', { className: `customer-rating customer-rating--${customer.rating.toLowerCase()}` }, customer.rating)),
            customer.website === '' ? null : h('div', { className: 'customer-drawer__label' }, t('drawer.website')),
            customer.website === ''
              ? null
              : h(
                'div',
                { className: 'customer-drawer__row' },
                h('a', { className: 'customer-drawer__value customer-drawer__value--link', href: customer.website, target: '_blank', rel: 'noreferrer' }, customer.website),
                h('button', { type: 'button', className: 'customer-drawer__copylink', onClick: () => copy(customer.website, t('drawer.copied')) }, t('drawer.copy')),
              ),
            h('div', { className: 'customer-drawer__label' }, t('drawer.phone')),
            h(
              'div',
              { className: 'customer-drawer__row' },
              h(
                'input',
                {
                  className: 'customer-input customer-drawer__phone-input',
                  value: phone,
                  placeholder: t('drawer.empty'),
                  onChange: event => setPhone(event.target.value),
                  onBlur: () => {
                    if (phone !== customer.phone) onUpdate({ phone })
                  },
                  onKeyDown: event => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      event.target.blur()
                    }
                  },
                },
              ),
              phone === ''
                ? null
                : h(Button, { variant: 'ghost', size: 'small', onClick: () => copy(phone, t('drawer.copied')) }, t('drawer.copy')),
              phone === ''
                ? null
                : h('span', { className: 'customer-muted' }, t('results.unverified')),
            ),
            customer.sourceUrl === '' ? null : h('div', { className: 'customer-drawer__label' }, t('results.source')),
            customer.sourceUrl === ''
              ? null
              : h('a', { className: 'customer-drawer__value customer-drawer__value--link', href: customer.sourceUrl, target: '_blank', rel: 'noreferrer' }, customer.sourceTitle === '' ? customer.sourceUrl : customer.sourceTitle),
            customer.reason === '' ? null : h('div', { className: 'customer-drawer__label' }, t('results.reason')),
            customer.reason === '' ? null : h('div', { className: 'customer-drawer__value' }, customer.reason),
          ),
        ),
        h(
          'div',
          { className: 'customer-drawer__section' },
          h(
            'div',
            { className: 'customer-drawer__row' },
            h('span', { className: 'customer-drawer__section-title' }, t('drawer.tags')),
            h('div', { className: 'customer-modal__spacer' }),
            h(
              Button,
              {
                variant: 'ghost',
                size: 'small',
                onClick: () => copy(customer.name, t('drawer.copied')),
              },
              `${t('drawer.copy')} ${t('table.name')}`,
            ),
          ),
          h(
            'div',
            { className: 'customer-drawer__row' },
            customer.tags.map(tag => h(
              'span',
              {
                key: tag,
                className: 'customer-tag customer-tag--removable',
                title: t('drawer.delete'),
                onClick: () => onUpdate({ tags: customer.tags.filter(item => item !== tag) }),
              },
              `${tag} ✕`,
            )),
            h('input', {
              className: 'customer-input customer-drawer__tag-input',
              value: tagInput,
              placeholder: t('drawer.tagHint'),
              onChange: event => setTagInput(event.target.value),
              onKeyDown: event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addTag()
                }
              },
            }),
          ),
        ),
        h(
          'div',
          { className: 'customer-drawer__section' },
          h(
            'div',
            { className: 'customer-drawer__row' },
            h('span', { className: 'customer-drawer__section-title' }, `${t('contract.title')} ${contracts.length}`),
            h('div', { className: 'customer-modal__spacer' }),
            h(
              Button,
              { variant: 'outline', size: 'small', className: 'customer-contract__add', onClick: () => onEditContract(null) },
              t('contract.add'),
            ),
          ),
          contracts.length === 0
            ? h(
              'div',
              { className: 'customer-contract__empty' },
              h('div', { className: 'customer-contract__empty-title' }, t('contract.empty')),
              h('div', { className: 'customer-muted' }, t('contract.emptyHint')),
            )
            : h(
              'div',
              { className: 'customer-contracts' },
              orderedContracts.map(item => h(ContractCard, {
                key: item.id,
                t,
                contract: item,
                confirming: confirmContract === item.id,
                onEdit: () => onEditContract(item),
                onAskDelete: () => setConfirmContract(item.id),
                onCancelDelete: () => setConfirmContract(''),
                onDelete: () => {
                  setConfirmContract('')
                  onDeleteContract(item.id)
                },
                onUploadFiles: files => onUploadContractFiles(item.id, files),
                onRemoveFile: fileId => onDeleteContractFile(item.id, fileId),
              })),
            ),
        ),
        h(
          'div',
          { className: 'customer-drawer__section' },
          h('div', { className: 'customer-drawer__section-title' }, t('drawer.addFollowup')),
          h(
            'div',
            { className: 'customer-form' },
            h(
              'div',
              { className: 'customer-form__row' },
              h(
                'select',
                {
                  className: 'customer-select',
                  value: channel,
                  onChange: event => setChannel(event.target.value),
                },
                CHANNELS.map(item => h('option', { key: item, value: item }, t(channelKey(item)))),
              ),
              h('input', {
                className: 'customer-input customer-drawer__date-input',
                type: 'date',
                value: nextFollow,
                title: t('drawer.nextFollow'),
                onChange: event => setNextFollow(event.target.value),
              }),
            ),
            h('div', { className: 'customer-quick' },
              CHANNELS.map(item => h(
                'button',
                {
                  key: item,
                  type: 'button',
                  className: 'customer-quick__item',
                  onClick: () => {
                    setChannel(item)
                    setContent(QUICK_NOTES[item] ?? '')
                  },
                },
                t(channelKey(item)),
              )),
            ),
            h('textarea', {
              className: 'customer-textarea',
              value: content,
              rows: 3,
              placeholder: t('drawer.contentHint'),
              onChange: event => setContent(event.target.value),
            }),
            h('div', { className: 'customer-drawer__row' },
              h('div', { className: 'customer-modal__spacer' }),
              h(
                Button,
                {
                  variant: 'primary',
                  size: 'small',
                  disabled: content.trim() === '',
                  onClick: () => {
                    onAddFollowup({ channel, content, nextFollowAt: fromDateInput(nextFollow) })
                    setContent('')
                  },
                },
                t('drawer.saveFollowup'),
              ),
            ),
          ),
        ),
        h(
          'div',
          { className: 'customer-drawer__section' },
          h('div', { className: 'customer-drawer__section-title' }, `${t('drawer.followups')} ${ordered.length}`),
          ordered.length === 0
            ? h('div', { className: 'customer-muted' }, t('drawer.noFollowup'))
            : h(
              'div',
              { className: 'customer-timeline' },
              ordered.map(item => h(
                'div',
                { key: item.id, className: 'customer-timeline__item' },
                h(
                  'div',
                  { className: 'customer-timeline__meta' },
                  h('span', null, formatDateTime(item.at)),
                  h('span', null, t(channelKey(item.channel))),
                  item.nextFollowAt > 0 ? h('span', null, `${t('drawer.nextFollow')} ${formatDate(item.nextFollowAt)}`) : null,
                ),
                h('div', { className: 'customer-timeline__content' }, item.content),
              )),
            ),
        ),
        h(
          'div',
          { className: 'customer-drawer__row' },
          confirming
            ? h(
              'div',
              { className: 'customer-drawer__confirm' },
              h('span', { className: 'customer-muted' }, t('drawer.deleteConfirm')),
              h(Button, { variant: 'danger', size: 'small', onClick: () => onDelete(customer.id) }, t('common.confirm')),
              h(Button, { variant: 'ghost', size: 'small', onClick: () => setConfirming(false) }, t('common.cancel')),
            )
            : h(Button, { variant: 'danger', size: 'small', onClick: () => setConfirming(true) }, t('drawer.delete')),
        ),
      ),
    ),
    fill.open
      ? h(FillDialog, {
        t,
        busy: fill.busy,
        error: fill.error,
        onCancel: () => setFill({ open: false, busy: false, error: '' }),
        onSubmit: submitFill,
      })
      : null,
  )
}
