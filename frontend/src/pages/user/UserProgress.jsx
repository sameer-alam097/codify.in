import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllProblems } from '../../services/problemService.js'
import { getMySubmissions } from '../../services/submissionService.js'

function UserProgress() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email')

  const [problems, setProblems] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!email) {
        setIsLoading(false)
        return
      }

      try {
        const [allProblems, mySubmissions] = await Promise.all([
          getAllProblems(),
          getMySubmissions(email),
        ])
        setProblems(allProblems)
        setSubmissions(mySubmissions)
      } catch (error) {
        // stay on empty state
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [email])

  const solvedProblemIds = new Set(
    submissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.problemId)
  )

  const topics = [...new Set(problems.map((p) => p.topic))]

  const topicProgress = topics.map((topic) => {
    const problemsInTopic = problems.filter((p) => p.topic === topic)
    const solvedInTopic = problemsInTopic.filter((p) => solvedProblemIds.has(p.id))
    const percent = problemsInTopic.length === 0
      ? 0
      : Math.round((solvedInTopic.length / problemsInTopic.length) * 100)
    return { name: topic, percent, solved: solvedInTopic.length, total: problemsInTopic.length }
  })

  const overallPercent = problems.length === 0
    ? 0
    : Math.round((solvedProblemIds.size / problems.length) * 100)

  const sortedByPercent = [...topicProgress].sort((a, b) => a.percent - b.percent)
  const weakTopic = sortedByPercent.length > 0 ? sortedByPercent[0].name : '—'
  const strongTopic = sortedByPercent.length > 0 ? sortedByPercent[sortedByPercent.length - 1].name : '—'

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">{t('user.progress.title')}</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">{t('user.progress.overallProgress')}</p>
          <p className="text-3xl font-bold mt-1">{isLoading ? '...' : `${overallPercent}%`}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">{t('user.progress.weakTopic')}</p>
          <p className="text-lg font-bold mt-1 text-neutral-300">{isLoading ? '...' : weakTopic}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">{t('user.progress.strongTopic')}</p>
          <p className="text-lg font-bold mt-1 text-neutral-300">{isLoading ? '...' : strongTopic}</p>
        </div>
      </div>

      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold mb-4">{t('user.dashboard.topicWiseProgress')}</h3>

        {isLoading && <p className="text-neutral-400 text-sm">{t('common.loading')}</p>}

        {!isLoading && topicProgress.length === 0 && (
          <p className="text-neutral-500 text-sm">{t('user.progress.noProblemsAvailableYet')}</p>
        )}

        <div className="space-y-3">
          {topicProgress.map((topic) => (
            <div key={topic.name}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-neutral-300">{topic.name}</span>
                <span className="text-neutral-400">{topic.solved}/{topic.total} ({topic.percent}%)</span>
              </div>
              <div className="w-full bg-neutral-800 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-lime-400"
                  style={{ width: `${topic.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default UserProgress
