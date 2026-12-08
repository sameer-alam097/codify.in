import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllSubmissions } from '../../services/submissionService.js'

function UserLeaderboard() {
  const { t } = useTranslation()
  const myEmail = localStorage.getItem('email')

  const [leaders, setLeaders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [scope, setScope] = useState('Global')

  useEffect(() => {
    async function loadData() {
      try {
        const allSubmissions = await getAllSubmissions()
        buildLeaderboard(allSubmissions)
      } catch (error) {
        // stay on empty state
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  function buildLeaderboard(allSubmissions, scopeFilter = 'Global') {
    let filtered = allSubmissions

    if (scopeFilter === 'Weekly') {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      filtered = allSubmissions.filter((s) => new Date(s.createdAt) >= weekAgo)
    }

    const dataByUser = {}

    filtered.forEach((submission) => {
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

    const ranked = Object.values(dataByUser)
      .map((entry) => ({ name: entry.name, email: entry.email, solved: entry.problemIds.size, points: entry.points }))
      .sort((a, b) => b.points - a.points)

    setLeaders(ranked)
  }

  async function handleScopeChange(newScope) {
    setScope(newScope)
    setIsLoading(true)
    try {
      const allSubmissions = await getAllSubmissions()
      buildLeaderboard(allSubmissions, newScope)
    } catch (error) {
      // ignore
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">{t('nav.leaderboard')}</h2>
        <div className="flex gap-2">
          {['Global', 'Weekly'].map((option) => (
            <button
              key={option}
              onClick={() => handleScopeChange(option)}
              className={
                scope === option
                  ? 'px-3 py-1.5 rounded-lg text-xs bg-lime-400 text-black font-semibold'
                  : 'px-3 py-1.5 rounded-lg text-xs bg-neutral-900 border border-neutral-800 text-neutral-300'
              }
            >
              {option === 'Global' ? t('nav.global') : t('nav.weekly')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        {isLoading && <p className="text-neutral-400 text-sm">{t('common.loading')}</p>}

        {!isLoading && leaders.length === 0 && (
          <p className="text-neutral-500 text-sm">{t('user.leaderboard.noOneSolvedYet')}</p>
        )}

        {!isLoading && leaders.length > 0 && (
          <>
            {leaders.length >= 2 && (
              <div className="grid grid-cols-3 gap-3 mb-6 items-end max-w-xl">
                <PodiumCard leader={leaders[1]} rank={2} height="h-10" myEmail={myEmail} />
                <PodiumCard leader={leaders[0]} rank={1} height="h-14" myEmail={myEmail} highlight />
                <PodiumCard leader={leaders[2]} rank={3} height="h-8" myEmail={myEmail} />
              </div>
            )}

            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-neutral-400 border-b border-neutral-800">
                  <th className="pb-2">{t('admin.common.rank')}</th>
                  <th className="pb-2">{t('common.name')}</th>
                  <th className="pb-2">{t('nav.solved')}</th>
                  <th className="pb-2">{t('admin.common.points')}</th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((leader, index) => (
                  <tr
                    key={leader.email}
                    className={`border-b border-neutral-800 last:border-b-0 ${
                      leader.email === myEmail ? 'bg-neutral-800/40' : ''
                    }`}
                  >
                    <td className="py-2 font-semibold text-lime-400">#{index + 1}</td>
                    <td className="py-2">
                      {leader.name} {leader.email === myEmail && <span className="text-xs text-neutral-500">({t('admin.admins.you')})</span>}
                    </td>
                    <td className="py-2 text-neutral-400">{leader.solved}</td>
                    <td className="py-2 text-neutral-400">{leader.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  )
}

function PodiumCard({ leader, rank, height, myEmail, highlight }) {
  const { t } = useTranslation()
  if (!leader) return <div />
  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'

  const cardStyle = highlight
    ? 'bg-lime-400/10 border-lime-400/40'
    : 'bg-neutral-800 border-neutral-800'

  const barStyle = highlight ? 'bg-lime-400/20' : 'bg-neutral-700'

  const pointsColor = highlight ? 'text-lime-400' : 'text-neutral-200'

  return (
    <div className={`rounded-xl p-3 text-center border ${cardStyle}`}>
      <p className="text-xl mb-0.5">{medal}</p>
      <p className="font-semibold text-xs mb-0.5 truncate">
        {leader.name} {leader.email === myEmail && <span className="text-[10px] text-neutral-500">({t('admin.admins.you')})</span>}
      </p>
      <p className={`text-base font-bold ${pointsColor}`}>{leader.points}</p>
      <p className="text-[10px] mb-2 text-neutral-500">{t('user.dashboard.solvedCount', { count: leader.solved })}</p>
      <div className={`${height} rounded-lg ${barStyle}`} />
    </div>
  )
}

export default UserLeaderboard
