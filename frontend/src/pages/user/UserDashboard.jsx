import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getMySubmissions, getAllSubmissions } from '../../services/submissionService.js'
import { getAllProblems } from '../../services/problemService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'
import { IconListChecks, IconTrophy, IconBarChart, IconFlame, IconTrendingUp, IconGlobe, IconFolder, IconFlag, IconAward } from '../../components/Icons.jsx'

function computeStreaks(submissions) {
  if (submissions.length === 0) return { current: 0, longest: 0 }

  const days = [...new Set(submissions.map((s) => new Date(s.createdAt).toDateString()))]
    .map((d) => new Date(d))
    .sort((a, b) => a - b)

  let longest = 1
  let run = 1
  for (let i = 1; i < days.length; i++) {
    const diff = (days[i] - days[i - 1]) / (1000 * 60 * 60 * 24)
    if (diff === 1) {
      run += 1
      longest = Math.max(longest, run)
    } else {
      run = 1
    }
  }

  let current = 0
  let cursor = new Date()
  const daySet = new Set(days.map((d) => d.toDateString()))
  while (daySet.has(cursor.toDateString())) {
    current += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return { current, longest }
}

function buildHeatmap(submissions) {
  const countByDay = {}
  submissions.forEach((s) => {
    const key = new Date(s.createdAt).toDateString()
    countByDay[key] = (countByDay[key] || 0) + 1
  })

  const totalDays = 70 // ~10 weeks
  const cells = []
  const today = new Date()

  for (let i = totalDays - 1; i >= 0; i--) {
    const day = new Date(today)
    day.setDate(today.getDate() - i)
    const key = day.toDateString()
    cells.push({ date: day, count: countByDay[key] || 0 })
  }

  return cells
}

function heatColor(count) {
  if (count === 0) return 'bg-neutral-800'
  if (count === 1) return 'bg-lime-900'
  if (count === 2) return 'bg-lime-700'
  if (count <= 4) return 'bg-lime-500'
  return 'bg-lime-400'
}

function computeRank(allSubmissions, myEmail) {
  const scoreByUser = {}
  allSubmissions.forEach((submission) => {
    if (submission.verdict !== 'ACCEPTED') return
    const key = submission.userEmail
    if (!scoreByUser[key]) scoreByUser[key] = new Set()
    scoreByUser[key].add(submission.problemId)
  })

  const ranked = Object.entries(scoreByUser)
    .map(([email, problemSet]) => ({ email, solved: problemSet.size }))
    .sort((a, b) => b.solved - a.solved)

  const position = ranked.findIndex((entry) => entry.email === myEmail)
  return position === -1 ? '—' : `#${position + 1}`
}

function StatCard({ label, icon, value, sub, delay }) {
  return (
    <div
      className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl p-5 stagger-fade"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-lime-400/5 blur-xl pointer-events-none" />
      <div className="flex items-center justify-between mb-2 relative">
        <p className="text-neutral-400 text-sm">{label}</p>
        <span className="w-8 h-8 rounded-lg bg-lime-400/10 text-lime-400 flex items-center justify-center shrink-0">
          {icon}
        </span>
      </div>
      <p className="font-display text-3xl font-bold gradient-text relative">{value}</p>
      {sub && <p className="text-xs text-neutral-500 mt-1 relative">{sub}</p>}
    </div>
  )
}

function ProgressRow({ label, right, percent, color = 'bg-lime-400' }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-neutral-300">{label}</span>
        <span className="text-neutral-400 font-mono text-xs">{right}</span>
      </div>
      <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
        <div
          className={`h-2 rounded-full ${color} transition-all duration-700 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

function UserDashboard() {
  const { t } = useTranslation()
  const name = localStorage.getItem('name') || 'User'
  const email = localStorage.getItem('email')

  const [submissions, setSubmissions] = useState([])
  const [problems, setProblems] = useState([])
  const [rank, setRank] = useState('—')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!email) {
        setIsLoading(false)
        return
      }

      try {
        const [mySubmissions, allSubmissions, allProblems] = await Promise.all([
          getMySubmissions(email),
          getAllSubmissions(),
          getAllProblems(),
        ])

        setSubmissions(mySubmissions)
        setProblems(allProblems)
        setRank(computeRank(allSubmissions, email))
      } catch (error) {
        // stay on default empty state
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [email])

  const acceptedSubmissions = submissions.filter((s) => s.verdict === 'ACCEPTED')
  const solvedProblemIds = new Set(acceptedSubmissions.map((s) => s.problemId))
  const problemsSolved = solvedProblemIds.size

  const acceptanceRate =
    submissions.length === 0
      ? '0%'
      : `${Math.round((acceptedSubmissions.length / submissions.length) * 100)}%`

  const { current: currentStreak, longest: longestStreak } = computeStreaks(submissions)

  const solvedByDifficulty = ['EASY', 'MEDIUM', 'HARD'].map((level) => {
    const solvedIds = new Set(
      acceptedSubmissions.filter((s) => s.difficulty === level).map((s) => s.problemId)
    )
    return {
      level: level.charAt(0) + level.slice(1).toLowerCase(),
      solved: solvedIds.size,
      color: level === 'EASY' ? 'bg-lime-400' : level === 'MEDIUM' ? 'bg-yellow-400' : 'bg-red-400',
    }
  })

  const languageCounts = {}
  submissions.forEach((s) => {
    languageCounts[s.language] = (languageCounts[s.language] || 0) + 1
  })
  const totalLangSubmissions = submissions.length || 1
  const languageUsage = Object.entries(languageCounts).map(([language, count]) => ({
    language,
    percent: Math.round((count / totalLangSubmissions) * 100),
  }))

  const topics = [...new Set(problems.map((p) => p.topic))]
  const topicProgress = topics.map((topic) => {
    const problemsInTopic = problems.filter((p) => p.topic === topic)
    const solvedInTopic = problemsInTopic.filter((p) => solvedProblemIds.has(p.id))
    const percent = problemsInTopic.length === 0
      ? 0
      : Math.round((solvedInTopic.length / problemsInTopic.length) * 100)
    return { name: topic, percent, solved: solvedInTopic.length, total: problemsInTopic.length }
  }).filter((t) => t.total > 0)

  const heatmapCells = buildHeatmap(submissions)

  const recentSubmissions = submissions.slice(0, 5)

  return (
    <div>

      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold">
          <span className="gradient-text">{t('user.dashboard.welcome', { name })}</span>
        </h2>
        <p className="text-neutral-500 text-sm mt-1">
          {isLoading ? '...' : problemsSolved > 0
            ? `${problemsSolved} problems solved so far — keep the streak going.`
            : "Let's solve your first problem today."}
        </p>
      </div>

      {!email && (
        <p className="text-yellow-400 text-sm mb-4">
          {t('user.dashboard.reloginHint')}
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard
          label={t('user.dashboard.problemsSolved')}
          icon={<IconListChecks className="w-4 h-4" />}
          value={isLoading ? '...' : problemsSolved}
          delay={0}
        />
        <StatCard
          label={t('user.dashboard.currentRank')}
          icon={<IconTrophy className="w-4 h-4" />}
          value={isLoading ? '...' : rank}
          delay={60}
        />
        <StatCard
          label={t('user.dashboard.acceptanceRate')}
          icon={<IconBarChart className="w-4 h-4" />}
          value={isLoading ? '...' : acceptanceRate}
          delay={120}
        />
        <StatCard
          label={t('user.dashboard.codingStreak')}
          icon={<IconFlame className="w-4 h-4" />}
          value={isLoading ? '...' : t('user.dashboard.daysCount', { count: currentStreak })}
          sub={`${t('user.dashboard.longest')}: ${isLoading ? '...' : t('user.dashboard.daysCount', { count: longestStreak })}`}
          delay={180}
        />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Link to="/user/problems" className="group flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 hover:border-lime-400/40">
          <span className="w-9 h-9 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center shrink-0 group-hover:bg-lime-400 group-hover:text-black transition-colors">
            <IconFolder className="w-4 h-4" />
          </span>
          <span className="text-sm font-medium text-neutral-200">Problems</span>
        </Link>
        <Link to="/user/contests" className="group flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 hover:border-lime-400/40">
          <span className="w-9 h-9 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center shrink-0 group-hover:bg-lime-400 group-hover:text-black transition-colors">
            <IconAward className="w-4 h-4" />
          </span>
          <span className="text-sm font-medium text-neutral-200">Contests</span>
        </Link>
        <Link to="/user/rooms" className="group flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 hover:border-lime-400/40">
          <span className="w-9 h-9 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center shrink-0 group-hover:bg-lime-400 group-hover:text-black transition-colors">
            <IconFlag className="w-4 h-4" />
          </span>
          <span className="text-sm font-medium text-neutral-200">Assessments</span>
        </Link>
        <Link to="/user/leaderboard" className="group flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 hover:border-lime-400/40">
          <span className="w-9 h-9 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center shrink-0 group-hover:bg-lime-400 group-hover:text-black transition-colors">
            <IconTrophy className="w-4 h-4" />
          </span>
          <span className="text-sm font-medium text-neutral-200">Leaderboard</span>
        </Link>
      </div>

      <section className="mb-6 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
          <IconFlame className="w-4 h-4 text-lime-400" /> {t('user.dashboard.codingHeatmap')}
        </h3>
        <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-2">
          {heatmapCells.map((cell, index) => (
            <div
              key={index}
              title={`${cell.date.toDateString()}: ${t('user.dashboard.submissionsCount', { count: cell.count })}`}
              className={`w-3 h-3 rounded-sm ${heatColor(cell.count)} hover:ring-1 hover:ring-lime-400 transition-all`}
            />
          ))}
        </div>
        <p className="text-xs text-neutral-500 mt-3">{t('user.dashboard.last70Days')}</p>
      </section>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
            <IconBarChart className="w-4 h-4 text-lime-400" /> {t('user.dashboard.solvedByDifficulty')}
          </h3>
          <div className="space-y-4">
            {solvedByDifficulty.map((item) => (
              <ProgressRow
                key={item.level}
                label={item.level}
                right={t('user.dashboard.solvedCount', { count: item.solved })}
                percent={Math.min(item.solved * 10, 100)}
                color={item.color}
              />
            ))}
          </div>
        </section>

        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
            <IconGlobe className="w-4 h-4 text-lime-400" /> {t('user.dashboard.languageUsage')}
          </h3>
          {languageUsage.length === 0 ? (
            <p className="text-neutral-500 text-sm">{t('user.dashboard.submitToSeeLanguages')}</p>
          ) : (
            <div className="space-y-4">
              {languageUsage.map((item) => (
                <ProgressRow key={item.language} label={item.language} right={`${item.percent}%`} percent={item.percent} />
              ))}
            </div>
          )}
        </section>
      </div>

      {topicProgress.length > 0 && (
        <section className="mb-6 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
            <IconTrendingUp className="w-4 h-4 text-lime-400" /> {t('user.dashboard.topicWiseProgress')}
          </h3>
          <div className="space-y-4">
            {topicProgress.map((topic) => (
              <ProgressRow
                key={topic.name}
                label={topic.name}
                right={`${topic.solved}/${topic.total} (${topic.percent}%)`}
                percent={topic.percent}
              />
            ))}
          </div>
        </section>
      )}

      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="font-display text-base font-semibold mb-4">{t('user.dashboard.recentSubmissions')}</h3>
        {recentSubmissions.length === 0 ? (
          <p className="text-neutral-500 text-sm">{t('user.dashboard.noSubmissionsYet')}</p>
        ) : (
          <div className="divide-y divide-neutral-800">
            {recentSubmissions.map((submission) => (
              <div key={submission.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:bg-neutral-800/30 -mx-2 px-2 rounded-lg transition-colors">
                <div className="min-w-0">
                  <p className="text-sm text-neutral-200 truncate">{submission.problemTitle}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{submission.language} · {new Date(submission.createdAt).toLocaleString()}</p>
                </div>
                <span
                  className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
                    submission.verdict === 'ACCEPTED'
                      ? 'bg-lime-400/10 text-lime-400'
                      : 'bg-red-400/10 text-red-400'
                  }`}
                >
                  {formatVerdict(submission.verdict)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

export default UserDashboard
