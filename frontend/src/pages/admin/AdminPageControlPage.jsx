import { useEffect, useMemo, useState } from 'react'
import { getPageSettings, updatePageSetting, enableAllPages } from '../../services/pageControlService.js'
import Select from '../../components/Select.jsx'
import PageMaintenance from '../../components/PageMaintenance.jsx'
import {
  PAGES, PAGE_GROUPS, ACCENTS, ETA_OPTIONS, DEFAULT_MESSAGE,
} from '../../utils/pageRegistry.js'
import {
  IconGrid, IconCheck, IconSettings, IconClock, IconAlert, IconLock, IconEye, IconPencil,
  IconFolder, IconTrophy,
} from '../../components/Icons.jsx'
import { IconX } from '../../components/Icons.jsx'

const GROUP_ICONS = { practice: IconFolder, competitions: IconTrophy, core: IconLock }
const FILTERS = ['All', 'Live', 'Maintenance']

const selectCls =
  'w-full px-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 focus:outline-none focus:border-blue-400'

function timeAgo(value) {
  if (!value) return ''
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`
}

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>{label}</span>
        <span className={`w-[30px] h-[30px] rounded-[9px] flex items-center justify-center ${ACCENTS[accent]}`}>{icon}</span>
      </div>
      <p className="font-display text-3xl font-bold mt-2.5 leading-tight">{value}</p>
      <p className="text-xs text-neutral-500 truncate">{sub}</p>
    </div>
  )
}

function Switch({ on, disabled, label, onClick }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      title={disabled ? 'Core pages cannot be turned off' : undefined}
      className={`relative h-[27px] w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 ${on ? 'bg-blue-400' : 'bg-neutral-700'}`}
    >
      <span className={`absolute left-[3px] top-[3px] h-[21px] w-[21px] rounded-full bg-white shadow transition-transform ${on ? 'translate-x-[21px]' : ''}`} />
    </button>
  )
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="grid h-[34px] w-[34px] place-items-center rounded-[10px] border border-neutral-800 text-neutral-400 hover:border-neutral-600 hover:text-white"
    >
      {children}
    </button>
  )
}

function PageRow({ page, onToggle, onEdit, onPreview }) {
  const Icon = page.icon
  const badge = page.locked
    ? 'bg-neutral-800 text-neutral-400'
    : page.enabled
      ? 'bg-blue-400/10 text-blue-400'
      : 'bg-yellow-400/10 text-yellow-400'
  const badgeText = page.locked ? 'ALWAYS ON' : page.enabled ? 'LIVE' : 'MAINTENANCE'

  return (
    <div className="flex flex-wrap items-center gap-4 px-5 py-4">
      <span className={`grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl [&>svg]:h-[19px] [&>svg]:w-[19px] ${ACCENTS[page.accent]}`}>
        <Icon />
      </span>

      <div className="min-w-0 flex-1 basis-60">
        <div className="flex flex-wrap items-center gap-2.5 font-semibold">
          {page.name}
          <code className="rounded-md bg-neutral-800 px-2 py-0.5 font-mono text-[11px] font-normal text-neutral-500">{page.path}</code>
        </div>
        <p className="text-xs text-neutral-500">
          {page.desc}
          {!page.enabled && page.updatedAt ? ` · turned off ${timeAgo(page.updatedAt)}` : ''}
        </p>
        {!page.enabled && (
          <p className="mt-2 rounded-lg border border-yellow-400/25 bg-yellow-400/10 px-2.5 py-2 text-xs text-neutral-400">
            <b className="font-semibold text-yellow-400">Users see:</b> {page.message}
            {page.eta ? <span className="text-yellow-400"> · {page.eta}</span> : null}
          </p>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2.5">
        <span className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${badge}`}>{badgeText}</span>
        {!page.locked && !page.enabled && (
          <IconButton label={`Edit message for ${page.name}`} onClick={() => onEdit(page)}><IconPencil className="h-4 w-4" /></IconButton>
        )}
        {!page.locked && (
          <IconButton label={`Preview ${page.name} maintenance screen`} onClick={() => onPreview(page)}><IconEye className="h-4 w-4" /></IconButton>
        )}
        <Switch on={page.enabled} disabled={page.locked} label={`${page.name} page`} onClick={() => onToggle(page)} />
      </div>
    </div>
  )
}

export default function AdminPageControlPage() {
  const [map, setMap] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null) // { key, name, mode: 'off' | 'edit', message, eta }
  const [dialogError, setDialogError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [previewKey, setPreviewKey] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const list = await getPageSettings()
        const next = {}
        list.forEach((setting) => { next[setting.key] = setting })
        setMap(next)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  // Close dialogs with Escape (unless a dropdown is open)
  useEffect(() => {
    if (!dialog && !previewKey) return undefined
    function onKey(event) {
      if (event.key !== 'Escape' || document.querySelector('[role="listbox"]')) return
      setDialog(null)
      setPreviewKey(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [dialog, previewKey])

  const pages = useMemo(
    () => PAGES.map((page) => {
      const saved = map[page.key]
      return {
        ...page,
        enabled: saved ? saved.enabled : true,
        message: saved?.message || DEFAULT_MESSAGE,
        eta: saved?.eta || '',
        updatedAt: saved?.updatedAt || null,
      }
    }),
    [map]
  )

  const switchable = pages.filter((page) => !page.locked)
  const offPages = pages.filter((page) => !page.enabled)
  const lastChange = Object.values(map)
    .filter((setting) => setting.updatedAt)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0]

  const visibleGroups = PAGE_GROUPS.map((group) => ({
    ...group,
    pages: pages.filter((page) => {
      const q = query.trim().toLowerCase()
      if (page.group !== group.key) return false
      if (q && !`${page.name} ${page.path}`.toLowerCase().includes(q)) return false
      if (filter === 'Live') return page.enabled
      if (filter === 'Maintenance') return !page.enabled
      return true
    }),
  })).filter((group) => group.pages.length > 0)

  async function save(key, payload, successText) {
    setIsSaving(true)
    setDialogError('')
    try {
      const updated = await updatePageSetting(key, payload)
      setMap((prev) => ({ ...prev, [key]: updated }))
      setDialog(null)
      setToast(successText)
    } catch (error) {
      if (dialog) setDialogError(error.message)
      else setErrorMessage(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  function handleToggle(page) {
    setErrorMessage('')
    if (page.enabled) {
      setDialogError('')
      setDialog({ key: page.key, name: page.name, mode: 'off', message: page.message, eta: page.eta || 'About 1 hour' })
    } else {
      save(page.key, { enabled: true }, `${page.name} is live again`)
    }
  }

  function handleEdit(page) {
    setDialogError('')
    setDialog({ key: page.key, name: page.name, mode: 'edit', message: page.message, eta: page.eta || 'About 1 hour' })
  }

  function confirmDialog() {
    save(
      dialog.key,
      { enabled: false, message: dialog.message.trim() || DEFAULT_MESSAGE, eta: dialog.eta },
      dialog.mode === 'off' ? `${dialog.name} is now under maintenance` : 'Message updated'
    )
  }

  async function handleEnableAll() {
    try {
      const list = await enableAllPages()
      const next = {}
      list.forEach((setting) => { next[setting.key] = setting })
      setMap(next)
      setToast('All pages are live')
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  const preview = previewKey ? pages.find((page) => page.key === previewKey) : null

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">
            <span className="gradient-text">Page control</span>
          </h2>
          <p className="mt-1 max-w-xl text-sm text-neutral-500">
            Switch user pages on or off. When a page is off, users see an “under maintenance” screen instead of the page.
          </p>
        </div>
        {offPages.length > 0 && (
          <button
            type="button"
            onClick={handleEnableAll}
            className="rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:border-blue-400/50"
          >
            Turn all pages on
          </button>
        )}
      </div>

      {errorMessage && <p className="mb-4 text-sm text-red-400">{errorMessage}</p>}

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total pages" value={isLoading ? '...' : pages.length} sub={`${switchable.length} can be switched`} icon={<IconGrid className="h-4 w-4" />} accent="sky" />
        <StatCard label="Live" value={isLoading ? '...' : pages.length - offPages.length} sub="Visible to users" icon={<IconCheck className="h-4 w-4" />} accent="lime" />
        <StatCard label="Under maintenance" value={isLoading ? '...' : offPages.length} sub={offPages.length ? offPages.map((p) => p.name).join(', ') : 'Nothing is switched off'} icon={<IconSettings className="h-4 w-4" />} accent="yellow" />
        <StatCard label="Last change" value={isLoading ? '...' : lastChange ? timeAgo(lastChange.updatedAt) : '—'} sub={lastChange ? PAGES.find((p) => p.key === lastChange.key)?.name : 'No changes yet'} icon={<IconClock className="h-4 w-4" />} accent="purple" />
      </div>

      <div className={`mb-4 flex items-start gap-3 rounded-xl border p-4 text-sm text-neutral-400 ${offPages.length ? 'border-yellow-400/40 bg-yellow-400/5' : 'border-neutral-800 bg-neutral-900'}`}>
        {offPages.length ? <IconAlert className="mt-0.5 h-[18px] w-[18px] shrink-0 text-yellow-400" /> : <IconCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-blue-400" />}
        <p>
          {offPages.length ? (
            <><b className="text-white">{offPages.length} page{offPages.length > 1 ? 's are' : ' is'} currently off.</b> Users who open {offPages.length > 1 ? 'them' : 'it'} see the maintenance screen with your message. Changes reach users within about 30 seconds.</>
          ) : (
            <><b className="text-white">All pages are live.</b> Turn a page off before a big update and users will see a friendly maintenance screen.</>
          )}
        </p>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search pages…"
          aria-label="Search pages"
          className="w-full max-w-xs rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:border-blue-400 focus:outline-none"
        />
        <div className="flex gap-2">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setFilter(name)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                filter === name ? 'border-blue-400 bg-blue-400 font-semibold text-black' : 'border-neutral-800 text-neutral-400 hover:border-blue-400/50 hover:text-white'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="mt-6 text-sm text-neutral-400">Loading pages…</p>
      ) : visibleGroups.length === 0 ? (
        <p className="py-10 text-center text-sm text-neutral-500">No pages match.</p>
      ) : (
        visibleGroups.map((group) => {
          const GroupIcon = GROUP_ICONS[group.key]
          return (
            <div key={group.key}>
              <p className="mb-2.5 mt-6 flex items-center gap-2 px-0.5 text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
                <GroupIcon className="h-3.5 w-3.5" /> {group.label}
              </p>
              <section className="divide-y divide-neutral-800 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
                {group.pages.map((page) => (
                  <PageRow
                    key={page.key}
                    page={page}
                    onToggle={handleToggle}
                    onEdit={handleEdit}
                    onPreview={(p) => setPreviewKey(p.key)}
                  />
                ))}
              </section>
            </div>
          )
        })
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-blue-400 bg-neutral-800 px-4 py-2.5 text-sm">
          <IconCheck className="h-4 w-4 text-blue-400" /> {toast}
        </div>
      )}

      {/* Turn off / edit message */}
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-8"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}
        >
          <div role="dialog" aria-modal="true" className="my-auto w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <h3 className="font-display text-lg font-semibold">
              {dialog.mode === 'off' ? `Turn off ${dialog.name}?` : `Edit message for ${dialog.name}`}
            </h3>
            <p className="mt-2 text-sm text-neutral-400">
              {dialog.mode === 'off'
                ? 'Users who open this page will see an “under maintenance” screen instead. Everything else keeps working.'
                : 'Update what users see on the maintenance screen.'}
            </p>

            <label htmlFor="pc-message" className="mb-1.5 mt-4 block text-xs text-neutral-500">Message shown to users</label>
            <textarea
              id="pc-message"
              rows={3}
              maxLength={160}
              value={dialog.message}
              onChange={(event) => setDialog((d) => ({ ...d, message: event.target.value }))}
              className="w-full resize-none rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
            />

            <label className="mb-1.5 mt-4 block text-xs text-neutral-500">Expected back</label>
            <Select value={dialog.eta} onChange={(event) => setDialog((d) => ({ ...d, eta: event.target.value }))} className={selectCls}>
              {ETA_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
            </Select>

            {dialogError && <p role="alert" className="mt-3 text-sm text-red-400">{dialogError}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDialog(null)} className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm text-white">Cancel</button>
              <button
                type="button"
                onClick={confirmDialog}
                disabled={isSaving}
                className={`rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60 ${dialog.mode === 'off' ? 'bg-red-400 text-black hover:bg-red-300' : 'bg-blue-400 text-black hover:bg-blue-300'}`}
              >
                {isSaving ? 'Saving...' : dialog.mode === 'off' ? 'Turn off page' : 'Save message'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* What users would see */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-8"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewKey(null) }}
        >
          <div className="my-auto w-full max-w-3xl rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
            <div className="mb-2 flex items-center justify-between px-2 text-xs text-neutral-500">
              <span>What users see when {preview.name} is off</span>
              <button type="button" onClick={() => setPreviewKey(null)} aria-label="Close preview" className="text-neutral-500 hover:text-white"><IconX className="w-4 h-4" /></button>
            </div>
            <PageMaintenance pageKey={preview.key} setting={{ message: preview.message, eta: preview.eta || 'About 1 hour' }} preview />
          </div>
        </div>
      )}
    </div>
  )
}
