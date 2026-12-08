import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getMySubmissions } from '../../services/submissionService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'
import Select from '../../components/Select.jsx'
import { IconListChecks, IconCheck, IconAlert, IconBarChart } from '../../components/Icons.jsx'

const PER_PAGE = 10

const ACCENTS = {
  sky: { box: 'bg-sky-400/10 text-sky-400' },
  lime: { box: 'bg-blue-400/10 text-blue-400' },
  red: { box: 'bg-red-400/10 text-red-400' },
  purple: { box: 'bg-purple-400/10 text-purple-400' },
}

const DIFF_STYLE = {
  EASY: 'bg-blue-400/10 text-blue-400',
  MEDIUM: 'bg-yellow-400/10 text-yellow-400',
  HARD: 'bg-red-400/10 text-red-400',
}

const LANG_DOT = { java: 'bg-yellow-400', python: 'bg-sky-400', 'c++': 'bg-purple-400', cpp: 'bg-purple-400' }

function paramToFilter(verdictParam) {
  if (verdictParam === 'accepted') return 'Accepted'
  if (verdictParam === 'failed') return 'Failed'
  return 'All'
}

function timeAgo(dateString) {
  if (!dateString) return ''
  const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  return `${days} days ago`
}

function cap(text) {
  return text ? text.charAt(0) + text.slice(1).toLowerCase() : ''
}

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>{label}</span>
        <span className={`w-[30px] h-[30px] rounded-[9px] flex items-center justify-center ${ACCENTS[accent].box}`}>{icon}</span>
      </div>
      <p className="font-display text-3xl font-bold mt-2.5 leading-tight">{value}</p>
      <p className="text-xs text-neutral-500">{sub}</p>
    </div>
  )
}

function SearchIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}

const selectCls =
  'w-full px-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 focus:outline-none focus:border-blue-400'

function UserSubmissionsPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const verdictParam = searchParams.get('verdict')

  const [submissions, setSubmissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [filter, setFilter] = useState(paramToFilter(verdictParam))
  const [searchText, setSearchText] = useState('')
  const [language, setLanguage] = useState('All languages')
  const [difficulty, setDifficulty] = useState('All difficulties')
  const [sort, setSort] = useState('Newest first')
  const [page, setPage] = useState(1)

  // Keep filter in sync when sidebar link (?verdict=accepted/failed) changes
  useEffect(() => {
    setFilter(paramToFilter(verdictParam))
    setPage(1)
  }, [verdictParam])

  useEffect(() => {
    async function loadSubmissions() {
      const email = localStorage.getItem('email')

      if (!email) {
        setErrorMessage(t('user.submissions.pleaseLoginAgain'))
        setIsLoading(false)
        return
      }

      try {
        setSubmissions(await getMySubmissions(email))
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadSubmissions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = submissions.length
  const acceptedCount = submissions.filter((s) => s.verdict === 'ACCEPTED').length
  const failedCount = total - acceptedCount
  const acceptance = total === 0 ? '0%' : `${Math.round((acceptedCount / total) * 100)}%`

  const languages = useMemo(
    () => ['All languages', ...new Set(submissions.map((s) => s.language).filter(Boolean))],
    [submissions]
  )

  const filtered = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    const list = submissions.filter((s) => {
      if (filter === 'Accepted' && s.verdict !== 'ACCEPTED') return false
      if (filter === 'Failed' && s.verdict === 'ACCEPTED') return false
      if (language !== 'All languages' && s.language !== language) return false
      if (difficulty !== 'All difficulties' && (s.difficulty || '').toUpperCase() !== difficulty.toUpperCase()) return false
      if (query && !(s.problemTitle || '').toLowerCase().includes(query)) return false
      return true
    })
    list.sort((a, b) => {
      const diff = new Date(b.createdAt) - new Date(a.createdAt)
      return sort === 'Newest first' ? diff : -diff
    })
    return list
  }, [submissions, filter, searchText, language, difficulty, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PER_PAGE
  const visible = filtered.slice(start, start + PER_PAGE)

  const firstPage = Math.max(1, Math.min(current - 2, pages - 4))
  const pageNumbers = []
  for (let p = firstPage; p <= Math.min(pages, firstPage + 4); p++) pageNumbers.push(p)

  const chips = [
    { key: 'All', label: t('user.submissions.all'), count: total, on: 'bg-blue-400 border-blue-400', hover: 'hover:border-blue-400/50' },
    { key: 'Accepted', label: t('nav.accepted'), count: acceptedCount, on: 'bg-blue-400 border-blue-400', hover: 'hover:border-blue-400/50' },
    { key: 'Failed', label: t('nav.failed'), count: failedCount, on: 'bg-red-400 border-red-400', hover: 'hover:border-red-400/50' },
  ]

  function changeFilter(next) {
    setFilter(next)
    setPage(1)
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">
          <span className="gradient-text">{t('nav.mySubmissions')}</span>
        </h2>
        <p className="text-neutral-500 text-sm mt-1">
          {isLoading ? '...' : `${total} submissions so far. Filter by result, language or difficulty.`}
        </p>
      </div>

      {errorMessage && <p className="text-red-400 text-sm mb-4">{errorMessage}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total submissions" value={isLoading ? '...' : total} sub="Across all problems" icon={<IconListChecks className="w-4 h-4" />} accent="sky" />
        <StatCard label={t('nav.accepted')} value={isLoading ? '...' : acceptedCount} sub="Passed every test case" icon={<IconCheck className="w-4 h-4" />} accent="lime" />
        <StatCard label={t('nav.failed')} value={isLoading ? '...' : failedCount} sub="Worth another try" icon={<IconAlert className="w-4 h-4" />} accent="red" />
        <StatCard label={t('user.dashboard.acceptanceRate')} value={isLoading ? '...' : acceptance} sub="Accepted ÷ total" icon={<IconBarChart className="w-4 h-4" />} accent="purple" />
      </div>

      {/* Filters */}
      <section className="relative z-10 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-4">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px]">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value)
                setPage(1)
              }}
              placeholder="Search by problem name..."
              aria-label="Search submissions"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-neutral-800 text-white text-sm border border-neutral-700 placeholder-neutral-500 focus:outline-none focus:border-blue-400"
            />
          </div>
          <div className="w-44">
            <Select value={language} onChange={(event) => { setLanguage(event.target.value); setPage(1) }} className={selectCls}>
              {languages.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </Select>
          </div>
          <div className="w-44">
            <Select value={difficulty} onChange={(event) => { setDifficulty(event.target.value); setPage(1) }} className={selectCls}>
              {['All difficulties', 'Easy', 'Medium', 'Hard'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>
          </div>
          <div className="w-44">
            <Select value={sort} onChange={(event) => setSort(event.target.value)} className={selectCls}>
              {['Newest first', 'Oldest first'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => changeFilter(chip.key)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                filter === chip.key
                  ? `${chip.on} text-black font-semibold`
                  : `border-neutral-800 text-neutral-400 hover:text-white ${chip.hover}`
              }`}
            >
              {chip.label} <span className="opacity-70 ml-1">{chip.count}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Table */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
        <h3 className="font-display text-base font-semibold mb-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <IconListChecks className="w-4 h-4 text-purple-400" /> {t('nav.mySubmissions')}
          </span>
          <span className="text-xs font-normal text-neutral-500">
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
          </span>
        </h3>

        {isLoading && <p className="text-neutral-400 text-sm">{t('common.loading')}</p>}

        {!isLoading && !errorMessage && filtered.length === 0 && (
          <p className="text-neutral-500 text-sm py-8 text-center">
            {total === 0 ? t('user.dashboard.noSubmissionsYet') : 'No submissions match these filters.'}
          </p>
        )}

        {!isLoading && filtered.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] text-left">
                <thead>
                  <tr className="text-xs text-neutral-500 border-b border-neutral-800">
                    <th className="py-2.5 px-3 font-medium">#</th>
                    <th className="py-2.5 px-3 font-medium">{t('admin.common.problem')}</th>
                    <th className="py-2.5 px-3 font-medium">Difficulty</th>
                    <th className="py-2.5 px-3 font-medium">{t('admin.common.language')}</th>
                    <th className="py-2.5 px-3 font-medium">{t('admin.common.verdict')}</th>
                    <th className="py-2.5 px-3 font-medium">{t('admin.common.date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((submission) => {
                    const accepted = submission.verdict === 'ACCEPTED'
                    const level = (submission.difficulty || '').toUpperCase()
                    return (
                      <tr key={submission.id} className="border-t border-neutral-800 whitespace-nowrap hover:bg-purple-400/5">
                        <td className="py-3 px-3 font-mono text-neutral-500">{submission.id}</td>
                        <td className="py-3 px-3 max-w-[280px] truncate">{submission.problemTitle}</td>
                        <td className="py-3 px-3">
                          {level ? (
                            <span className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md ${DIFF_STYLE[level] || 'bg-neutral-700/50 text-neutral-400'}`}>
                              {cap(level)}
                            </span>
                          ) : (
                            <span className="text-neutral-600">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex items-center gap-2 text-neutral-300">
                            <i className={`w-2 h-2 rounded-full ${LANG_DOT[(submission.language || '').toLowerCase()] || 'bg-neutral-500'}`} />
                            {submission.language}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md ${accepted ? 'bg-blue-400/10 text-blue-400' : 'bg-red-400/10 text-red-400'}`}>
                            {formatVerdict(submission.verdict)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-neutral-400" title={new Date(submission.createdAt).toLocaleString()}>
                          {timeAgo(submission.createdAt)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <span className="text-xs text-neutral-500">
                Showing {start + 1}–{start + visible.length} of {filtered.length}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={current === 1}
                  onClick={() => setPage(current - 1)}
                  aria-label="Previous page"
                  className="min-w-8 h-8 px-2 rounded-lg border border-neutral-800 text-neutral-400 flex items-center justify-center hover:text-white hover:border-purple-400/50 disabled:opacity-40 disabled:hover:text-neutral-400 disabled:hover:border-neutral-800"
                >
                  <Chevron dir="left" />
                </button>
                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`min-w-8 h-8 px-2 rounded-lg border text-xs ${
                      p === current
                        ? 'bg-purple-400 border-purple-400 text-black font-semibold'
                        : 'border-neutral-800 text-neutral-400 hover:text-white hover:border-purple-400/50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={current === pages}
                  onClick={() => setPage(current + 1)}
                  aria-label="Next page"
                  className="min-w-8 h-8 px-2 rounded-lg border border-neutral-800 text-neutral-400 flex items-center justify-center hover:text-white hover:border-purple-400/50 disabled:opacity-40 disabled:hover:text-neutral-400 disabled:hover:border-neutral-800"
                >
                  <Chevron dir="right" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default UserSubmissionsPage
