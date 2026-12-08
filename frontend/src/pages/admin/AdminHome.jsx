import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getAllUsers } from '../../services/adminService.js'
import { getAllProblems } from '../../services/problemService.js'
import { getAllSubmissions } from '../../services/submissionService.js'
import { getOpenTicketCount } from '../../services/supportService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'
import { IconUsers, IconFolder, IconListChecks, IconAward, IconHeadset, IconBarChart, IconFlame, IconTrendingUp, IconGlobe } from '../../components/Icons.jsx'

/* ------------------------------------------------------------------ */
/* Theme variables (dark by default, body.light-mode = site toggle)    */
/* ------------------------------------------------------------------ */
const UD_CSS = `
.ud{--u-c1:#60a5fa;--u-c2:#f87171;--u-c3:#facc15;--u-c4:#c084fc;--u-c5:#38bdf8;--u-c6:#f472b6;--u-acc:#60a5fa;
  --u-line:rgba(255,255,255,.08);--u-line2:rgba(255,255,255,.14);--u-muted:#a3a3a3;--u-text:#fff;--u-card:#171717;--u-card2:#262626;--u-cell:rgba(148,163,184,.14)}
body.light-mode .ud{--u-c1:#60a5fa;--u-c2:#dc2626;--u-c3:#ca8a04;--u-c4:#7e22ce;--u-c5:#0284c7;--u-c6:#db2777;--u-acc:#60a5fa;
  --u-line:#dcdcdc;--u-line2:#c4c4c4;--u-muted:#575757;--u-text:#111;--u-card:#f3f3f3;--u-card2:#e5e5e5;--u-cell:#e5e5e5}
.ud svg text{fill:var(--u-muted);font-size:11px}
`

const N = 90 // days of history we build
const DAY = 24 * 60 * 60 * 1000

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

// per-day totals for the last N days (index N-1 = today)
function buildSeries(submissions) {
  const today = startOfDay(new Date())
  const keys = []
  for (let i = N - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    keys.push(d.toDateString())
  }
  const index = {}
  keys.forEach((k, i) => { index[k] = i })

  const tot = new Array(N).fill(0)
  const acc = new Array(N).fill(0)
  submissions.forEach((s) => {
    const i = index[new Date(s.createdAt).toDateString()]
    if (i === undefined) return
    tot[i] += 1
    if (s.verdict === 'ACCEPTED') acc[i] += 1
  })
  return { tot, acc, today }
}

function dayLabel(today, i) {
  const d = new Date(today)
  d.setDate(today.getDate() - (N - 1 - i))
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function sum(a, x, y) {
  let t = 0
  for (let j = Math.max(x, 0); j <= y; j++) t += a[j]
  return t
}

function verdictVar(v) {
  const x = String(v || '').toUpperCase()
  if (x === 'ACCEPTED') return '--u-c1'
  if (/WRONG/.test(x)) return '--u-c2'
  if (/TIME/.test(x)) return '--u-c3'
  if (/RUNTIME/.test(x)) return '--u-c4'
  if (/COMPIL/.test(x)) return '--u-c5'
  return '--u-muted'
}

const DIFF_VAR = { EASY: '--u-c1', MEDIUM: '--u-c3', HARD: '--u-c2' }
const SERIES_VARS = ['--u-c1', '--u-c5', '--u-c4', '--u-c3', '--u-c2', '--u-c6']

function whenText(date) {
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */
const TONES = {
  lime: { icon: 'bg-blue-400/10 text-blue-400', glow: 'bg-blue-400/5' },
  yellow: { icon: 'bg-yellow-400/10 text-yellow-400', glow: 'bg-yellow-400/5' },
  sky: { icon: 'bg-sky-400/10 text-sky-400', glow: 'bg-sky-400/5' },
  red: { icon: 'bg-red-400/10 text-red-400', glow: 'bg-red-400/5' },
  purple: { icon: 'bg-purple-400/10 text-purple-400', glow: 'bg-purple-400/5' },
}

function Card({ className = '', children }) {
  return (
    <section className={`bg-neutral-900 border border-neutral-800 rounded-2xl p-5 min-w-0 ${className}`}>
      {children}
    </section>
  )
}

function CardTitle({ icon, color, children, right }) {
  return (
    <h3 className="font-display text-[15px] font-semibold mb-3.5 flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-2">
        <span className={color}>{icon}</span>
        {children}
      </span>
      {right}
    </h3>
  )
}

function StatCard({ label, icon, value, sub, delay, tone = 'lime', children }) {
  const c = TONES[tone]
  return (
    <div
      className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl p-5 stagger-fade"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full ${c.glow} blur-xl pointer-events-none`} />
      <div className="flex items-center justify-between mb-2 relative">
        <p className="text-neutral-400 text-sm">{label}</p>
        <span className={`w-8 h-8 rounded-lg ${c.icon} flex items-center justify-center shrink-0`}>
          {icon}
        </span>
      </div>
      <p className="font-display text-3xl font-bold gradient-text relative">{value}</p>
      {sub && <p className="text-xs text-neutral-500 mt-1 relative">{sub}</p>}
      {children}
    </div>
  )
}

function Spark({ values, color }) {
  const w = 120
  const h = 36
  const mx = Math.max(...values)
  const mn = Math.min(...values)
  const r = mx - mn || 1
  const pts = values.map((y, j) => [(j / (values.length - 1)) * w, h - 3 - ((y - mn) / r) * (h - 8)])
  const line = pts.map((q, j) => `${j ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('')
  return (
    <svg className="block w-full h-[38px] mt-2.5 relative" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`${line}L${w} ${h}L0 ${h}Z`} style={{ fill: `var(${color})`, opacity: 0.14 }} />
      <path
        d={line}
        style={{ fill: 'none', stroke: `var(${color})`, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' }}
      />
    </svg>
  )
}

function Badge({ text, color }) {
  return (
    <span
      className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md"
      style={{ color: `var(${color})`, background: `color-mix(in srgb, var(${color}) 15%, transparent)` }}
    >
      {text}
    </span>
  )
}

function ProgressRow({ label, right, percent, color = '--u-c1' }) {
  return (
    <div>
      <div className="flex justify-between text-[13px]">
        <span className="text-neutral-300">{label}</span>
        <span className="text-neutral-400 text-xs">{right}</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden mt-1.5" style={{ background: 'var(--u-line)' }}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${percent}%`, background: `var(${color})` }}
        />
      </div>
    </div>
  )
}

function LegendRow({ color, label, value, total }) {
  return (
    <div className="flex items-center justify-between gap-2.5 text-[13px]">
      <span className="inline-flex items-center text-neutral-300">
        <i className="inline-block w-[9px] h-[9px] rounded-full mr-1.5" style={{ background: `var(${color})` }} />
        {label}
      </span>
      <b className="font-semibold">
        {value}
        {total !== undefined && <span className="text-neutral-500 font-normal"> / {total}</span>}
      </b>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Charts                                                              */
/* ------------------------------------------------------------------ */
function ActivityChart({ a, b, today }) {
  const [hover, setHover] = useState(null)
  const n = a.length
  const W = 720, H = 250, L = 34, Rr = 10, T = 10, B = 26
  const pw = W - L - Rr, ph = H - T - B
  const step = Math.max(1, Math.ceil(Math.max(...a, 1) / 4))
  const top = step * 4
  const X = (j) => L + (j / (n - 1)) * pw
  const Y = (v) => T + ph - (v / top) * ph
  const ln = (r) => r.map((v, j) => `${j ? 'L' : 'M'}${X(j).toFixed(1)} ${Y(v).toFixed(1)}`).join('')
  const tk = Math.min(6, n)
  const first = N - n

  function onMove(e) {
    const svg = e.currentTarget.ownerSVGElement
    const r = svg.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    const q = Math.max(0, Math.min(n - 1, Math.round(((x - L) / pw) * (n - 1))))
    setHover({ q, left: Math.max(60, Math.min(r.width - 60, (X(q) / W) * r.width)) })
  }

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto overflow-visible" role="img" aria-label="Submission activity chart">
        {[0, 1, 2, 3, 4].map((j) => (
          <g key={j}>
            <line x1={L} x2={W - Rr} y1={Y(j * step)} y2={Y(j * step)} style={{ stroke: 'var(--u-line)' }} />
            <text x={L - 8} y={Y(j * step) + 4} textAnchor="end">{j * step}</text>
          </g>
        ))}
        {Array.from({ length: tk }, (_, j) => {
          const q = Math.round((j * (n - 1)) / (tk - 1))
          return <text key={j} x={X(q)} y={H - 6} textAnchor="middle">{dayLabel(today, first + q)}</text>
        })}
        <path d={ln(a)} style={{ fill: 'none', stroke: 'var(--u-muted)', strokeWidth: 2, strokeLinejoin: 'round', opacity: 0.8 }} />
        <path d={`${ln(b)}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z`} style={{ fill: 'var(--u-acc)', opacity: 0.16 }} />
        <path d={ln(b)} style={{ fill: 'none', stroke: 'var(--u-acc)', strokeWidth: 2.5, strokeLinejoin: 'round' }} />
        {hover && (
          <g>
            <line x1={X(hover.q)} x2={X(hover.q)} y1={T} y2={T + ph} style={{ stroke: 'var(--u-line2)' }} />
            <circle cx={X(hover.q)} cy={Y(a[hover.q])} r="4" style={{ fill: 'var(--u-muted)' }} />
            <circle cx={X(hover.q)} cy={Y(b[hover.q])} r="4.5" style={{ fill: 'var(--u-acc)' }} />
          </g>
        )}
        <rect x={L} y={T} width={pw} height={ph} style={{ fill: 'transparent' }} onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
      </svg>
      {hover && (
        <div
          className="absolute top-1 pointer-events-none whitespace-nowrap text-xs rounded-lg px-2.5 py-1.5 border z-10"
          style={{ left: hover.left, transform: 'translateX(-50%)', background: 'var(--u-card2)', borderColor: 'var(--u-line2)' }}
        >
          <b>{dayLabel(today, first + hover.q)}</b>
          <br />
          {a[hover.q]} submissions · <span style={{ color: 'var(--u-acc)' }}>{b[hover.q]} accepted</span>
        </div>
      )}
      <div className="flex gap-3.5 flex-wrap text-xs text-neutral-400 mt-2">
        <span><i className="inline-block w-[9px] h-[9px] rounded-full mr-1.5" style={{ background: 'var(--u-muted)' }} />All submissions</span>
        <span><i className="inline-block w-[9px] h-[9px] rounded-full mr-1.5" style={{ background: 'var(--u-acc)' }} />Accepted</span>
      </div>
    </div>
  )
}

function VerdictDonut({ rows, total }) {
  const r = 54
  const C = 2 * Math.PI * r
  let off = 0
  return (
    <div className="flex flex-col items-center gap-5">
      <svg viewBox="0 0 140 140" className="w-full max-w-[190px] h-auto" role="img" aria-label="Verdict breakdown">
        <circle cx="70" cy="70" r={r} fill="none" strokeWidth="16" style={{ stroke: 'var(--u-line)' }} />
        {rows.map((v) => {
          const len = total ? (v.count / total) * C : 0
          const el = (
            <circle
              key={v.verdict}
              cx="70" cy="70" r={r} fill="none" strokeWidth="16"
              transform="rotate(-90 70 70)"
              strokeDasharray={`${Math.max(len - 2, 0)} ${C}`}
              strokeDashoffset={-off}
              style={{ stroke: `var(${v.color})` }}
            />
          )
          off += len
          return el
        })}
        <text x="70" y="68" textAnchor="middle" style={{ fill: 'var(--u-text)', fontSize: 22, fontWeight: 700 }}>{total}</text>
        <text x="70" y="85" textAnchor="middle">submissions</text>
      </svg>
      <div className="w-full grid gap-2.5">
        {rows.length === 0 && <p className="text-neutral-500 text-sm text-center">No submissions in this range.</p>}
        {rows.map((v) => <LegendRow key={v.verdict} color={v.color} label={formatVerdict(v.verdict)} value={v.count} />)}
      </div>
    </div>
  )
}

function DifficultyRings({ rows, center, label }) {
  const radii = [62, 47, 32]
  return (
    <div className="flex flex-col items-center gap-5">
      <svg viewBox="0 0 150 150" className="w-full max-w-[190px] h-auto" role="img" aria-label="Problems by difficulty">
        {rows.map((x, i) => {
          const C = 2 * Math.PI * radii[i]
          const f = x.total ? Math.min(x.solved / x.total, 1) * C : 0
          return (
            <g key={x.level}>
              <circle cx="75" cy="75" r={radii[i]} fill="none" strokeWidth="9" style={{ stroke: 'var(--u-line)' }} />
              <circle
                cx="75" cy="75" r={radii[i]} fill="none" strokeWidth="9" strokeLinecap="round"
                transform="rotate(-90 75 75)" strokeDasharray={`${f} ${C}`}
                style={{ stroke: `var(${x.color})` }}
              />
            </g>
          )
        })}
        <text x="75" y="73" textAnchor="middle" style={{ fill: 'var(--u-text)', fontSize: 22, fontWeight: 700 }}>{center}</text>
        <text x="75" y="88" textAnchor="middle">{label}</text>
      </svg>
      <div className="w-full grid gap-2.5">
        {rows.map((x) => <LegendRow key={x.level} color={x.color} label={x.level} value={x.solved} total={x.total} />)}
      </div>
    </div>
  )
}

function Radar({ topics }) {
  const cx = 140, cy = 128, Rd = 80
  const n = topics.length
  const P = (j, f) => {
    const a = ((-90 + (j * 360) / n) * Math.PI) / 180
    return [cx + Math.cos(a) * Rd * f, cy + Math.sin(a) * Rd * f]
  }
  const ring = (f) => Array.from({ length: n }, (_, j) => P(j, f).join(',')).join(' ')
  const data = topics.map((t, j) => P(j, t.percent / 100))
  // inner shape takes the colour of the best-covered topic
  let best = 0
  topics.forEach((t, j) => { if (t.percent > topics[best].percent) best = j })
  const shape = `var(${SERIES_VARS[best % SERIES_VARS.length]})`
  return (
    <svg viewBox="0 0 280 256" className="block w-full h-auto" role="img" aria-label="Topic coverage radar">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={ring(f)} style={{ fill: 'none', stroke: 'var(--u-line2)' }} />
      ))}
      {topics.map((t, j) => {
        const o = P(j, 1)
        const p = P(j, 1.2)
        return (
          <g key={t.name}>
            <line x1={cx} y1={cy} x2={o[0]} y2={o[1]} style={{ stroke: 'var(--u-line)' }} />
            <text
              x={p[0]} y={p[1] + 4}
              textAnchor={p[0] < cx - 5 ? 'end' : p[0] > cx + 5 ? 'start' : 'middle'}
              style={{ fill: `var(${SERIES_VARS[j % SERIES_VARS.length]})`, fontWeight: 600 }}
            >
              {t.name}
            </text>
          </g>
        )
      })}
      <polygon
        points={data.map((q) => q.join(',')).join(' ')}
        style={{ fill: shape, fillOpacity: 0.22, stroke: shape, strokeWidth: 2, strokeLinejoin: 'round' }}
      />
      {data.map((q, i) => (
        <circle key={i} cx={q[0]} cy={q[1]} r="4.5" style={{ fill: `var(${SERIES_VARS[i % SERIES_VARS.length]})`, stroke: 'var(--u-card)', strokeWidth: 1.5 }} />
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
function AdminDashboardPage() {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [problems, setProblems] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [openTickets, setOpenTickets] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [range, setRange] = useState(30)

  useEffect(() => {
    async function fetchData() {
      try {
        const [usersData, problemsData, submissionsData] = await Promise.all([
          getAllUsers(),
          getAllProblems(),
          getAllSubmissions(),
        ])
        setUsers(usersData)
        setProblems(problemsData)
        setSubmissions(submissionsData)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }

      // the ticket badge is optional, so a failure here should not break the page
      try {
        setOpenTickets(Number(await getOpenTicketCount()) || 0)
      } catch (error) {
        // ignore
      }
    }

    fetchData()
  }, [])

  /* ---- numbers ---- */
  // Only count users with role USER, not admins
  const onlyUsers = users.filter((user) => user.role === 'USER')

  const acceptedSubmissions = submissions.filter((s) => s.verdict === 'ACCEPTED')
  const solvedProblemIds = new Set(acceptedSubmissions.map((s) => s.problemId)) // solved by at least one person
  const acceptanceRate =
    submissions.length === 0 ? '0%' : `${Math.round((acceptedSubmissions.length / submissions.length) * 100)}%`
  const solvedCoverage = problems.length === 0 ? 0 : Math.round((solvedProblemIds.size / problems.length) * 100)

  const { tot, acc, today } = buildSeries(submissions)
  const submissionsToday = tot[N - 1]

  // registered users over the last 14 days (cumulative) -> sparkline + "+x this week"
  const cumUsers = []
  for (let i = 13; i >= 0; i--) {
    const end = today.getTime() - i * DAY + DAY - 1
    cumUsers.push(onlyUsers.filter((u) => new Date(u.createdAt).getTime() <= end).length)
  }
  const newUsersThisWeek = cumUsers[13] - cumUsers[6]

  // rolling 7-day acceptance rate over the last 14 days
  const accTrend = []
  for (let j = N - 14; j < N; j++) {
    const a = sum(tot, j - 6, j)
    accTrend.push(a ? (sum(acc, j - 6, j) / a) * 100 : 0)
  }

  const problemsByDifficulty = ['EASY', 'MEDIUM', 'HARD'].map((level) => {
    const inLevel = problems.filter((p) => String(p.difficulty || '').toUpperCase() === level)
    return {
      level: level.charAt(0) + level.slice(1).toLowerCase(),
      solved: inLevel.filter((p) => solvedProblemIds.has(p.id)).length,
      total: inLevel.length,
      color: DIFF_VAR[level],
    }
  })

  const languageCounts = {}
  submissions.forEach((s) => {
    languageCounts[s.language] = (languageCounts[s.language] || 0) + 1
  })
  const totalLangSubmissions = submissions.length || 1
  const languageUsage = Object.entries(languageCounts)
    .map(([language, count]) => ({ language, count, percent: Math.round((count / totalLangSubmissions) * 100) }))
    .sort((a, b) => b.count - a.count)

  const topics = [...new Set(problems.map((p) => p.topic))]
  const topicProgress = topics.map((topic) => {
    const problemsInTopic = problems.filter((p) => p.topic === topic)
    const solvedInTopic = problemsInTopic.filter((p) => solvedProblemIds.has(p.id))
    const percent = problemsInTopic.length === 0
      ? 0
      : Math.round((solvedInTopic.length / problemsInTopic.length) * 100)
    return { name: topic, percent, solved: solvedInTopic.length, total: problemsInTopic.length }
  }).filter((x) => x.total > 0)
  const radarTopics = [...topicProgress].sort((a, b) => b.total - a.total).slice(0, 6)

  // range-dependent pieces
  const aRange = tot.slice(-range)
  const bRange = acc.slice(-range)
  const rangeStart = new Date(today)
  rangeStart.setDate(today.getDate() - (range - 1))
  const inRange = submissions.filter((s) => new Date(s.createdAt) >= rangeStart)
  const verdictCounts = {}
  inRange.forEach((s) => { verdictCounts[s.verdict] = (verdictCounts[s.verdict] || 0) + 1 })
  const verdictRows = Object.entries(verdictCounts)
    .map(([verdict, count]) => ({ verdict, count, color: verdictVar(verdict) }))
    .sort((a, b) => b.count - a.count)

  // heatmap (last 70 days)
  const heatCells = tot.slice(-70)
  const heatMax = Math.max(...heatCells, 1)
  const heatLevel = (c) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / heatMax) * 4)))
  const heatBg = ['var(--u-cell)', 'color-mix(in srgb, var(--u-c1) 28%, transparent)', 'color-mix(in srgb, var(--u-c1) 50%, transparent)', 'color-mix(in srgb, var(--u-c1) 75%, transparent)', 'var(--u-c1)']
  const activeDays = heatCells.filter((c) => c > 0).length

  const recentSubmissions = [...submissions]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)

  const recentUsers = [...onlyUsers]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)

  const quickLinks = [
    { to: '/admin/problems', label: t('nav.problemManagement'), Icon: IconFolder, color: 'text-blue-400', hover: 'hover:border-blue-400/50' },
    { to: '/admin/users', label: t('nav.userManagement'), Icon: IconUsers, color: 'text-sky-400', hover: 'hover:border-sky-400/50' },
    { to: '/admin/support', label: t('nav.supportCenter'), Icon: IconHeadset, color: 'text-red-400', hover: 'hover:border-red-400/50', badge: openTickets },
  ]

  return (
    <div className="ud">
      <style>{UD_CSS}</style>

      {/* Header + quick links */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">
            <span className="gradient-text">{t('admin.home.overview')}</span>
          </h2>
          <p className="text-neutral-500 text-sm mt-1">
            {isLoading ? '...' : t('admin.home.subtitle', {
              defaultValue: '{{users}} coders have made {{submissions}} submissions across {{problems}} problems.',
              users: onlyUsers.length,
              submissions: submissions.length,
              problems: problems.length,
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {quickLinks.map(({ to, label, Icon, color, hover, badge }) => (
            <Link
              key={to}
              to={to}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-neutral-800 bg-neutral-900 text-[13px] font-medium text-neutral-200 transition-colors ${hover}`}
            >
              <span className={color}><Icon className="w-4 h-4" /></span>
              {label}
              {badge > 0 && (
                <span className="ml-0.5 text-[11px] font-semibold px-1.5 rounded-full bg-red-400/15 text-red-400">{badge}</span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {errorMessage && (
        <p className="text-red-400 text-sm mb-4">{errorMessage}</p>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard
          label={t('admin.home.totalUsers')}
          icon={<IconUsers className="w-4 h-4" />}
          value={isLoading ? '...' : onlyUsers.length}
          sub={!isLoading && <><span style={{ color: 'var(--u-c1)' }} className="font-semibold">+{newUsersThisWeek}</span> this week</>}
          delay={0}
          tone="lime"
        >
          <Spark values={cumUsers} color="--u-c1" />
        </StatCard>
        <StatCard
          label={t('admin.home.totalSubmissions')}
          icon={<IconListChecks className="w-4 h-4" />}
          value={isLoading ? '...' : submissions.length}
          sub={!isLoading && <><span style={{ color: 'var(--u-c5)' }} className="font-semibold">+{submissionsToday}</span> today</>}
          delay={60}
          tone="sky"
        >
          <Spark values={tot.slice(-14)} color="--u-c5" />
        </StatCard>
        <StatCard
          label={t('admin.home.totalProblems')}
          icon={<IconFolder className="w-4 h-4" />}
          value={isLoading ? '...' : problems.length}
          sub={!isLoading && t('admin.home.solvedAtLeastOnce', {
            defaultValue: '{{count}} solved at least once',
            count: solvedProblemIds.size,
          })}
          delay={120}
          tone="yellow"
        >
          <div className="h-2 rounded-full overflow-hidden mt-3.5 relative" style={{ background: 'var(--u-line)' }}>
            <div className="h-full rounded-full" style={{ width: `${solvedCoverage}%`, background: 'var(--u-c3)' }} />
          </div>
        </StatCard>
        <StatCard
          label={t('admin.home.acceptanceRate', { defaultValue: 'Acceptance rate' })}
          icon={<IconBarChart className="w-4 h-4" />}
          value={isLoading ? '...' : acceptanceRate}
          sub="Last 14 days trend"
          delay={180}
          tone="purple"
        >
          <Spark values={accTrend} color="--u-c4" />
        </StatCard>
      </div>

      {/* Activity + verdicts */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <CardTitle
            icon={<IconTrendingUp className="w-4 h-4" />}
            color="text-blue-400"
            right={
              <span className="inline-flex border rounded-lg overflow-hidden" style={{ borderColor: 'var(--u-line2)' }}>
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={range === d}
                    onClick={() => setRange(d)}
                    className="px-2.5 py-1 text-xs font-medium"
                    style={range === d ? { background: 'var(--u-c1)', color: '#000', fontWeight: 600 } : { color: 'var(--u-muted)' }}
                  >
                    {d}D
                  </button>
                ))}
              </span>
            }
          >
            {t('admin.home.submissionActivity', { defaultValue: 'Submission activity' })}
          </CardTitle>
          <ActivityChart a={aRange} b={bRange} today={today} />
        </Card>

        <Card>
          <CardTitle
            icon={<IconBarChart className="w-4 h-4" />}
            color="text-purple-400"
            right={<span className="text-neutral-500 text-xs font-normal">Last {range} days</span>}
          >
            {t('admin.home.verdictBreakdown', { defaultValue: 'Verdict breakdown' })}
          </CardTitle>
          <VerdictDonut rows={verdictRows} total={inRange.length} />
        </Card>
      </div>

      {/* Heatmap + difficulty */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <CardTitle
            icon={<IconFlame className="w-4 h-4" />}
            color="text-red-400"
            right={<span className="text-neutral-500 text-xs font-normal">{t('user.dashboard.last70Days')}</span>}
          >
            {t('admin.home.platformActivity', { defaultValue: 'Platform activity' })}
          </CardTitle>
          <div className="grid grid-flow-col grid-rows-[repeat(7,22px)] auto-cols-fr gap-[5px] overflow-x-auto pb-1">
            {heatCells.map((count, index) => (
              <i
                key={index}
                title={`${dayLabel(today, N - 70 + index)}: ${t('user.dashboard.submissionsCount', { count })}`}
                className="rounded-[5px] min-w-[10px]"
                style={{ background: heatBg[heatLevel(count)] }}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3.5 text-xs text-neutral-400">
            <span className="border rounded-full px-3 py-1" style={{ borderColor: 'var(--u-line)' }}><b className="text-neutral-100">{sum(heatCells, 0, 69)}</b> submissions</span>
            <span className="border rounded-full px-3 py-1" style={{ borderColor: 'var(--u-line)' }}><b className="text-neutral-100">{activeDays}</b> active days</span>
            <span className="border rounded-full px-3 py-1" style={{ borderColor: 'var(--u-line)' }}>Best day <b className="text-neutral-100">{Math.max(...heatCells)}</b></span>
            <span className="border rounded-full px-3 py-1 inline-flex items-center" style={{ borderColor: 'var(--u-line)' }}>
              Less
              {[0, 2, 4].map((l) => (
                <i key={l} className="inline-block w-[9px] h-[9px] rounded-full mx-1" style={{ background: heatBg[l] }} />
              ))}
              More
            </span>
          </div>
        </Card>

        <Card>
          <CardTitle icon={<IconBarChart className="w-4 h-4" />} color="text-yellow-400">
            {t('admin.home.problemsByDifficulty', { defaultValue: 'Problems by difficulty' })}
          </CardTitle>
          <DifficultyRings rows={problemsByDifficulty} center={problems.length} label="problems" />
        </Card>
      </div>

      {/* Language + radar + topics */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card>
          <CardTitle icon={<IconGlobe className="w-4 h-4" />} color="text-sky-400">
            {t('user.dashboard.languageUsage')}
          </CardTitle>
          {languageUsage.length === 0 ? (
            <p className="text-neutral-500 text-sm">{t('user.dashboard.submitToSeeLanguages')}</p>
          ) : (
            <div className="space-y-3.5">
              {languageUsage.map((item, i) => (
                <ProgressRow
                  key={item.language}
                  label={item.language}
                  right={`${item.count} · ${item.percent}%`}
                  percent={item.percent}
                  color={SERIES_VARS[i % SERIES_VARS.length]}
                />
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle icon={<IconBarChart className="w-4 h-4" />} color="text-purple-400">
            {t('admin.home.topicCoverage', { defaultValue: 'Topic coverage' })}
          </CardTitle>
          {radarTopics.length >= 3 ? (
            <Radar topics={radarTopics} />
          ) : (
            <p className="text-neutral-500 text-sm">Add problems in at least 3 topics to see the radar.</p>
          )}
        </Card>

        <Card>
          <CardTitle icon={<IconTrendingUp className="w-4 h-4" />} color="text-blue-400">
            {t('user.dashboard.topicWiseProgress')}
          </CardTitle>
          {topicProgress.length === 0 ? (
            <p className="text-neutral-500 text-sm">—</p>
          ) : (
            <div className="space-y-3.5">
              {topicProgress.map((topic, i) => (
                <ProgressRow
                  key={topic.name}
                  label={topic.name}
                  right={`${topic.solved}/${topic.total} · ${topic.percent}%`}
                  percent={topic.percent}
                  color={SERIES_VARS[i % SERIES_VARS.length]}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent submissions + recent sign-ups */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardTitle icon={<IconListChecks className="w-4 h-4" />} color="text-yellow-400">
            {t('user.dashboard.recentSubmissions')}
          </CardTitle>
          {isLoading ? (
            <p className="text-neutral-400 text-sm">{t('common.loading')}</p>
          ) : recentSubmissions.length === 0 ? (
            <p className="text-neutral-500 text-sm">{t('admin.home.noActivityYet')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] border-collapse">
                <thead>
                  <tr className="text-neutral-500 text-xs text-left">
                    {['User', 'Problem', 'Language', 'Verdict', 'When'].map((h) => (
                      <th key={h} className="font-medium px-3 py-2.5 whitespace-nowrap border-b" style={{ borderColor: 'var(--u-line)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentSubmissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-neutral-800/30 transition-colors">
                      <td className="px-3 py-2.5 whitespace-nowrap border-t text-neutral-200" style={{ borderColor: 'var(--u-line)' }}>{submission.userName}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap border-t text-neutral-400" style={{ borderColor: 'var(--u-line)' }}>{submission.problemTitle}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap border-t text-neutral-400" style={{ borderColor: 'var(--u-line)' }}>{submission.language}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap border-t" style={{ borderColor: 'var(--u-line)' }}>
                        <Badge text={formatVerdict(submission.verdict)} color={verdictVar(submission.verdict)} />
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap border-t text-neutral-400" style={{ borderColor: 'var(--u-line)' }}>{whenText(new Date(submission.createdAt))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardTitle icon={<IconUsers className="w-4 h-4" />} color="text-sky-400">
            {t('admin.home.recentSignups', { defaultValue: 'Recent sign-ups' })}
          </CardTitle>
          {isLoading ? (
            <p className="text-neutral-400 text-sm">{t('common.loading')}</p>
          ) : recentUsers.length === 0 ? (
            <p className="text-neutral-500 text-sm">{t('admin.home.noActivityYet')}</p>
          ) : (
            <ul className="space-y-3">
              {recentUsers.map((user) => (
                <li
                  key={user.id || user.email}
                  className="flex items-center gap-3 border-b pb-3 last:border-b-0 last:pb-0"
                  style={{ borderColor: 'var(--u-line)' }}
                >
                  <span className="w-8 h-8 rounded-full bg-blue-400 text-black text-xs font-bold flex items-center justify-center shrink-0">
                    {(user.name || '?').charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-neutral-200 truncate leading-tight">{user.name}</p>
                    <p className="text-xs text-neutral-500 truncate leading-tight">{user.email}</p>
                  </div>
                  <span className="text-xs text-neutral-500 shrink-0">{whenText(new Date(user.createdAt))}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <p className="text-neutral-500 text-xs mt-6">
        {t('admin.home.sidebarHint')}
      </p>

    </div>
  )
}

export default AdminDashboardPage
