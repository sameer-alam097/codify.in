import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllSubmissions } from '../../services/submissionService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'

function AdminSubmissions() {
  const { t } = useTranslation()
  const [submissions, setSubmissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function loadSubmissions() {
      try {
        const data = await getAllSubmissions()
        setSubmissions([...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadSubmissions()
  }, [])

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">{t('admin.submissions.title')}</h2>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        {isLoading && <p className="text-neutral-400 text-sm">{t('common.loading')}</p>}
        {errorMessage && <p className="text-red-400 text-sm">{errorMessage}</p>}

        {!isLoading && !errorMessage && submissions.length === 0 && (
          <p className="text-neutral-500 text-sm">{t('admin.submissions.noSubmissionsYet')}</p>
        )}

        {!isLoading && submissions.length > 0 && (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="pb-2">{t('admin.common.user')}</th>
                <th className="pb-2">{t('admin.common.problem')}</th>
                <th className="pb-2">{t('admin.common.verdict')}</th>
                <th className="pb-2">{t('admin.common.language')}</th>
                <th className="pb-2">{t('admin.common.date')}</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id} className="border-b border-neutral-800 last:border-b-0">
                  <td className="py-2">{submission.userName}</td>
                  <td className="py-2 text-neutral-400">{submission.problemTitle}</td>
                  <td className="py-2">
                    <span
                      className={
                        submission.verdict === 'ACCEPTED' ? 'text-lime-400' : 'text-red-400'
                      }
                    >
                      {formatVerdict(submission.verdict)}
                    </span>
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

export default AdminSubmissions
