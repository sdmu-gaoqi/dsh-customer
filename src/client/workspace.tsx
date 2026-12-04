const { createElement: h, useCallback, useEffect, useMemo, useRef, useState } = require('react')
const { getJson, post, exportUrl } = require('./api.ts')
const { searchSession, useSearchSession } = require('./search-session.ts')
const { Button, Toast, copyText, endOfToday, Icon, readFileBase64 } = require('./ui.tsx')
const { SearchPanel } = require('./search-panel.tsx')
const { ResultsPanel } = require('./results.tsx')
const { CustomerTable } = require('./library.tsx')
const { GroupRail } = require('./rail.tsx')
const { CustomerDrawer } = require('./drawer.tsx')
const { CollectDialog, RenameDialog, DeleteTabDialog, ColumnsDialog, SettingsDialog, TalkDialog, AddCustomerDialog, ImportDialog, ContractDialog } = require('./dialogs.tsx')
const { contractDue } = require('./constants.ts')
const { styles } = require('./styles.ts')
const { zh } = require('./locale.ts')

const pickDefaultModel = catalog => {
  for (const provider of catalog.providers) {
    const first = provider.models[0]
    if (first !== undefined) return { provider: provider.id, model: first.id }
  }
  return null
}

export const CustomerWorkspace = props => {
  const t = typeof props.t === 'function' ? props.t : key => zh[key] ?? key
  const onBack = typeof props.onBack === 'function' ? props.onBack : () => {}

  const [snapshot, setSnapshot] = useState(null)
  const [catalog, setCatalog] = useState({ providers: [], last: null })
  const session = useSearchSession()
  const { query, filters, model, searching, phase, error: searchError, result, selected } = session
  const [activeTab, setActiveTab] = useState(null)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [showingToday, setShowingToday] = useState(false)
  const [showingRenew, setShowingRenew] = useState(false)
  const [drawerId, setDrawerId] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [talk, setTalk] = useState({ text: '', loading: false, error: '' })

  const toastTimer = useRef(null)

  const showToast = useCallback(message => {
    setToast(String(message))
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }, [])

  useEffect(() => () => {
    clearTimeout(toastTimer.current)
  }, [])

  const applySnapshot = useCallback(data => {
    setSnapshot(data)
    setActiveTab(current => (current !== null && data.tabs.some(tab => tab.id === current) ? current : (data.tabs[0]?.id ?? null)))
  }, [])

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const [data, models] = await Promise.all([getJson('state'), getJson('models')])
        if (!alive) return
        applySnapshot(data)
        setCatalog(models)
        if (searchSession.get().model === null) searchSession.setModel(models.last ?? pickDefaultModel(models))
      } catch (loadError) {
        if (alive) showToast(loadError.message)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [applySnapshot, showToast])

  useEffect(() => {
    const handle = event => {
      if (event.key !== 'Escape') return
      if (document.querySelector('.customer-model__menu, .customer-rail__menu') !== null) return
      if (dialog === null && drawerId === null) onBack()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [dialog, drawerId, onBack])

  const chooseModel = useCallback(next => {
    searchSession.setModel(next)
    void post('settings.set', { lastModel: next }).then(setSnapshot).catch(() => {})
  }, [])

  const runSearch = useCallback(() => {
    const current = searchSession.get()
    if (current.query.trim() === '') {
      showToast(t('search.emptyQuery'))
      return
    }
    void searchSession.start({
      body: { query: current.query, filters: current.filters, model: current.model },
      failureMessage: t('search.failed'),
    })
  }, [showToast, t])

  const stopSearch = () => {
    searchSession.stop()
  }

  const toggleSelected = name => {
    const next = new Set(searchSession.get().selected)
    if (next.has(name)) next.delete(name)
    else next.add(name)
    searchSession.setSelected(next)
  }

  const toggleAll = checked => {
    if (result === null) return
    searchSession.setSelected(checked ? new Set(result.customers.map(item => item.name)) : new Set())
  }

  const submitCollect = async (mode, tabName) => {
    if (result === null) return
    const list = mode === 'all' ? result.customers : result.customers.filter(item => selected.has(item.name))
    setBusy(true)
    setError('')
    try {
      const data = await post('collect', { tabName, keyword: query, searchId: result.searchId, customers: list })
      applySnapshot(data)
      setDialog(null)
      searchSession.clearResult()
      setShowingToday(false)
      if (typeof data.tabId === 'string') setActiveTab(data.tabId)
      showToast(`${t('collect.done')} ${data.added ?? 0}${data.skipped && data.skipped.length > 0 ? ` · ${t('collect.skipped')} ${data.skipped.length}` : ''}`)
    } catch (collectError) {
      setError(collectError.message)
    } finally {
      setBusy(false)
    }
  }

  const submitCreate = async payload => {
    setBusy(true)
    setError('')
    try {
      const data = await post('customer.create', { tabName: payload.tabName, customer: payload.customer })
      applySnapshot(data)
      setDialog(null)
      setShowingToday(false)
      if (typeof data.tabId === 'string') setActiveTab(data.tabId)
      showToast(t('add.done'))
    } catch (createError) {
      setError(createError.message)
    } finally {
      setBusy(false)
    }
  }

  const submitImport = async (files, tabName) => {
    setBusy(true)
    setError('')
    try {
      const data = await post('import.csv', { files, tabName })
      const added = Number(data.added) || 0
      const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0
      applySnapshot(data)
      setDialog(null)
      setShowingToday(false)
      if (typeof data.tabId === 'string' && data.tabId !== '') setActiveTab(data.tabId)
      showToast(added === 0 && skipped > 0
        ? `${t('import.skipped')} ${skipped}`
        : `${t('import.done')} ${added}${skipped > 0 ? ` · ${t('import.skipped')} ${skipped}` : ''}`)
    } catch (importError) {
      setError(importError.message)
    } finally {
      setBusy(false)
    }
  }

  const updateCustomer = async (id, patch) => {
    try {
      applySnapshot(await post('customer.update', { id, patch }))
    } catch (updateError) {
      showToast(updateError.message)
    }
  }

  const fillCustomer = async (id, text) => {
    applySnapshot(await post('customer.fill', { id, text }))
    showToast(t('fill.done'))
  }

  const addFollowup = async payload => {
    try {
      setSnapshot(await post('followup.add', { customerId: drawerId, ...payload }))
      showToast(t('followup.saved'))
    } catch (followupError) {
      showToast(followupError.message)
    }
  }

  const removeCustomer = async id => {
    try {
      applySnapshot(await post('customer.delete', { id }))
      setDrawerId(null)
    } catch (deleteError) {
      showToast(deleteError.message)
    }
  }

  const saveContract = async payload => {
    const { files = [], ...contract } = payload
    setBusy(true)
    setError('')
    let data
    try {
      data = await post('contract.save', { customerId: drawerId, contract })
    } catch (contractError) {
      setError(contractError.message)
      setBusy(false)
      return
    }
    applySnapshot(data)
    setDialog(null)
    try {
      for (const file of files) {
        const content = await readFileBase64(file)
        applySnapshot(await post('contract.file.add', { contractId: data.contractId, file: { name: file.name, content } }))
      }
      showToast(t('contract.saved'))
    } catch (uploadError) {
      showToast(uploadError.message)
    } finally {
      setBusy(false)
    }
  }

  const removeContract = async id => {
    try {
      applySnapshot(await post('contract.delete', { id }))
      showToast(t('contract.deleted'))
    } catch (contractError) {
      showToast(contractError.message)
    }
  }

  const uploadContractFiles = async (contractId, files) => {
    try {
      for (const file of files) {
        const content = await readFileBase64(file)
        applySnapshot(await post('contract.file.add', { contractId, file: { name: file.name, content } }))
      }
      showToast(t('contract.uploaded'))
    } catch (uploadError) {
      showToast(uploadError.message)
    }
  }

  const removeContractFile = async (contractId, fileId) => {
    try {
      applySnapshot(await post('contract.file.delete', { contractId, fileId }))
      showToast(t('contract.fileDeleted'))
    } catch (fileError) {
      showToast(fileError.message)
    }
  }

  const submitRename = async name => {
    setBusy(true)
    setError('')
    try {
      applySnapshot(await post('tab.rename', { id: dialog.tab.id, name }))
      setDialog(null)
    } catch (renameError) {
      setError(renameError.message)
    } finally {
      setBusy(false)
    }
  }

  const removeTab = async id => {
    setBusy(true)
    setError('')
    try {
      applySnapshot(await post('tab.delete', { id }))
      setDialog(null)
      setShowingToday(false)
      showToast(t('rail.deleted'))
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setBusy(false)
    }
  }

  const saveColumns = async columns => {
    try {
      applySnapshot(await post('settings.set', { columns }))
      setDialog(null)
    } catch (columnsError) {
      showToast(columnsError.message)
    }
  }

  const saveSettings = async dataPath => {
    setBusy(true)
    setError('')
    try {
      applySnapshot(await post('settings.set', { dataPath }))
      setDialog(null)
    } catch (settingsError) {
      setError(settingsError.message)
    } finally {
      setBusy(false)
    }
  }

  const pickFolder = async () => {
    try {
      const data = await post('pick-folder', {})
      if (typeof data.path === 'string' && data.path !== '') return data.path
      if (typeof data.message === 'string' && data.message !== '') showToast(data.message)
      return null
    } catch (pickError) {
      showToast(pickError.message)
      return null
    }
  }

  const openFolder = async () => {
    try {
      await post('open-folder', {})
    } catch (openError) {
      showToast(openError.message)
    }
  }

  const generateTalk = async kind => {
    setTalk({ text: '', loading: true, error: '' })
    try {
      const data = await post('talk', { customerId: drawerId, kind })
      setTalk({ text: String(data.text ?? ''), loading: false, error: '' })
    } catch (talkError) {
      setTalk({ text: '', loading: false, error: talkError.message })
    }
  }

  const contracts = useMemo(() => (snapshot === null ? [] : snapshot.contracts ?? []), [snapshot])

  const renewing = useMemo(
    () => new Set(contracts.filter(contractDue).map(item => item.customerId)),
    [contracts],
  )

  const customers = useMemo(() => {
    if (snapshot === null) return []
    const word = keyword.trim().toLowerCase()
    const due = showingToday ? endOfToday() : 0
    return snapshot.customers
      .filter(item => (showingRenew ? renewing.has(item.id) : item.tabId === activeTab))
      .filter(item => (status === '' ? true : item.status === status))
      .filter(item => (due === 0 ? true : item.nextFollowAt > 0 && item.nextFollowAt <= due))
      .filter(item => (word === '' ? true : [item.name, item.products, item.industry, item.region, item.tags.join(' ')].join(' ').toLowerCase().includes(word)))
      .sort((left, right) => (due > 0 ? left.nextFollowAt - right.nextFollowAt : right.createdAt - left.createdAt))
  }, [snapshot, activeTab, status, keyword, showingToday, showingRenew, renewing])

  const todayCount = useMemo(() => {
    if (snapshot === null) return 0
    const due = endOfToday()
    return snapshot.customers.filter(item => item.nextFollowAt > 0 && item.nextFollowAt <= due).length
  }, [snapshot])

  const activeTabName = snapshot === null || activeTab === null
    ? ''
    : snapshot.tabs.find(tab => tab.id === activeTab)?.name ?? ''

  const drawerCustomer = snapshot === null || drawerId === null
    ? null
    : snapshot.customers.find(item => item.id === drawerId) ?? null
  const drawerFollowups = snapshot === null || drawerCustomer === null
    ? []
    : snapshot.followups.filter(item => item.customerId === drawerCustomer.id)

  return h(
    'div',
    { className: 'customer-takeover' },
    h('style', null, styles),
    h(
      'header',
      { className: 'customer-takeover__top' },
      h(
        'div',
        { className: 'customer-takeover__brand' },
        h('span', { className: 'customer-takeover__title' }, t('panel.label')),
        snapshot === null
          ? null
          : h('span', { className: 'customer-takeover__count' }, `${snapshot.customers.length} ${t('library.count')}`),
      ),
      h('div', { className: 'customer-modal__spacer' }),
      snapshot !== null && snapshot.notice !== null
        ? h('span', { className: 'customer-takeover__badge customer-takeover__badge--warn' }, snapshot.notice)
        : null,
      h(
        'div',
        { className: 'customer-takeover__actions' },
        h(
          Button,
          {
            variant: 'ghost',
            size: 'small',
            className: 'customer-takeover__settings',
            onClick: () => setDialog({ kind: 'settings' }),
            title: t('settings.title'),
            ariaLabel: t('settings.title'),
          },
          h(Icon, { name: 'settings', className: 'customer-takeover__settings-icon' }),
        ),
        h(
          Button,
          {
            variant: 'ghost',
            size: 'small',
            className: 'customer-takeover__close',
            onClick: onBack,
            title: t('top.back'),
            ariaLabel: t('top.back'),
          },
          h(Icon, { name: 'close', className: 'customer-takeover__close-icon' }),
        ),
      ),
    ),
    h(
      'div',
      { className: 'customer-takeover__body' },
      h(GroupRail, {
        t,
        tabs: snapshot === null ? [] : snapshot.tabs,
        activeTab,
        onTab: id => {
          setActiveTab(id)
          setShowingToday(false)
          setShowingRenew(false)
        },
        todayCount,
        showingToday,
        onToday: () => {
          setShowingRenew(false)
          setShowingToday(value => !value)
        },
        renewCount: renewing.size,
        showingRenew,
        onRenew: () => {
          setShowingToday(false)
          setShowingRenew(value => !value)
        },
        dataPath: snapshot === null ? '' : snapshot.settings.dataPath,
        onRename: tab => setDialog({ kind: 'rename', tab }),
        onDelete: tab => {
          setError('')
          setDialog({ kind: 'delete-tab', tab })
        },
      }),
      h(
        'main',
        { className: 'customer-takeover__main' },
        h(SearchPanel, {
          t,
          query,
          onQuery: value => searchSession.setQuery(value),
          filters,
          onFilters: value => searchSession.setFilters(value),
          catalog,
          model,
          onModel: chooseModel,
          onSearch: runSearch,
          onStop: stopSearch,
          searching,
          phase,
          history: snapshot === null ? [] : snapshot.searches,
          onReuse: value => searchSession.setQuery(value),
        }),
        searchError === null
          ? null
          : h(
            'section',
            { className: 'customer-search-error' },
            h('div', { className: 'customer-search-error__head' }, `⚠ ${searchError.message}`),
            searchError.detail === '' ? null : h('div', { className: 'customer-search-error__detail' }, searchError.detail),
            searchError.hint === '' ? null : h('div', { className: 'customer-search-error__hint' }, searchError.hint),
            h(
              'div',
              { className: 'customer-search-error__actions' },
              h(Button, { variant: 'outline', size: 'small', onClick: runSearch }, t('common.retry')),
              h(Button, { variant: 'ghost', size: 'small', onClick: () => searchSession.clearError() }, t('common.close')),
            ),
          ),
        result === null
          ? null
          : h(ResultsPanel, {
            t,
            result,
            selected,
            onToggle: toggleSelected,
            onToggleAll: toggleAll,
            onCollect: () => {
              setError('')
              setDialog({ kind: 'collect' })
            },
            onClear: () => {
              searchSession.clearResult()
            },
          }),
        snapshot === null
          ? h('div', { className: 'customer-empty' }, t('common.loading'))
          : h(CustomerTable, {
            t,
            title: showingRenew ? t('rail.renew') : showingToday ? t('today.title') : activeTabName,
            customers,
            contracts,
            columns: snapshot.settings.columns,
            keyword,
            onKeyword: setKeyword,
            status,
            onStatus: setStatus,
            onOpen: setDrawerId,
            onColumns: () => setDialog({ kind: 'columns' }),
            onAdd: () => {
              setError('')
              setDialog({ kind: 'add' })
            },
            onImport: () => {
              setError('')
              setDialog({ kind: 'import' })
            },
            onExport: () => {
              if (activeTab === null) return
              const anchor = document.createElement('a')
              anchor.href = exportUrl(activeTab)
              anchor.click()
            },
            showingToday: showingToday || showingRenew,
            emptyTitle: showingRenew ? t('contract.noDue') : undefined,
            emptyHint: showingRenew ? t('contract.noDueHint') : undefined,
            onShowAll: () => {
              setShowingToday(false)
              setShowingRenew(false)
            },
          }),
      ),
    ),
    drawerCustomer === null
      ? null
      : h(CustomerDrawer, {
        t,
        customer: drawerCustomer,
        followups: drawerFollowups,
        contracts: contracts.filter(item => item.customerId === drawerCustomer.id),
        onClose: () => setDrawerId(null),
        onUpdate: patch => updateCustomer(drawerCustomer.id, patch),
        onAddFollowup: addFollowup,
        onDelete: removeCustomer,
        onFill: text => fillCustomer(drawerCustomer.id, text),
        onEditContract: contract => {
          setError('')
          setDialog({ kind: 'contract', contract })
        },
        onDeleteContract: removeContract,
        onUploadContractFiles: uploadContractFiles,
        onDeleteContractFile: removeContractFile,
        onTalk: kind => {
          setDialog({ kind: 'talk', talkKind: kind })
          void generateTalk(kind)
        },
        toast: showToast,
      }),
    dialog !== null && dialog.kind === 'collect' && result !== null
      ? h(CollectDialog, {
        t,
        result,
        selectedCount: selected.size,
        defaultTab: result.tabName,
        onCancel: () => setDialog(null),
        onSubmit: submitCollect,
        busy,
        error,
      })
      : null,
    dialog !== null && dialog.kind === 'rename'
      ? h(RenameDialog, {
        t,
        tab: dialog.tab,
        onCancel: () => setDialog(null),
        onSubmit: submitRename,
        busy,
        error,
      })
      : null,
    dialog !== null && dialog.kind === 'delete-tab'
      ? h(DeleteTabDialog, {
        t,
        tab: dialog.tab,
        busy,
        error,
        onCancel: () => setDialog(null),
        onConfirm: () => removeTab(dialog.tab.id),
      })
      : null,
    dialog !== null && dialog.kind === 'add'
      ? h(AddCustomerDialog, {
        t,
        defaultTab: activeTabName,
        onCancel: () => setDialog(null),
        onSubmit: submitCreate,
        busy,
        error,
      })
      : null,
    dialog !== null && dialog.kind === 'import'
      ? h(ImportDialog, {
        t,
        tabs: snapshot === null ? [] : snapshot.tabs,
        onCancel: () => setDialog(null),
        onSubmit: submitImport,
        busy,
        error,
      })
      : null,
    dialog !== null && dialog.kind === 'columns' && snapshot !== null
      ? h(ColumnsDialog, {
        t,
        columns: snapshot.settings.columns,
        onCancel: () => setDialog(null),
        onSave: saveColumns,
      })
      : null,
    dialog !== null && dialog.kind === 'settings' && snapshot !== null
      ? h(SettingsDialog, {
        t,
        settings: snapshot.settings,
        onCancel: () => setDialog(null),
        onSave: saveSettings,
        onPickFolder: pickFolder,
        onOpenFolder: openFolder,
        busy,
        error,
      })
      : null,
    dialog !== null && dialog.kind === 'contract'
      ? h(ContractDialog, {
        t,
        contract: dialog.contract,
        onCancel: () => setDialog(null),
        onSubmit: saveContract,
        busy,
        error,
      })
      : null,
    dialog !== null && dialog.kind === 'talk'
      ? h(TalkDialog, {
        t,
        kind: dialog.talkKind,
        text: talk.text,
        loading: talk.loading,
        error: talk.error,
        onGenerate: () => generateTalk(dialog.talkKind),
        onClose: () => setDialog(null),
        onCopy: async value => {
          const ok = await copyText(value)
          showToast(ok ? t('drawer.copied') : '复制失败')
        },
      })
      : null,
    h(Toast, { message: toast }),
  )
}
