import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getMySubmissions } from '../../services/submissionService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'

function verdictColor(verdict) {
  return verdict === 'ACCEPTED' ? 'text-lime-400' : 'text-red-400'
}

function paramToFilter(verdictParam) {
  if (verdictParam === 'accepted') return 'Accepted'
  if (verdictParam === 'failed') return 'Failed'
  return 'All'
}

function UserSubmissions() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const verdictParam = searchParams.get('verdict')

  const [submissions, setSubmissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [filter, setFilter] = useState(paramToFilter(verdictParam))

  // Keep filter in sync when sidebar link (?verdict=accepted/failed) changes
  useEffect(() => {
    setFilter(paramToFilter(verdictParam))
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
        const data = await getMySubmissions(email)
        setSubmissions(data)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadSubmissions()
  }, [])

  const filteredSubmissions =
    filter === 'All'
      ? submissions
      : filter === 'Accepted'
        ? submissions.filter((s) => s.verdict === 'ACCEPTED')
        : submissions.filter((s) => s.verdict !== 'ACCEPTED')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">{t('nav.mySubmissions')}</h2>

        <div className="flex gap-2">
          {['All', 'Accepted', 'Failed'].map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={
                filter === option
                  ? 'px-3 py-1.5 rounded-lg text-xs bg-lime-400 text-black font-semibold'
                  : 'px-3 py-1.5 rounded-lg text-xs bg-neutral-900 border border-neutral-800 text-neutral-300'
              }
            >
              {option === 'All' ? t('user.submissions.all') : option === 'Accepted' ? t('nav.accepted') : t('nav.failed')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        {isLoading && <p className="text-neutral-400 text-sm">{t('common.loading')}</p>}
        {errorMessage && <p className="text-red-400 text-sm">{errorMessage}</p>}

        {!isLoading && !errorMessage && filteredSubmissions.length === 0 && (
          <p className="text-neutral-500 text-sm">
            {t('user.dashboard.noSubmissionsYet')}
          </p>
        )}

        {!isLoading && filteredSubmissions.length > 0 && (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="pb-2">{t('admin.common.problem')}</th>
                <th className="pb-2">{t('admin.common.verdict')}</th>
                <th className="pb-2">{t('admin.common.language')}</th>
                <th className="pb-2">{t('admin.common.date')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.map((submission) => (
                <tr key={submission.id} className="border-b border-neutral-800 last:border-b-0">
                  <td className="py-2">{submission.problemTitle}</td>
                  <td className={`py-2 font-medium ${verdictColor(submission.verdict)}`}>
                    {formatVerdict(submission.verdict)}
                  </td>
                  <td className="py-2 text-neutral-400">{submission.language}</td>
                  <td className="py-2 text-neutral-500 text-xs">
                    {new Date(submission.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default UserSubmissions
