import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllSubmissions } from '../../services/submissionService.js'
import { IconTrophy, IconListChecks, IconUsers, IconFlame } from '../../components/Icons.jsx'

const ROW_HEIGHT = 48 // px
const VISIBLE_ROWS = 15 // rows shown before the list scrolls
const DAY = 24 * 60 * 60 * 1000

function rankUsers(submissions) {
  const dataByUser = {}

  submissions.forEach((submission) => {
    if (submission.verdict !== 'ACCEPTED') return

    const key = submission.userEmail
    if (!dataByUser[key]) {
      dataByUser[key] = {
        name: submission.userName,
        email: submission.userEmail,
        problemIds: new Set(),
        points: 0,
      }
    }

    if (!dataByUser[key].problemIds.has(submission.problemId)) {
      dataByUser[key].problemIds.add(submission.problemId)
      dataByUser[key].points += submission.points || 0
    }
  })

  return Object.values(dataByUser)
    .map((entry) => ({ name: entry.name, email: entry.email, solved: entry.problemIds.size, points: entry.points }))
    .sort((a, b) => b.points - a.points)
}

// Ranking for the chosen scope, plus how far each person moved compared with the previous period
function buildLeaderboard(allSubmissions, scope) {
  const now = Date.now()
  const at = (s) => new Date(s.createdAt).getTime()

  const current = scope === 'Weekly'
    ? allSubmissions.filter((s) => at(s) >= now - 7 * DAY)
    : allSubmissions

  const previous = scope === 'Weekly'
    ? allSubmissions.filter((s) => at(s) >= now - 14 * DAY && at(s) < now - 7 * DAY)
    : allSubmissions.filter((s) => at(s) < now - 7 * DAY)

  const previousRank = {}
  rankUsers(previous).forEach((entry, index) => { previousRank[entry.email] = index + 1 })

  return rankUsers(current).map((entry, index) => ({
    ...entry,
    change: previousRank[entry.email] ? previousRank[entry.email] - (index + 1) : 0,
  }))
}

function StatCard({ label, icon, value, sub, color, delay }) {
  return (
    <div
      className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl p-5 stagger-fade"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-blue-400/5 blur-xl pointer-events-none" />
      <div className="flex items-center justify-between mb-2 relative">
        <p className="text-neutral-400 text-sm">{label}</p>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
          {icon}
        </span>
      </div>
      <p className="font-display text-3xl font-bold gradient-text relative">{value}</p>
      {sub && <p className="text-xs text-neutral-500 mt-1 relative">{sub}</p>}
    </div>
  )
}

function UserLeaderboardPage() {
  const { t } = useTranslation()
  const myEmail = localStorage.getItem('email')

  const [allSubmissions, setAllSubmissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [scope, setScope] = useState('Global')
  const [query, setQuery] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        setAllSubmissions(await getAllSubmissions())
      } catch (error) {
        // stay on empty state
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  const leaders = useMemo(() => buildLeaderboard(allSubmissions, scope), [allSubmissions, scope])

  const myIndex = leaders.findIndex((leader) => leader.email === myEmail)
  const me = myIndex === -1 ? null : leaders[myIndex]
  const next = myIndex > 0 ? leaders[myIndex - 1] : null
  const pointsToNext = next && me ? next.points - me.points : 0
  const percentOfNext = next && next.points > 0 ? Math.round((me.points / next.points) * 100) : 100

  const youLabel = t('admin.admins.you')
  const normalizedQuery = query.trim().toLowerCase()
  const rows = leaders
    .map((leader, index) => ({ leader, index }))
    .filter(({ leader }) => (leader.name || '').toLowerCase().includes(normalizedQuery))

  return (
    <div>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <h2 className="font-display text-2xl font-bold">
            <span className="gradient-text">{t('nav.leaderboard')}</span>
          </h2>
          <p className="text-neutral-500 text-sm mt-1">
            {t('user.leaderboard.subtitle', { defaultValue: 'See how you stack up against other coders.' })}
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-neutral-700 overflow-hidden">
          {['Global', 'Weekly'].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={scope === option}
              onClick={() => setScope(option)}
              className={
                scope === option
                  ? 'px-4 py-1.5 text-xs bg-blue-400 text-black font-semibold'
                  : 'px-4 py-1.5 text-xs bg-neutral-900 text-neutral-300 hover:text-white'
              }
            >
              {option === 'Global' ? t('nav.global') : t('nav.weekly')}
            </button>
          ))}
        </div>
      </div>

      {/* Top row: 4 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-4 mb-6">

        {/* Rank card (highlighted) */}
        <div className="sm:col-span-2 lg:col-span-1 relative overflow-hidden rounded-2xl border border-blue-400/40 bg-neutral-900 px-6 py-5 flex items-center gap-5 stagger-fade">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-transparent pointer-events-none" />
          <div className="shrink-0 relative">
            <p className="text-xs text-neutral-400 mb-1">{t('user.leaderboard.yourRank', { defaultValue: 'Your rank' })}</p>
            <p className="font-display text-5xl font-bold leading-none text-blue-400">
              {isLoading ? '...' : me ? `#${myIndex + 1}` : '—'}
            </p>
          </div>
          <div className="min-w-0 flex-1 relative">
            <p className="text-sm font-semibold leading-snug">
              {isLoading
                ? '...'
                : !me
                  ? t('user.leaderboard.solveToRank', { defaultValue: 'Solve a problem to get ranked' })
                  : next
                    ? t('user.leaderboard.pointsToPass', { defaultValue: '{{points}} points to pass {{name}}', points: pointsToNext, name: next.name })
                    : t('user.leaderboard.leading', { defaultValue: 'You are leading the board' })}
            </p>
            <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden mt-2">
              <div className="h-full rounded-full bg-blue-400" style={{ width: `${me ? percentOfNext : 0}%` }} />
            </div>
            {me && next && (
              <p className="text-xs text-neutral-500 mt-2">
                {t('user.leaderboard.percentOfNext', {
                  defaultValue: 'You have {{percent}}% of {{name}}’s points',
                  percent: percentOfNext,
                  name: (next.name || '').split(' ')[0],
                })}
              </p>
            )}
          </div>
        </div>

        <StatCard
          label={t('admin.common.points')}
          icon={<IconFlame className="w-4 h-4" />}
          color="bg-yellow-400/10 text-yellow-500"
          value={isLoading ? '...' : me ? me.points : 0}
          sub={scope === 'Global'
            ? t('user.leaderboard.allTime', { defaultValue: 'All time' })
            : t('user.leaderboard.last7Days', { defaultValue: 'Last 7 days' })}
          delay={60}
        />
        <StatCard
          label={t('nav.solved')}
          icon={<IconListChecks className="w-4 h-4" />}
          color="bg-sky-400/10 text-sky-500"
          value={isLoading ? '...' : me ? me.solved : 0}
          sub={t('user.leaderboard.acceptedProblems', { defaultValue: 'Accepted problems' })}
          delay={120}
        />
        <StatCard
          label={t('user.leaderboard.coders', { defaultValue: 'Coders ranked' })}
          icon={<IconUsers className="w-4 h-4" />}
          color="bg-purple-400/10 text-purple-500"
          value={isLoading ? '...' : leaders.length}
          sub={t('user.leaderboard.onThisBoard', { defaultValue: 'On this board' })}
          delay={180}
        />
      </div>

      {isLoading && <p className="text-neutral-400 text-sm">{t('common.loading')}</p>}

      {!isLoading && leaders.length === 0 && (
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <p className="text-neutral-500 text-sm">{t('user.leaderboard.noOneSolvedYet')}</p>
        </section>
      )}

      {!isLoading && leaders.length > 0 && (
        <>
          {/* Podium */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.15fr_1fr] gap-4 items-end mb-6">
            <PodiumCard leader={leaders[1]} rank={2} stepHeight={38} myEmail={myEmail} youLabel={youLabel} />
            <PodiumCard leader={leaders[0]} rank={1} stepHeight={48} myEmail={myEmail} youLabel={youLabel} highlight />
            <PodiumCard leader={leaders[2]} rank={3} stepHeight={32} myEmail={myEmail} youLabel={youLabel} />
          </div>

          {/* Full ranking */}
          <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <h3 className="font-display text-base font-semibold flex items-center gap-2">
                <IconListChecks className="w-4 h-4 text-blue-400" /> {t('user.leaderboard.allCoders', { defaultValue: 'All coders' })}
              </h3>
              <label className="relative block w-full sm:w-56">
                <svg viewBox="0 0 24 24" className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('user.leaderboard.searchByName', { defaultValue: 'Search by name' })}
                  aria-label={t('user.leaderboard.searchByName', { defaultValue: 'Search by name' })}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700 focus:outline-none focus:border-blue-400"
                />
              </label>
            </div>

            <div className="overflow-y-auto -mr-2 pr-2" style={{ maxHeight: ROW_HEIGHT * VISIBLE_ROWS }}>
              {rows.length === 0 && (
                <p className="text-neutral-500 text-sm text-center py-6">
                  {t('user.leaderboard.noMatch', { defaultValue: 'No coder matches your search.' })}
                </p>
              )}

              {rows.map(({ leader, index }) => {
                const isMe = leader.email === myEmail
                return (
                  <div
                    key={leader.email}
                    style={{ minHeight: ROW_HEIGHT }}
                    className={`grid items-center gap-3 px-2 rounded-xl border-t border-neutral-800 first:border-t-0
                      grid-cols-[34px_1fr_64px_44px] sm:grid-cols-[44px_1fr_90px_120px_56px]
                      ${isMe ? 'bg-blue-400/10 !border-transparent' : 'hover:bg-neutral-800/30'}`}
                  >
                    <span className={`font-bold ${isMe ? 'text-blue-400' : 'text-neutral-500'}`}>{index + 1}</span>

                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        isMe ? 'bg-blue-400 text-black' : 'bg-neutral-800 border border-neutral-700'
                      }`}>
                        {(leader.name || '?').charAt(0).toUpperCase()}
                      </span>
                      <span className="truncate text-sm">
                        {leader.name} {isMe && <span className="text-neutral-500">({youLabel})</span>}
                      </span>
                    </div>

                    <span className="hidden sm:block text-neutral-400 text-sm">
                      {t('user.dashboard.solvedCount', { count: leader.solved })}
                    </span>
                    <span className="text-sm font-semibold text-right">{leader.points} pts</span>
                    <span className={`text-xs font-semibold text-right ${
                      leader.change > 0 ? 'text-blue-400' : leader.change < 0 ? 'text-red-400' : 'text-neutral-500'
                    }`}>
                      {leader.change > 0 ? `▲ ${leader.change}` : leader.change < 0 ? `▼ ${-leader.change}` : '–'}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function PodiumCard({ leader, rank, stepHeight, myEmail, youLabel, highlight }) {
  const { t } = useTranslation()
  if (!leader) return <div />

  const tone =
    rank === 1
      ? { ring: 'border-yellow-400', fill: 'bg-yellow-400', text: 'text-yellow-500', step: 'bg-yellow-400/15 border-yellow-400/40' }
      : rank === 2
        ? { ring: 'border-neutral-300', fill: 'bg-neutral-300', text: 'text-neutral-400', step: 'bg-neutral-400/15 border-neutral-400/40' }
        : { ring: 'border-orange-400', fill: 'bg-orange-400', text: 'text-orange-500', step: 'bg-orange-400/15 border-orange-400/40' }

  return (
    <div
      className={`relative rounded-2xl border text-center overflow-hidden flex flex-col items-center pt-4 min-w-0 ${
        highlight ? 'order-first sm:order-none ' : ''
      }${
        highlight ? 'border-blue-400/40 bg-neutral-900' : 'border-neutral-800 bg-neutral-900'
      }`}
    >
      {highlight && <div className="absolute inset-0 bg-gradient-to-b from-blue-400/10 to-transparent pointer-events-none" />}
      <span className={`relative w-11 h-11 rounded-full border-[3px] text-black flex items-center justify-center font-display text-lg font-bold mb-1.5 ${tone.ring} ${tone.fill}`}>
        {(leader.name || '?').charAt(0).toUpperCase()}
      </span>
      <p className="font-semibold text-sm max-w-full truncate px-3">
        {leader.name} {leader.email === myEmail && <span className="text-neutral-500 font-normal">({youLabel})</span>}
      </p>
      <p className={`font-display text-2xl font-bold ${highlight ? 'text-blue-400' : ''}`}>{leader.points}</p>
      <p className="text-xs text-neutral-500">{t('user.dashboard.solvedCount', { count: leader.solved })}</p>
      <div
        className={`mt-2.5 w-full flex items-center justify-center font-display text-lg leading-none font-bold border-t ${tone.step} ${tone.text}`}
        style={{ height: stepHeight }}
      >
        {rank}
      </div>
    </div>
  )
}

export default UserLeaderboardPage
