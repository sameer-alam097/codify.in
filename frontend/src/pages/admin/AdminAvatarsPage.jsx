import { useEffect, useMemo, useState } from 'react'
import { getAdminAvatars, createAvatar, updateAvatar, deleteAvatar } from '../../services/avatarService.js'
import Avatar from '../../components/Avatar.jsx'
import { IconPlus, IconTrash, IconUsers, IconAlert, IconCheck, IconEye } from '../../components/Icons.jsx'
import { IconX } from '../../components/Icons.jsx'

const FILTERS = ['All', 'Visible', 'Hidden', 'Broken']
const HINT = 'Paste a direct link to an image (PNG, JPG, SVG or WebP).'
const ACCENTS = {
  sky: 'bg-sky-400/10 text-sky-400',
  lime: 'bg-blue-400/10 text-blue-400',
  yellow: 'bg-yellow-400/10 text-yellow-400',
  purple: 'bg-purple-400/10 text-purple-400',
}

const inputCls =
  'w-full px-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 placeholder-neutral-500 focus:outline-none focus:border-blue-400'

function ImageIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  )
}

function CopyIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  )
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch (error) {
    return url
  }
}

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>{label}</span>
        <span className={`w-[30px] h-[30px] rounded-[9px] flex items-center justify-center ${ACCENTS[accent]}`}>{icon}</span>
      </div>
      <p className="font-display text-3xl font-bold mt-2.5 leading-tight">{value}</p>
      <p className="text-xs text-neutral-500">{sub}</p>
    </div>
  )
}

function Switch({ on, label, onClick, small }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${small ? 'h-[23px] w-10' : 'h-[27px] w-12'} ${on ? 'bg-blue-400' : 'bg-neutral-700'}`}
    >
      <span
        className={`absolute left-[3px] top-[3px] rounded-full bg-white shadow transition-transform ${small ? 'h-[17px] w-[17px]' : 'h-[21px] w-[21px]'} ${
          on ? (small ? 'translate-x-[17px]' : 'translate-x-[21px]') : ''
        }`}
      />
    </button>
  )
}

export default function AdminAvatarsPage() {
  const [avatars, setAvatars] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [broken, setBroken] = useState({}) // id -> true when the link does not load
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')

  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ url: '', label: '', visible: true })
  const [check, setCheck] = useState({ status: 'idle', message: HINT, url: '' })
  const [addError, setAddError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        setAvatars(await getAdminAvatars())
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

  useEffect(() => {
    if (!addOpen && !deleteTarget) return undefined
    function onKey(event) {
      if (event.key === 'Escape') {
        setAddOpen(false)
        setDeleteTarget(null)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [addOpen, deleteTarget])

  // Live check of the pasted link: does it really load as an image?
  useEffect(() => {
    if (!addOpen) return undefined
    const url = form.url.trim()
    if (!url) {
      setCheck({ status: 'idle', message: HINT, url: '' })
      return undefined
    }
    if (!/^https:\/\//i.test(url)) {
      setCheck({ status: 'bad', message: 'Please use a secure https:// link.', url: '' })
      return undefined
    }

    setCheck({ status: 'checking', message: 'Loading the image…', url: '' })
    let finished = false
    let giveUp
    const timer = setTimeout(() => {
      const image = new Image()
      image.referrerPolicy = 'no-referrer'
      const fail = () => {
        if (finished) return
        finished = true
        setCheck({ status: 'bad', message: 'This link did not load as an image. Use a direct image link (it should end in .png, .jpg, .svg or .webp).', url: '' })
      }
      image.onload = () => {
        if (finished) return
        finished = true
        clearTimeout(giveUp)
        const { naturalWidth: w, naturalHeight: h } = image
        const notSquare = w && h && Math.abs(w - h) > w * 0.1
        setCheck({
          status: 'ok',
          message: notSquare ? `${w}×${h}. Not square, so it will be cropped into a circle.` : 'Image loaded. This is how it will look in a circle.',
          url,
        })
      }
      image.onerror = fail
      giveUp = setTimeout(fail, 8000)
      image.src = url
    }, 400)

    return () => {
      finished = true
      clearTimeout(timer)
      clearTimeout(giveUp)
    }
  }, [form.url, addOpen])

  const counts = useMemo(() => {
    const result = { All: avatars.length, Visible: 0, Hidden: 0, Broken: 0 }
    avatars.forEach((a) => {
      if (broken[a.id]) result.Broken += 1
      else if (a.visible) result.Visible += 1
      else result.Hidden += 1
    })
    return result
  }, [avatars, broken])

  const usersTotal = avatars.reduce((sum, a) => sum + (a.users || 0), 0)

  const visibleList = avatars.filter((a) => {
    const state = broken[a.id] ? 'Broken' : a.visible ? 'Visible' : 'Hidden'
    const q = query.trim().toLowerCase()
    return (filter === 'All' || state === filter) && (!q || `${a.label} ${a.url}`.toLowerCase().includes(q))
  })

  function openAdd() {
    setForm({ url: '', label: '', visible: true })
    setCheck({ status: 'idle', message: HINT, url: '' })
    setAddError('')
    setAddOpen(true)
  }

  async function handleAdd() {
    setIsSaving(true)
    setAddError('')
    try {
      const created = await createAvatar({ url: form.url.trim(), label: form.label.trim(), visible: form.visible })
      setAvatars((prev) => [created, ...prev])
      setFilter('All')
      setQuery('')
      setAddOpen(false)
      setToast(`${created.label} added to the library`)
    } catch (error) {
      setAddError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleToggle(avatar) {
    try {
      const updated = await updateAvatar(avatar.id, { visible: !avatar.visible })
      setAvatars((prev) => prev.map((a) => (a.id === avatar.id ? updated : a)))
      setToast(`${updated.label} is ${updated.visible ? 'visible to users' : 'hidden from users'}`)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  async function handleDelete() {
    const target = deleteTarget
    try {
      await deleteAvatar(target.id)
      setAvatars((prev) => prev.filter((a) => a.id !== target.id))
      setDeleteTarget(null)
      setToast(`${target.label} removed`)
    } catch (error) {
      setErrorMessage(error.message)
      setDeleteTarget(null)
    }
  }

  async function copyLink(avatar) {
    try {
      await navigator.clipboard.writeText(avatar.url)
      setToast('Link copied')
    } catch (error) {
      setToast('Could not copy the link')
    }
  }

  const previewTone =
    check.status === 'ok' ? 'text-blue-400' : check.status === 'bad' ? 'text-red-400' : check.status === 'checking' ? 'text-yellow-400' : 'text-neutral-400'
  const previewTitle = { ok: 'Looks good', bad: 'Can’t use this link', checking: 'Checking…', idle: 'Preview' }[check.status]

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">
          <span className="gradient-text">Avatar library</span>
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-neutral-500">
          Add image links (company logos, mascots, anything). Everything you mark visible shows up in every student’s “Choose your avatar” picker.
        </p>
      </div>

      {errorMessage && <p className="mb-4 text-sm text-red-400">{errorMessage}</p>}

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total avatars" value={isLoading ? '...' : avatars.length} sub="In the library" icon={<ImageIcon className="h-4 w-4" />} accent="sky" />
        <StatCard label="Visible to users" value={isLoading ? '...' : counts.Visible} sub="Shown in the picker" icon={<IconEye className="h-4 w-4" />} accent="lime" />
        <StatCard label="Hidden or broken" value={isLoading ? '...' : counts.Hidden + counts.Broken} sub={counts.Broken ? `${counts.Broken} link${counts.Broken > 1 ? 's are' : ' is'} not loading` : 'Hidden by you'} icon={<IconAlert className="h-4 w-4" />} accent="yellow" />
        <StatCard label="Students using one" value={isLoading ? '...' : usersTotal} sub="Picked from this library" icon={<IconUsers className="h-4 w-4" />} accent="purple" />
      </div>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
        <h3 className="mb-4 flex items-center justify-between gap-3 font-display text-base font-semibold">
          <span className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-sky-400" /> Library
          </span>
          <span className="flex items-center gap-3.5">
            <span className="text-xs font-normal text-neutral-500">{visibleList.length} avatar{visibleList.length === 1 ? '' : 's'}</span>
            <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 rounded-xl bg-blue-400 px-4 py-2 text-sm font-semibold text-black hover:bg-blue-300">
              <IconPlus className="h-4 w-4" /> Add avatar
            </button>
          </span>
        </h3>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search avatars…"
            aria-label="Search avatars"
            className="w-full max-w-xs rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:border-blue-400 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setFilter(name)}
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  filter === name ? 'border-blue-400 bg-blue-400 font-semibold text-black' : 'border-neutral-800 text-neutral-400 hover:border-blue-400/50 hover:text-white'
                }`}
              >
                {name} <span className="ml-1 opacity-70">{counts[name]}</span>
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <p className="text-sm text-neutral-400">Loading avatars…</p>
        ) : visibleList.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">
            {avatars.length === 0 ? 'No avatars yet. Press “Add avatar” to paste your first image link.' : 'No avatars match.'}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-3.5">
            {visibleList.map((avatar) => {
              const isBroken = Boolean(broken[avatar.id])
              const live = avatar.visible && !isBroken
              const badge = isBroken ? 'bg-red-400/10 text-red-400' : avatar.visible ? 'bg-blue-400/10 text-blue-400' : 'bg-neutral-700/50 text-neutral-400'
              return (
                <article key={avatar.id} className="flex flex-col items-center gap-1.5 rounded-2xl border border-neutral-800 bg-neutral-800/40 p-4 text-center transition-colors hover:border-neutral-700">
                  {isBroken ? (
                    <span className="grid size-[72px] place-items-center rounded-full border-2 border-dashed border-red-400 bg-red-400/10 text-red-400">
                      <IconAlert className="h-6 w-6" />
                    </span>
                  ) : (
                    <img
                      src={avatar.url}
                      alt={avatar.label}
                      referrerPolicy="no-referrer"
                      onError={() => setBroken((prev) => ({ ...prev, [avatar.id]: true }))}
                      className={`size-[72px] rounded-full bg-neutral-800 object-cover ${live ? '' : 'opacity-45'}`}
                    />
                  )}
                  <p className="mt-1.5 max-w-full truncate text-[13px] font-semibold" title={avatar.label}>{avatar.label}</p>
                  <p className="max-w-full truncate font-mono text-[10.5px] text-neutral-500" title={avatar.url}>{hostOf(avatar.url)}</p>
                  <div className="mb-1.5 flex flex-wrap justify-center gap-1.5">
                    <span className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${badge}`}>{isBroken ? 'BROKEN LINK' : avatar.visible ? 'VISIBLE' : 'HIDDEN'}</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-neutral-800 px-2 py-0.5 text-[11px] text-neutral-400">
                      <IconUsers className="h-3 w-3" /> {avatar.users ?? 0}
                    </span>
                  </div>
                  <div className="mt-auto flex w-full items-center justify-between border-t border-neutral-800 pt-2.5">
                    <Switch small on={avatar.visible} label={`Show ${avatar.label} to users`} onClick={() => handleToggle(avatar)} />
                    <span className="flex gap-2">
                      <button type="button" onClick={() => copyLink(avatar)} title="Copy link" aria-label="Copy link" className="grid h-[30px] w-[30px] place-items-center rounded-[9px] border border-neutral-800 text-neutral-400 hover:border-neutral-600 hover:text-white">
                        <CopyIcon className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(avatar)} title="Remove" aria-label={`Remove ${avatar.label}`} className="grid h-[30px] w-[30px] place-items-center rounded-[9px] border border-neutral-800 text-neutral-400 hover:border-red-400 hover:text-red-400">
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-blue-400 bg-neutral-800 px-4 py-2.5 text-sm">
          <IconCheck className="h-4 w-4 text-blue-400" /> {toast}
        </div>
      )}

      {/* Add avatar */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAddOpen(false)
          }}
        >
          <div role="dialog" aria-modal="true" aria-label="Add avatar" className="my-auto w-full max-w-3xl rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
                <IconPlus className="h-4 w-4 text-blue-400" /> Add avatar
              </h3>
              <button type="button" onClick={() => setAddOpen(false)} aria-label="Close" className="text-neutral-500 hover:text-white"><IconX className="w-4 h-4" /></button>
            </div>
            <p className="mb-4 mt-1.5 text-sm text-neutral-400">Paste a link to any image, like a company logo. Once added it appears in every student’s avatar picker.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <div className="flex items-center gap-4 self-start rounded-2xl border border-dashed border-neutral-700 bg-neutral-800 p-3.5">
              <div className="grid size-[84px] shrink-0 place-items-center overflow-hidden rounded-full border border-neutral-800 bg-neutral-900 text-neutral-500">
                {check.status === 'ok' ? (
                  <img src={check.url} alt="" referrerPolicy="no-referrer" className="size-[84px] object-cover" />
                ) : check.status === 'checking' ? (
                  <span className="size-6 animate-spin rounded-full border-[3px] border-neutral-700 border-t-yellow-400" />
                ) : check.status === 'bad' ? (
                  <IconAlert className="h-6 w-6 text-red-400" />
                ) : (
                  <ImageIcon className="h-6 w-6" />
                )}
              </div>
              <div className={`min-w-0 text-xs leading-relaxed ${previewTone}`}>
                <b className="mb-0.5 block text-[13px]">{previewTitle}</b>
                {check.message}
              </div>
            </div>

            <div>
            <label htmlFor="av-url" className="mb-1.5 mt-4 md:mt-0 block text-xs text-neutral-500">Image URL</label>
            <input id="av-url" type="url" inputMode="url" autoComplete="off" autoFocus value={form.url} onChange={(event) => setForm((f) => ({ ...f, url: event.target.value }))} placeholder="https://company.com/logo.png" className={inputCls} />

            <label htmlFor="av-label" className="mb-1.5 mt-4 block text-xs text-neutral-500">Name <span className="opacity-70">(optional)</span></label>
            <input id="av-label" maxLength={40} value={form.label} onChange={(event) => setForm((f) => ({ ...f, label: event.target.value }))} placeholder="e.g. Company logo" className={inputCls} />

            <div className="mt-4 flex items-center justify-between text-sm">
              <span>Visible to users</span>
              <Switch on={form.visible} label="Visible to users" onClick={() => setForm((f) => ({ ...f, visible: !f.visible }))} />
            </div>

            </div>
            </div>

            {addError && <p role="alert" className="mt-3 text-sm text-red-400">{addError}</p>}

            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm text-white">Cancel</button>
              <button type="button" onClick={handleAdd} disabled={check.status !== 'ok' || isSaving} className="inline-flex items-center gap-2 rounded-xl bg-blue-400 px-4 py-2 text-sm font-semibold text-black hover:bg-blue-300 disabled:cursor-not-allowed disabled:opacity-45">
                <IconPlus className="h-4 w-4" /> {isSaving ? 'Adding...' : 'Add avatar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove avatar */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeleteTarget(null)
          }}
        >
          <div role="dialog" aria-modal="true" className="my-auto w-full max-w-sm rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
              <IconTrash className="h-4 w-4 text-red-400" /> Remove {deleteTarget.label}?
            </h3>
            <p className="mt-2 text-sm text-neutral-400">
              {deleteTarget.users
                ? `${deleteTarget.users} student${deleteTarget.users > 1 ? 's are' : ' is'} using it. They will go back to their initial until they pick another avatar.`
                : 'No one is using this avatar, so nothing changes for students.'}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm text-white">Cancel</button>
              <button type="button" onClick={handleDelete} className="rounded-xl bg-red-400 px-4 py-2 text-sm font-semibold text-black hover:bg-red-300">Remove avatar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
