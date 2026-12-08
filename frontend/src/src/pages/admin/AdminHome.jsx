import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllUsers } from '../../services/adminService.js'
import { getAllProblems } from '../../services/problemService.js'
import { getAllSubmissions } from '../../services/submissionService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'
import { IconUsers, IconFileText, IconFolder } from '../../components/Icons.jsx'

function AdminHome() {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [problems, setProblems] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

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
    }

    fetchData()
  }, [])

  // Only count users with role USER, not admins
  const onlyUsers = users.filter((user) => user.role === 'USER')

  // Combine recent users + recent submissions into one activity feed
  const userActivity = onlyUsers.map((user) => ({
    type: 'user',
    text: t('admin.home.userRegistered', { name: user.name }),
    date: user.createdAt,
  }))

  const submissionActivity = submissions.map((submission) => ({
    type: 'submission',
    text: t('admin.home.userSubmitted', {
      name: submission.userName,
      problem: submission.problemTitle,
      verdict: formatVerdict(submission.verdict),
    }),
    date: submission.createdAt,
  }))

  const recentActivity = [...userActivity, ...submissionActivity]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6)

  const statCards = [
    { label: t('admin.home.totalUsers'), value: onlyUsers.length, icon: <IconUsers className="w-5 h-5" /> },
    { label: t('admin.home.totalSubmissions'), value: submissions.length, icon: <IconFileText className="w-5 h-5" /> },
    { label: t('admin.home.totalProblems'), value: problems.length, icon: <IconFolder className="w-5 h-5" /> },
  ]

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-6">{t('admin.home.overview')}</h2>

      {errorMessage && (
        <p className="text-red-400 text-sm mb-4">{errorMessage}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-neutral-400 text-sm">{stat.label}</p>
              <span className="w-8 h-8 rounded-lg bg-lime-400/10 text-lime-400 flex items-center justify-center">
                {stat.icon}
              </span>
            </div>
            <p className="font-display text-3xl font-bold">
              {isLoading ? '...' : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="font-display text-base font-semibold mb-4">{t('admin.home.recentActivity')}</h3>

        {isLoading && (
          <p className="text-neutral-400 text-sm">{t('common.loading')}</p>
        )}

        {!isLoading && recentActivity.length === 0 && (
          <p className="text-neutral-500 text-sm">{t('admin.home.noActivityYet')}</p>
        )}

        <ul className="space-y-3">
          {recentActivity.map((activity, index) => (
            <li
              key={index}
              className="flex items-center gap-3 border-b border-neutral-800 pb-3 last:border-b-0 last:pb-0"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${
                activity.type === 'submission' ? 'bg-lime-400' : 'bg-blue-400'
              }`} />
              <span className="text-sm text-neutral-200 flex-1">
                {activity.text}
              </span>
              <span className="text-xs text-neutral-500 shrink-0">
                {new Date(activity.date).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-neutral-500 text-xs mt-6">
        {t('admin.home.sidebarHint')}
      </p>
    </div>
  )
}

export default AdminHome
