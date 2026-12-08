import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllUsers, updateUser, deleteUser } from '../../services/adminService.js'
import Select from '../../components/Select.jsx'
import { IconUsers, IconCalendar, IconClock, IconMail, IconPencil, IconTrash } from '../../components/Icons.jsx'

const DAY = 864e5
const TONES = {
  lime: 'bg-blue-400/15 text-blue-400',
  blue: 'bg-sky-400/15 text-sky-400',
  yellow: 'bg-yellow-400/15 text-yellow-400',
  purple: 'bg-purple-400/15 text-purple-400',
}
const AVATAR_TONES = [
  'bg-blue-400/15 text-blue-400 border-blue-400/30',
  'bg-sky-400/15 text-sky-400 border-sky-400/30',
  'bg-yellow-400/15 text-yellow-400 border-yellow-400/30',
  'bg-purple-400/15 text-purple-400 border-purple-400/30',
  'bg-pink-400/15 text-pink-400 border-pink-400/30',
  'bg-red-400/15 text-red-400 border-red-400/30',
]
const FILTERS = [['all', 'All'], ['week', 'This week'], ['month', 'This month']]

function Stat({ icon, value, label, tone = 'lime' }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-4 transition hover:border-neutral-700">
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl [&>svg]:h-5 [&>svg]:w-5 ${TONES[tone]}`}>{icon}</span>
      <div>
        <p className="font-display text-2xl font-bold leading-tight text-white">{value}</p>
        <p className="text-xs text-neutral-500">{label}</p>
      </div>
    </div>
  )
}

function IconSearch(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function SortIcon({ dir }) {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir > 0 ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} />
    </svg>
  )
}

function initials(name) {
  return String(name || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

function AdminUsersPage() {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [editingUser, setEditingUser] = useState(null)
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState('USER')
  const [isSaving, setIsSaving] = useState(false)

  const [deletingUser, setDeletingUser] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortKey, setSortKey] = useState('createdAt')
  const [sortDir, setSortDir] = useState(-1)
  const searchRef = useRef(null)

  async function loadUsers() {
    try {
      setIsLoading(true)
      const data = await getAllUsers()
      // Show only normal users here, not admins
      setUsers(data.filter((user) => user.role === 'USER'))
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  // Press "/" to jump to search
  useEffect(() => {
    function onKey(e) {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag) && !editingUser && !deletingUser) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editingUser, deletingUser])

  function openEdit(user) {
    setEditingUser(user)
    setEditName(user.name)
    setEditRole(user.role)
  }

  async function handleSave(event) {
    event.preventDefault()
    try {
      setIsSaving(true)
      await updateUser(editingUser.id, { name: editName, role: editRole })
      setEditingUser(null)
      await loadUsers()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    try {
      setIsDeleting(true)
      await deleteUser(deletingUser.id)
      setDeletingUser(null)
      await loadUsers()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => d * -1)
    else {
      setSortKey(key)
      setSortDir(key === 'createdAt' ? -1 : 1)
    }
  }

  const now = Date.now()
  const ts = (u) => new Date(u.createdAt).getTime()
  const isNew = (u) => now - ts(u) < 7 * DAY
  const weekCount = users.filter(isNew).length
  const todayCount = users.filter((u) => now - ts(u) < DAY).length
  const gmailCount = users.filter((u) => /@gmail\.com$/i.test(u.email || '')).length

  const q = query.trim().toLowerCase()
  const shown = users
    .filter((u) => filter === 'all' || (filter === 'week' && isNew(u)) || (filter === 'month' && now - ts(u) < 30 * DAY))
    .filter((u) => !q || (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q))
    .sort((a, b) => {
      const x = sortKey === 'createdAt' ? ts(a) : String(a[sortKey] || '').toLowerCase()
      const y = sortKey === 'createdAt' ? ts(b) : String(b[sortKey] || '').toLowerCase()
      return (x > y ? 1 : x < y ? -1 : 0) * sortDir
    })

  function SortTh({ k, label, className = '' }) {
    return (
      <th className={`px-4 py-3.5 ${className}`}>
        <button type="button" onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-white">
          {label}{sortKey === k && <SortIcon dir={sortDir} />}
        </button>
      </th>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold gradient-text">{t('nav.userManagement')}</h1>
        <p className="mt-1 text-sm text-neutral-400">
          View, rename and manage registered users. {users.length} in total.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-5 rounded-lg border border-red-900 bg-red-950 px-4 py-2 text-sm text-red-400">{errorMessage}</div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat tone="lime" icon={<IconUsers />} value={users.length} label="Total users" />
        <Stat tone="blue" icon={<IconCalendar />} value={weekCount} label="Joined this week" />
        <Stat tone="yellow" icon={<IconClock />} value={todayCount} label="Joined today" />
        <Stat tone="purple" icon={<IconMail />} value={gmailCount} label="Gmail accounts" />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] max-w-md flex-1">
          <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users"
            autoComplete="off"
            className="w-full rounded-xl border border-neutral-800 bg-neutral-900 py-2.5 pl-10 pr-10 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-blue-400"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-neutral-700 px-1.5 font-mono text-[11px] text-neutral-500">/</kbd>
        </label>
        <div className="inline-flex overflow-hidden rounded-xl border border-neutral-700" role="group" aria-label="Filter by join date">
          {FILTERS.map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setFilter(v)}
              aria-pressed={filter === v}
              className={`px-3.5 py-2 text-[13px] font-medium transition ${filter === v ? 'bg-blue-400 font-semibold text-black' : 'text-neutral-400 hover:text-white'}`}
            >{label}</button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-800 bg-neutral-900">
        {isLoading ? (
          <p className="p-6 text-sm text-neutral-400">{t('admin.common.loadingUsers')}</p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-t-2xl">
              <table className="w-full whitespace-nowrap border-separate border-spacing-y-1 text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-neutral-800 text-[11px] font-semibold text-neutral-400">
                    <SortTh k="name" label={t('common.name')} />
                    <SortTh k="email" label={t('auth.email')} className="hidden md:table-cell" />
                    <th className="px-4 py-3.5 uppercase tracking-wider">{t('admin.common.role')}</th>
                    <SortTh k="createdAt" label={t('admin.common.joined')} className="hidden md:table-cell" />
                    <th className="px-4 py-3.5 text-right uppercase tracking-wider">{t('admin.common.action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((user) => (
                    <tr key={user.id} className="group">
                      <td className="rounded-l-xl px-4 py-3 transition-colors group-hover:bg-blue-400/10">
                        <div className="flex items-center gap-3">
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-[13px] font-semibold ${AVATAR_TONES[user.id % AVATAR_TONES.length]}`}>
                            {initials(user.name)}
                          </span>
                          <span className="font-semibold text-white">
                            {user.name}
                            {isNew(user) && (
                              <span className="ml-2 rounded-full bg-blue-400 px-2 py-px align-middle text-[10px] font-semibold text-black">NEW</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-neutral-400 md:table-cell transition-colors group-hover:bg-blue-400/10">{user.email}</td>
                      <td className="px-4 py-3 transition-colors group-hover:bg-blue-400/10">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-400">
                          <i className="h-1.5 w-1.5 rounded-full bg-sky-400" />{user.role}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 text-neutral-400 md:table-cell transition-colors group-hover:bg-blue-400/10">
                        {new Date(user.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="rounded-r-xl px-4 py-3 transition-colors group-hover:bg-blue-400/10">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(user)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-400 px-3 py-1.5 text-[13px] font-semibold text-black transition hover:bg-blue-300"
                          >
                            <IconPencil className="h-4 w-4" /><span className="hidden sm:inline">{t('common.edit')}</span>
                          </button>
                          <button
                            onClick={() => setDeletingUser(user)}
                            aria-label={`${t('common.delete')} ${user.name}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 px-3 py-1.5 text-[13px] font-medium text-red-400 transition hover:border-red-400 hover:bg-red-400/10"
                          >
                            <IconTrash className="h-4 w-4" /><span className="hidden sm:inline">{t('common.delete')}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {shown.length === 0 && (
                    <tr><td colSpan={5} className="p-12 text-center text-neutral-400">No users match your search.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between border-t border-neutral-800 px-4 py-3 text-xs text-neutral-400">
              <span>Showing {shown.length} of {users.length} users</span>
              <span>Click a column title to sort</span>
            </div>
          </>
        )}
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold mb-4">{t('admin.users.editUser')}</h3>

            <label className="block text-sm text-neutral-300 mb-1">{t('common.name')}</label>
            <input
              type="text"
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              required
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-blue-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.common.role')}</label>
            <Select
              value={editRole}
              onChange={(event) => setEditRole(event.target.value)}
              className="w-full mb-5 px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                         border border-neutral-700 focus:outline-none focus:border-blue-400"
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </Select>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 rounded-lg bg-blue-400 text-black text-sm font-medium disabled:opacity-60"
              >
                {isSaving ? t('common.saving') : t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {deletingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-2">{t('admin.users.deleteUser')}</h3>
            <p className="text-neutral-400 text-sm mb-5">
              {t('admin.users.deleteConfirmPrefix')} <span className="text-white">{deletingUser.name}</span>?{' '}
              {t('admin.common.cannotBeUndone')}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium disabled:opacity-60"
              >
                {isDeleting ? t('common.deleting') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsersPage
