import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getAllProblems } from '../../services/problemService.js'
import { getMySubmissions } from '../../services/submissionService.js'
import { IconCheck, IconPlus } from '../../components/Icons.jsx'

// Order the topics are shown in
const topicList = [
  'Basics — Math & Patterns',
  'Basics — Recursion',
  'Basics — Hashing',
  'Sorting Techniques',
  'Arrays',
  'Strings',
  'Hashing',
  'Binary Search',
  'Recursion',
  'Linked List',
  'Stack & Queue',
  'Sliding Window & Two Pointers',
]

// icon (svg paths), accent colour and one-line description for each topic
const TOPIC_META = {
  'Basics — Math & Patterns': {
    color: '#38bdf8',
    desc: 'Digits, number tricks and star or number patterns. A gentle start to build loops and logic.',
    icon: <><path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" /><rect x="3" y="14" width="7" height="7" rx="1" /><circle cx="17.5" cy="17.5" r="3.5" /></>,
  },
  'Basics — Recursion': {
    color: '#c084fc',
    desc: 'Meet recursion with small problems like factorial and Fibonacci before the harder ones.',
    icon: <><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></>,
  },
  'Basics — Hashing': {
    color: '#facc15',
    desc: 'Count frequencies and spot repeats using simple maps and sets.',
    icon: <><line x1="4" x2="20" y1="9" y2="9" /><line x1="4" x2="20" y1="15" y2="15" /><line x1="10" x2="8" y1="3" y2="21" /><line x1="16" x2="14" y1="3" y2="21" /></>,
  },
  'Sorting Techniques': {
    color: 'var(--cat-lime)',
    desc: 'Bubble to merge sort. Learn how ordering works and what each algorithm costs.',
    icon: <><path d="m3 16 4 4 4-4" /><path d="M7 20V4" /><path d="M11 4h4" /><path d="M11 8h7" /><path d="M11 12h10" /></>,
  },
  Arrays: {
    color: '#38bdf8',
    desc: 'The most common interview topic: sums, rotations, intervals and in-place tricks.',
    icon: <><path d="M16 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3" /><path d="M8 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3" /></>,
  },
  Strings: {
    color: '#f472b6',
    desc: 'Anagrams, palindromes and substrings. Think in characters, windows and counts.',
    icon: <><path d="M12 4v16" /><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /><path d="M9 20h6" /></>,
  },
  Hashing: {
    color: '#facc15',
    desc: 'Hash maps for fast lookups: duplicates, top-K and prefix-sum counting.',
    icon: <><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" /><circle cx="16.5" cy="7.5" r=".5" fill="currentColor" /></>,
  },
  'Binary Search': {
    color: '#f87171',
    desc: 'Cut the search space in half every step, on sorted data and on answers.',
    icon: <><circle cx="12" cy="12" r="10" /><line x1="22" x2="18" y1="12" y2="12" /><line x1="6" x2="2" y1="12" y2="12" /><line x1="12" x2="12" y1="6" y2="2" /><line x1="12" x2="12" y1="22" y2="18" /></>,
  },
  Recursion: {
    color: '#c084fc',
    desc: 'Subsets, permutations and backtracking. Build every possibility, then prune.',
    icon: <path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8" />,
  },
  'Linked List': {
    color: '#38bdf8',
    desc: 'Pointers on nodes: reverse, find the middle, detect cycles and merge lists.',
    icon: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
  },
  'Stack & Queue': {
    color: '#fb923c',
    desc: 'LIFO and FIFO patterns: brackets, monotonic stacks and min tracking.',
    icon: <><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></>,
  },
  'Sliding Window & Two Pointers': {
    color: 'var(--cat-lime)',
    desc: 'Move two ends through the data to solve range problems in one pass.',
    icon: <><path d="M8 3 4 7l4 4" /><path d="M4 7h16" /><path d="m16 21 4-4-4-4" /><path d="M20 17H4" /></>,
  },
}
const FALLBACK_META = { color: 'var(--cat-lime)', desc: '', icon: <><path d="M5 12h14" /><path d="M12 5v14" /></> }

const LEVELS = ['EASY', 'MEDIUM', 'HARD']
const LEVEL_LABEL = { EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard' }
const LEVEL_TEXT = { EASY: 'text-blue-400', MEDIUM: 'text-yellow-400', HARD: 'text-red-400' }
const LEVEL_PILL = {
  EASY: 'text-blue-400 bg-blue-400/10',
  MEDIUM: 'text-yellow-400 bg-yellow-400/10',
  HARD: 'text-red-400 bg-red-400/10',
}
const LEVEL_DOT = { EASY: 'bg-blue-400', MEDIUM: 'bg-yellow-400', HARD: 'bg-red-400' }
const LEVEL_BAR = { EASY: 'bg-blue-400', MEDIUM: 'bg-yellow-400', HARD: 'bg-red-400' }

function Svg({ children, className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

function StatCard({ label, solved, total, barClass }) {
  const pct = total ? Math.round((solved / total) * 100) : 0
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <span>{label}</span><span>{pct}%</span>
      </div>
      <p className="mt-2 mb-2.5 text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
        {solved} <span className="text-sm font-normal text-neutral-500">/ {total}</span>
      </p>
      <div className="h-[7px] rounded-full bg-neutral-800 overflow-hidden">
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function ToggleGroup({ value, options, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex border border-neutral-700 rounded-xl overflow-hidden">
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          aria-pressed={value === o.key}
          className={`px-3.5 py-2 text-sm font-medium transition ${
            value === o.key ? 'bg-blue-400 text-black font-semibold' : 'text-neutral-400 hover:text-white'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function UserProblemsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  // Filters live in the URL so the sidebar links (?difficulty=easy, ?status=solved ...) keep working
  const [searchParams, setSearchParams] = useSearchParams()
  const difficultyFilter = (searchParams.get('difficulty') || '').toUpperCase() // EASY | MEDIUM | HARD | ''
  const statusFilter = searchParams.get('status') || '' // solved | unsolved | ''
  const searchQuery = (searchParams.get('search') || '').toLowerCase()

  const [problems, setProblems] = useState([])
  const [solvedIds, setSolvedIds] = useState(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [openTopics, setOpenTopics] = useState({})
  const [searchText, setSearchText] = useState(searchParams.get('search') || '')

  // when the filter is cleared from outside (Clear filter link / sidebar), empty the box too
  useEffect(() => {
    if (!searchParams.get('search')) setSearchText((prev) => (prev.trim() ? '' : prev))
  }, [searchParams])

  useEffect(() => {
    async function loadData() {
      try {
        const allProblems = await getAllProblems()
        setProblems(allProblems)

        const email = localStorage.getItem('email')
        if (email) {
          const mySubmissions = await getMySubmissions(email)
          setSolvedIds(new Set(
            mySubmissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.problemId)
          ))
        }
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  // "/" focuses the search box
  useEffect(() => {
    function onKey(e) {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        document.getElementById('problem-search')?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const hasFilter = Boolean(difficultyFilter || statusFilter || searchQuery)

  const filteredProblems = useMemo(() => problems.filter((p) => {
    if (difficultyFilter && p.difficulty !== difficultyFilter) return false
    if (statusFilter === 'solved' && !solvedIds.has(p.id)) return false
    if (statusFilter === 'unsolved' && solvedIds.has(p.id)) return false
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery)) return false
    return true
  }), [problems, difficultyFilter, statusFilter, searchQuery, solvedIds])

  const totals = useMemo(() => {
    const byLevel = {}
    LEVELS.forEach((l) => {
      const all = problems.filter((p) => p.difficulty === l)
      byLevel[l] = { total: all.length, solved: all.filter((p) => solvedIds.has(p.id)).length }
    })
    return { total: problems.length, solved: problems.filter((p) => solvedIds.has(p.id)).length, byLevel }
  }, [problems, solvedIds])

  // fixed topics first, then any new topic that came from the problems (e.g. Bulk Add)
  const topics = useMemo(() => [...topicList, ...new Set(problems.map((p) => p.topic).filter((t) => t && !topicList.includes(t)))], [problems])
  const visibleTopics = topics.filter((topic) => !hasFilter || filteredProblems.some((p) => p.topic === topic))
  const allOpen = visibleTopics.length > 0 && visibleTopics.every((tp) => openTopics[tp])

  function pickForMe() {
    const pool = problems.filter((p) => !solvedIds.has(p.id) && p.difficulty !== 'HARD')
    const list = pool.length ? pool : problems.filter((p) => !solvedIds.has(p.id))
    if (!list.length) return
    navigate(`/user/problems/${list[Math.floor(Math.random() * list.length)].id}`)
  }

  return (
    <div>
      {/* header */}
      <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>{t('nav.problems')}</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Pick a topic, solve one problem at a time. {totals.solved} of {totals.total} solved.
          </p>
        </div>
        <button
          onClick={pickForMe}
          disabled={!problems.length}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition disabled:opacity-50"
        >
          <Svg className="w-4 h-4">
            <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="m18 2 4 4-4 4" />
            <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /><path d="m18 14 4 4-4 4" />
          </Svg>
          Pick for me
        </button>
      </div>

      {errorMessage && <p className="text-red-400 text-sm mb-4">{errorMessage}</p>}

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Total solved" solved={totals.solved} total={totals.total} barClass="bg-blue-400" />
        {LEVELS.map((l) => (
          <StatCard key={l} label={LEVEL_LABEL[l]} solved={totals.byLevel[l].solved} total={totals.byLevel[l].total} barClass={LEVEL_BAR[l]} />
        ))}
      </div>

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <label className="relative flex-1 min-w-[220px] max-w-md">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            id="problem-search"
            type="search"
            value={searchText}
            onChange={(e) => { setSearchText(e.target.value); setParam('search', e.target.value.trim()) }}
            placeholder="Search problems"
            autoComplete="off"
            aria-label="Search problems"
            className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-neutral-700 bg-neutral-900 text-sm text-white outline-none focus:border-blue-400"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-neutral-500 border border-neutral-700 rounded px-1.5">/</kbd>
        </label>

        <ToggleGroup
          label="Difficulty"
          value={difficultyFilter || 'all'}
          onChange={(k) => setParam('difficulty', k === 'all' ? '' : k.toLowerCase())}
          options={[{ key: 'all', label: 'All' }, ...LEVELS.map((l) => ({ key: l, label: LEVEL_LABEL[l] }))]}
        />
        <ToggleGroup
          label="Status"
          value={statusFilter || 'all'}
          onChange={(k) => setParam('status', k === 'all' ? '' : k)}
          options={[{ key: 'all', label: 'All' }, { key: 'solved', label: 'Solved' }, { key: 'unsolved', label: 'Unsolved' }]}
        />

        <span className="flex-1" />
        {hasFilter ? (
          <Link to="/user/problems" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-700 text-sm hover:border-blue-400/60">
            <IconPlus className="w-3.5 h-3.5 rotate-45" />{t('user.problems.clearFilter')}
          </Link>
        ) : (
          <button
            onClick={() => setOpenTopics(allOpen ? {} : Object.fromEntries(topics.map((tp) => [tp, true])))}
            className="px-3.5 py-2 rounded-xl border border-neutral-700 text-sm hover:border-blue-400/60"
          >
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
        )}
      </div>

      {/* topics */}
      {isLoading ? (
        <p className="text-neutral-400 text-sm">{t('admin.problems.loadingProblems')}</p>
      ) : visibleTopics.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-10 text-center text-neutral-400 text-sm">
          {t('user.problems.noProblemsMatchFilter')}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTopics.map((topic) => {
            const meta = TOPIC_META[topic] || FALLBACK_META
            const topicAll = problems.filter((p) => p.topic === topic)
            const topicShown = filteredProblems.filter((p) => p.topic === topic)
            const solvedCount = topicAll.filter((p) => solvedIds.has(p.id)).length
            const pct = topicAll.length ? Math.round((solvedCount / topicAll.length) * 100) : 0
            const isOpen = hasFilter || Boolean(openTopics[topic])
            const rows = [...topicShown].sort((a, b) => LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty))

            return (
              <section
                key={topic}
                className={`bg-neutral-900 border rounded-2xl overflow-hidden transition ${isOpen ? 'border-blue-400/40' : 'border-neutral-800 hover:border-neutral-700'}`}
              >
                <button
                  onClick={() => setOpenTopics((prev) => ({ ...prev, [topic]: !prev[topic] }))}
                  aria-expanded={isOpen}
                  disabled={hasFilter}
                  className="w-full text-left px-4 py-4 md:px-5 md:py-6 grid items-center gap-x-3 gap-y-2.5 md:gap-x-5 md:gap-y-3 grid-cols-[40px_minmax(0,1fr)_auto_20px] md:grid-cols-[48px_minmax(0,1fr)_minmax(160px,320px)_64px_20px] disabled:cursor-default"
                >
                  <span
                    className="row-start-1 col-start-1 md:row-auto md:col-auto w-10 h-10 md:w-12 md:h-12 rounded-xl grid place-items-center"
                    style={{ color: meta.color, backgroundColor: `color-mix(in srgb, ${meta.color} 16%, transparent)` }}
                  >
                    <Svg className="w-[22px] h-[22px]">{meta.icon}</Svg>
                  </span>

                  <div className="contents md:block md:min-w-0">
                    <h3 className="row-start-1 col-start-2 col-span-2 min-w-0 truncate md:whitespace-normal md:overflow-visible text-[17px] font-semibold leading-snug" style={{ fontFamily: 'var(--font-display)' }}>{topic}</h3>
                    {meta.desc && <p className="col-span-full text-[13px] leading-relaxed text-neutral-400 md:mt-1">{meta.desc}</p>}
                    <div className="col-start-1 col-span-2 flex flex-wrap gap-x-4 gap-y-1 md:mt-2 text-xs text-neutral-400">
                      {LEVELS.map((l) => {
                        const n = topicAll.filter((p) => p.difficulty === l).length
                        return n ? (
                          <span key={l} className="inline-flex items-center gap-1.5">
                            <i className={`w-2 h-2 rounded-full ${LEVEL_DOT[l]}`} />{n} {LEVEL_LABEL[l]}
                          </span>
                        ) : null
                      })}
                    </div>
                  </div>

                  <div className="col-span-full order-last md:col-auto md:order-none h-[7px] rounded-full bg-neutral-800 overflow-hidden" aria-label={`${solvedCount} of ${topicAll.length} solved`}>
                    <div className="h-full rounded-full bg-blue-400 transition-all" style={{ width: `${pct}%` }} />
                  </div>

                  <span className="col-start-3 col-span-2 justify-self-end md:col-auto md:col-span-1 md:justify-self-auto text-right text-[13px] font-semibold font-mono">
                    {solvedCount}<span className="text-neutral-500 font-medium">/{topicAll.length}</span>
                  </span>
                  <svg className={`row-start-1 col-start-4 md:row-auto md:col-auto w-4 h-4 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''} ${hasFilter ? 'opacity-0' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </button>

                {isOpen && (
                  <div className="border-t border-neutral-800 px-2.5 pt-1.5 pb-2.5">
                    {rows.length === 0 ? (
                      <p className="text-neutral-500 text-sm px-3 py-3">{t('admin.problems.noProblemsYet')}</p>
                    ) : rows.map((problem) => {
                      const done = solvedIds.has(problem.id)
                      return (
                        <Link
                          key={problem.id}
                          to={`/user/problems/${problem.id}`}
                          className="group grid items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neutral-950 transition grid-cols-[24px_minmax(0,1fr)_auto] sm:grid-cols-[28px_minmax(0,1fr)_78px_64px_70px]"
                        >
                          <span className={`w-5 h-5 rounded-full grid place-items-center border ${done ? 'bg-blue-400 border-blue-400 text-black' : 'border-neutral-600'}`}>
                            {done && <IconCheck className="w-3 h-3" />}
                          </span>
                          <span className="font-medium truncate">{problem.title}</span>
                          <span className={`text-center text-[11px] font-semibold font-mono px-2 py-0.5 rounded-md ${LEVEL_PILL[problem.difficulty] || LEVEL_PILL.HARD}`}>
                            {LEVEL_LABEL[problem.difficulty] || problem.difficulty}
                          </span>
                          <span className="hidden sm:block text-right text-xs font-mono text-neutral-400">{problem.points || 0} {t('user.problems.pts')}</span>
                          <span className={`hidden sm:flex items-center justify-end gap-1 text-xs ${LEVEL_TEXT.EASY} opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition`}>
                            Solve <Svg className="w-3.5 h-3.5"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Svg>
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      <p className="text-neutral-500 text-sm mt-6">{t('user.problems.clickToOpenHint')}</p>
    </div>
  )
}

export default UserProblemsPage
