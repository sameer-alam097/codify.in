import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllProblems, createProblem, updateProblem, deleteProblem } from '../../services/problemService.js'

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

function StatCard({ label, value, total, barClass, hint }) {
  const pct = total ? Math.round((value / total) * 100) : 0
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <span>{label}</span><span>{hint ?? `${pct}%`}</span>
      </div>
      <p className="mt-2 mb-2.5 text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
        {value}{total != null && <span className="text-sm font-normal text-neutral-500"> / {total}</span>}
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


const emptyForm = {
  title: '', topic: topicList[0], difficulty: 'EASY', description: '', constraints: '',
  sampleInput: '', sampleOutput: '', explanation: '', hint: '', editorial: '', testCases: '',
  timeLimitSeconds: 1, points: 10,
}

const inputCls = 'w-full px-3 py-2.5 rounded-xl bg-neutral-950 text-white text-sm border border-neutral-800 focus:outline-none focus:border-blue-400 placeholder:text-neutral-600'
const labelCls = 'block text-xs font-medium text-neutral-400 mt-3 mb-1.5'

function Section({ title, children }) {
  return (
    <div className="py-4 border-b border-neutral-800 last:border-0">
      <h4 className="text-[11px] font-semibold uppercase tracking-[.07em] text-blue-400 mb-1">{title}</h4>
      {children}
    </div>
  )
}

function AdminProblemsPage() {
  const { t } = useTranslation()
  const [problems, setProblems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [openTopics, setOpenTopics] = useState({})
  const [searchText, setSearchText] = useState('')
  const [levelFilter, setLevelFilter] = useState('') // EASY | MEDIUM | HARD | ''

  async function loadProblems() {
    try {
      setIsLoading(true)
      setProblems(await getAllProblems())
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { loadProblems() }, [])

  // "/" focuses the search box, Esc closes dialogs
  useEffect(() => {
    function onKey(e) {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
        e.preventDefault()
        document.getElementById('admin-problem-search')?.focus()
      } else if (e.key === 'Escape') {
        setShowForm(false)
        setDeleteTarget(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const query = searchText.trim().toLowerCase()
  const hasFilter = Boolean(query || levelFilter)

  const filtered = useMemo(() => problems.filter((p) => {
    if (levelFilter && p.difficulty !== levelFilter) return false
    if (query && !(p.title || '').toLowerCase().includes(query)) return false
    return true
  }), [problems, levelFilter, query])

  // fixed topics first, then any new topic that came from the problems (e.g. Bulk Add)
  const topics = useMemo(() => [...topicList, ...new Set(problems.map((p) => p.topic).filter((t) => t && !topicList.includes(t)))], [problems])
  const visibleTopics = topics.filter((topic) => !hasFilter || filtered.some((p) => p.topic === topic))
  const allOpen = visibleTopics.length > 0 && visibleTopics.every((tp) => openTopics[tp])

  function openAddForm(topic) {
    setEditingId(null)
    setFormData({ ...emptyForm, topic: typeof topic === 'string' ? topic : topicList[0] })
    setFormErrors({})
    setShowForm(true)
  }

  function openEditForm(problem) {
    setEditingId(problem.id)
    setFormData({
      title: problem.title || '',
      topic: problem.topic || topicList[0],
      difficulty: problem.difficulty || 'EASY',
      description: problem.description || '',
      constraints: problem.constraints || '',
      sampleInput: problem.sampleInput || '',
      sampleOutput: problem.sampleOutput || '',
      explanation: problem.explanation || '',
      hint: problem.hint || '',
      editorial: problem.editorial || '',
      testCases: problem.testCases || '',
      timeLimitSeconds: problem.timeLimitSeconds || 1,
      points: problem.points || 10,
    })
    setFormErrors({})
    setShowForm(true)
  }

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const errors = {}
    if (formData.title.trim() === '') errors.title = 'Give the problem a title'
    const badLine = formData.testCases.split('\n').some((l) => l.trim() && !l.includes('=>'))
    if (badLine) errors.testCases = 'Each test case must look like: input => output'
    setFormErrors(errors)
    if (Object.keys(errors).length) return

    try {
      setIsSubmitting(true)
      if (editingId) await updateProblem(editingId, formData)
      else await createProblem(formData)

      if (!editingId) setOpenTopics((prev) => ({ ...prev, [formData.topic]: true }))
      setShowForm(false)
      setFormData(emptyForm)
      setEditingId(null)
      await loadProblems()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function confirmDelete() {
    const target = deleteTarget
    setDeleteTarget(null)
    try {
      await deleteProblem(target.id)
      await loadProblems()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  const count = (level) => problems.filter((p) => p.difficulty === level).length

  return (
    <div>
      {/* header */}
      <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>{t('nav.problemManagement')}</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Create, edit and organise the problem bank. {problems.length} problems in {topics.length} topics.
          </p>
        </div>
        <button
          onClick={() => openAddForm()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition"
        >
          <Svg className="w-4 h-4"><path d="M5 12h14" /><path d="M12 5v14" /></Svg>
          {t('admin.problems.addProblem')}
        </button>
      </div>

      {errorMessage && <p className="text-red-400 text-sm mb-4">{errorMessage}</p>}

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Total problems" value={problems.length} hint={`${topics.length} topics`} barClass="bg-blue-400" total={problems.length} />
        {LEVELS.map((l) => (
          <StatCard key={l} label={LEVEL_LABEL[l]} value={count(l)} total={problems.length} barClass={LEVEL_BAR[l]} />
        ))}
      </div>

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <label className="relative flex-1 min-w-[220px] max-w-md">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            id="admin-problem-search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search problems"
            autoComplete="off"
            aria-label="Search problems"
            className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-neutral-700 bg-neutral-900 text-sm text-white outline-none focus:border-blue-400"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-neutral-500 border border-neutral-700 rounded px-1.5">/</kbd>
        </label>

        <ToggleGroup
          label="Difficulty"
          value={levelFilter || 'all'}
          onChange={(k) => setLevelFilter(k === 'all' ? '' : k)}
          options={[{ key: 'all', label: 'All' }, ...LEVELS.map((l) => ({ key: l, label: LEVEL_LABEL[l] }))]}
        />

        <span className="flex-1" />
        {hasFilter ? (
          <button
            onClick={() => { setSearchText(''); setLevelFilter('') }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-700 text-sm hover:border-blue-400/60"
          >
            <Svg className="w-3.5 h-3.5"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>Clear filters
          </button>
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
          No problems match this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTopics.map((topic) => {
            const meta = TOPIC_META[topic] || FALLBACK_META
            const topicAll = problems.filter((p) => p.topic === topic)
            const rows = filtered
              .filter((p) => p.topic === topic)
              .sort((a, b) => LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty))
            const isOpen = hasFilter || Boolean(openTopics[topic])

            return (
              <section
                key={topic}
                className={`bg-neutral-900 border rounded-2xl overflow-hidden transition ${isOpen ? 'border-blue-400/40' : 'border-neutral-800 hover:border-neutral-700'}`}
              >
                <button
                  onClick={() => setOpenTopics((prev) => ({ ...prev, [topic]: !prev[topic] }))}
                  aria-expanded={isOpen}
                  disabled={hasFilter}
                  className="w-full text-left px-4 py-4 md:px-5 md:py-6 grid items-center gap-x-3 gap-y-2.5 md:gap-x-5 md:gap-y-0 grid-cols-[40px_minmax(0,1fr)_auto_20px] md:grid-cols-[48px_minmax(0,1fr)_auto_20px] disabled:cursor-default"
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

                  <span className="col-start-3 col-span-2 justify-self-end md:col-auto md:col-span-1 md:justify-self-auto text-right text-[13px] font-semibold font-mono whitespace-nowrap">
                    {topicAll.length}<span className="text-neutral-500 font-medium"> problems</span>
                  </span>
                  <svg className={`row-start-1 col-start-4 md:row-auto md:col-auto w-4 h-4 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''} ${hasFilter ? 'opacity-0' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </button>

                {isOpen && (
                  <div className="border-t border-neutral-800 px-2.5 pt-1.5 pb-2.5">
                    <div className="flex justify-end px-3 pt-1.5 pb-1">
                      <button
                        onClick={() => openAddForm(topic)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-neutral-700 text-xs font-medium text-neutral-400 hover:text-blue-400 hover:border-blue-400/60 transition"
                      >
                        <Svg className="w-3.5 h-3.5"><path d="M5 12h14" /><path d="M12 5v14" /></Svg>
                        Add problem to this topic
                      </button>
                    </div>

                    {rows.length === 0 ? (
                      <p className="text-neutral-500 text-sm px-3 py-3">{t('admin.problems.noProblemsYet')}</p>
                    ) : (
                      <>
                        <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_78px_64px_56px_76px] gap-3 px-3 pb-1 text-[11px] uppercase tracking-wide text-neutral-500">
                          <span>Title</span><span className="text-center">Level</span><span className="text-right">Points</span><span className="text-right">Time</span><span />
                        </div>
                        {rows.map((problem) => (
                          <div
                            key={problem.id}
                            className="grid items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-950 transition grid-cols-[minmax(0,1fr)_auto_auto] sm:grid-cols-[minmax(0,1fr)_78px_64px_56px_76px]"
                          >
                            <span className="font-medium truncate">{problem.title}</span>
                            <span className={`text-center text-[11px] font-semibold font-mono px-2 py-0.5 rounded-md ${LEVEL_PILL[problem.difficulty] || LEVEL_PILL.HARD}`}>
                              {LEVEL_LABEL[problem.difficulty] || problem.difficulty}
                            </span>
                            <span className="hidden sm:block text-right text-xs font-mono text-neutral-400">{problem.points || 0}</span>
                            <span className="hidden sm:block text-right text-xs font-mono text-neutral-400">{problem.timeLimitSeconds || 1}s</span>
                            <span className="flex justify-end gap-1.5">
                              <button
                                onClick={() => openEditForm(problem)}
                                aria-label={`${t('common.edit')} ${problem.title}`}
                                title={t('common.edit')}
                                className="w-8 h-8 grid place-items-center rounded-lg border border-neutral-700 text-neutral-400 hover:text-white hover:border-blue-400/60 transition"
                              >
                                <Svg className="w-3.5 h-3.5"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></Svg>
                              </button>
                              <button
                                onClick={() => setDeleteTarget(problem)}
                                aria-label={`${t('common.delete')} ${problem.title}`}
                                title={t('common.delete')}
                                className="w-8 h-8 grid place-items-center rounded-lg border border-neutral-700 text-neutral-400 hover:text-red-400 hover:border-red-400/60 transition"
                              >
                                <Svg className="w-3.5 h-3.5"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></Svg>
                              </button>
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      {/* add / edit dialog: header and footer stay fixed, the middle scrolls */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 sm:p-5"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false) }}
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            className="w-full max-w-5xl max-h-[calc(100vh-2.5rem)] flex flex-col bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex-none flex items-center justify-between px-5 sm:px-7 py-4 border-b border-neutral-800">
              <h3 className="text-xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                {editingId ? t('admin.problems.editProblem') : t('admin.problems.addNewProblem')}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close"
                className="w-8 h-8 grid place-items-center rounded-lg border border-neutral-700 text-neutral-400 hover:text-white"
              >
                <Svg className="w-4 h-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-7 py-1">
              <Section title="Basics">
                <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr] gap-x-4">
                  <div>
                    <label className={labelCls} htmlFor="pf-title">{t('admin.problems.title')}</label>
                    <input
                      id="pf-title"
                      type="text"
                      autoFocus
                      value={formData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      placeholder="e.g. Two Sum"
                      className={`${inputCls} ${formErrors.title ? '!border-red-400' : ''}`}
                    />
                    {formErrors.title && <p className="text-red-400 text-xs mt-1.5">{formErrors.title}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="pf-points">{t('admin.problems.points')}</label>
                    <input id="pf-points" type="number" min="0" value={formData.points} onChange={(e) => updateField('points', Number(e.target.value))} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="pf-time">{t('admin.problems.timeLimit')}</label>
                    <input id="pf-time" type="number" min="1" value={formData.timeLimitSeconds} onChange={(e) => updateField('timeLimitSeconds', Number(e.target.value))} className={inputCls} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <div>
                    <label className={labelCls} htmlFor="pf-topic">{t('admin.problems.topic')}</label>
                    <select id="pf-topic" value={formData.topic} onChange={(e) => updateField('topic', e.target.value)} className={inputCls}>
                      {topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
                    </select>
                  </div>
                  <div>
                    <span className={labelCls}>{t('admin.problems.difficulty')}</span>
                    <div className="flex gap-2">
                      {LEVELS.map((l) => (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={formData.difficulty === l}
                          onClick={() => updateField('difficulty', l)}
                          className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition ${
                            formData.difficulty === l
                              ? `${LEVEL_BAR[l]} text-black border-transparent`
                              : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                          }`}
                        >
                          {LEVEL_LABEL[l]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Section>

              <Section title="Statement">
                <label className={labelCls}>{t('admin.problems.description')}</label>
                <textarea value={formData.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Full problem statement..." rows={3} className={`${inputCls} resize-y`} />
                <label className={labelCls}>{t('admin.problems.constraints')}</label>
                <textarea value={formData.constraints} onChange={(e) => updateField('constraints', e.target.value)} placeholder="e.g. 1 <= N <= 10^5" rows={2} className={`${inputCls} resize-y`} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <div>
                    <label className={labelCls}>{t('admin.problems.sampleInput')}</label>
                    <textarea value={formData.sampleInput} onChange={(e) => updateField('sampleInput', e.target.value)} rows={2} className={`${inputCls} resize-y font-mono`} />
                  </div>
                  <div>
                    <label className={labelCls}>{t('admin.problems.sampleOutput')}</label>
                    <textarea value={formData.sampleOutput} onChange={(e) => updateField('sampleOutput', e.target.value)} rows={2} className={`${inputCls} resize-y font-mono`} />
                  </div>
                </div>
                <label className={labelCls}>{t('admin.problems.explanation')}</label>
                <textarea value={formData.explanation} onChange={(e) => updateField('explanation', e.target.value)} placeholder="Explain how the sample output was reached..." rows={2} className={`${inputCls} resize-y`} />
              </Section>

              <Section title="Help for users">
                <label className={labelCls}>
                  {t('admin.problems.hint')} <span className="text-neutral-500 font-normal">({t('admin.problems.hintNote')})</span>
                </label>
                <textarea value={formData.hint} onChange={(e) => updateField('hint', e.target.value)} placeholder="e.g. Try using a hash map to store visited elements..." rows={2} className={`${inputCls} resize-y`} />
                <label className={labelCls}>
                  {t('admin.problems.editorial')} <span className="text-neutral-500 font-normal">({t('admin.problems.editorialNote')})</span>
                </label>
                <textarea value={formData.editorial} onChange={(e) => updateField('editorial', e.target.value)} placeholder="Approach, complexity analysis, and a full worked solution..." rows={4} className={`${inputCls} resize-y`} />
              </Section>

              <Section title="Judging">
                <label className={labelCls}>
                  {t('admin.problems.testCases')} <span className="text-neutral-500 font-normal">({t('admin.problems.testCasesNote')})</span>
                </label>
                <textarea value={formData.testCases} onChange={(e) => updateField('testCases', e.target.value)} placeholder={'5 => 10\n3 => 6'} rows={3} className={`${inputCls} resize-y font-mono ${formErrors.testCases ? '!border-red-400' : ''}`} />
                {formErrors.testCases && <p className="text-red-400 text-xs mt-1.5">{formErrors.testCases}</p>}
              </Section>
            </div>

            <div className="flex-none flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-t border-neutral-800">
              <span className="text-xs text-neutral-500 truncate">{editingId ? `Editing ${formData.title}` : ''}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl border border-neutral-700 text-sm hover:border-neutral-500">
                  {t('common.cancel')}
                </button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-xl bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 disabled:opacity-60">
                  {isSubmitting ? t('common.saving') : editingId ? t('admin.problems.saveChanges') : t('common.add')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setDeleteTarget(null) }}
        >
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-red-400">
              <Svg className="w-5 h-5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></Svg>
              Delete problem?
            </h3>
            <p className="text-sm text-neutral-400 mt-2.5 mb-5">
              <b className="text-white">{deleteTarget.title}</b> will be removed from {deleteTarget.topic}. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 rounded-xl border border-neutral-700 text-sm hover:border-neutral-500">{t('common.cancel')}</button>
              <button onClick={confirmDelete} className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-400">{t('common.delete')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminProblemsPage
