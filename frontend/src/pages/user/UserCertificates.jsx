import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getMySubmissions } from '../../services/submissionService.js'
import { getMyCertificates, claimCertificate } from '../../services/certificateService.js'
import { IconAward } from '../../components/Icons.jsx'

const MILESTONE_KEYS = [
  { key: 'FIRST_CODE', i18nKey: 'firstCode', required: 1 },
  { key: 'RISING_DEVELOPER', i18nKey: 'risingDeveloper', required: 10 },
  { key: 'ALGORITHM_PROFICIENCY', i18nKey: 'algorithmProficiency', required: 50 },
  { key: 'CENTURION', i18nKey: 'centurion', required: 100 },
]

function UserCertificates() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email') || ''
  const MILESTONES = MILESTONE_KEYS.map((m) => ({
    ...m,
    title: t(`user.certificates.milestones.${m.i18nKey}.title`),
    description: t(`user.certificates.milestones.${m.i18nKey}.description`),
  }))
  const name = localStorage.getItem('name') || ''

  const [solvedCount, setSolvedCount] = useState(0)
  const [certificates, setCertificates] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [claimingKey, setClaimingKey] = useState(null)
  const [previewCertificate, setPreviewCertificate] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [submissions, myCertificates] = await Promise.all([
          getMySubmissions(email),
          getMyCertificates(email),
        ])

        const solvedIds = new Set(
          submissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.problemId)
        )
        setSolvedCount(solvedIds.size)
        setCertificates(myCertificates)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    if (email) fetchData()
  }, [email])

  function getClaimedCertificate(milestoneKey) {
    return certificates.find((c) => c.milestoneKey === milestoneKey)
  }

  async function handleClaim(milestone) {
    setClaimingKey(milestone.key)
    setErrorMessage('')
    try {
      const created = await claimCertificate({
        email,
        name,
        milestoneKey: milestone.key,
        milestoneTitle: milestone.title,
        milestoneDescription: milestone.description,
        requiredSolved: milestone.required,
      })
      setCertificates((prev) => [created, ...prev])
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setClaimingKey(null)
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">{t('user.certificates.title')}</h1>
      <p className="text-neutral-400 text-sm mb-8">
        {t('user.certificates.subtitle')}
      </p>

      {errorMessage && (
        <div className="mb-6 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
          {errorMessage}
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <IconAward className="w-4 h-4 text-lime-400" />
        <h2 className="text-sm font-semibold tracking-wide uppercase text-neutral-300">
          {t('user.certificates.availableMilestones')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {MILESTONES.map((milestone) => {
          const claimed = getClaimedCertificate(milestone.key)
          const progress = Math.min(solvedCount, milestone.required)
          const progressPercent = (progress / milestone.required) * 100
          const isEligible = solvedCount >= milestone.required

          return (
            <div
              key={milestone.key}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${
                  isEligible ? 'bg-lime-400/15 text-lime-400' : 'bg-neutral-800 text-neutral-500'
                }`}>
                  <IconAward className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-white mb-1">{milestone.title}</h3>
                <p className="text-xs text-neutral-400 mb-4">{milestone.description}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-neutral-500 mb-1.5">
                  <span>{t('user.certificates.progressLine', { progress: isLoading ? '...' : progress, required: milestone.required })}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-neutral-800 mb-4 overflow-hidden">
                  <div
                    className="h-full bg-lime-400 rounded-full transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {claimed ? (
                  <span className="block text-center text-xs font-medium px-3 py-1.5 rounded-lg bg-lime-400/10 text-lime-400 border border-lime-400/30">
                    ✓ {t('user.certificates.claimed')}
                  </span>
                ) : (
                  <button
                    onClick={() => handleClaim(milestone)}
                    disabled={!isEligible || claimingKey === milestone.key}
                    className="w-full text-xs font-medium px-3 py-1.5 rounded-lg bg-lime-400 text-black
                               disabled:opacity-40 disabled:cursor-not-allowed hover:bg-lime-300 transition"
                  >
                    {claimingKey === milestone.key ? t('user.contests.claiming') : t('user.certificates.claimCredential')}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <IconAward className="w-4 h-4 text-lime-400" />
        <h2 className="text-sm font-semibold tracking-wide uppercase text-neutral-300">
          {t('user.certificates.yourClaimedCredentials', { count: certificates.length })}
        </h2>
      </div>

      {isLoading ? (
        <p className="text-neutral-500 text-sm">{t('common.loading')}</p>
      ) : certificates.length === 0 ? (
        <p className="text-neutral-500 text-sm">
          {t('user.certificates.noCredentialsYet')}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {certificates.map((certificate) => (
            <div
              key={certificate.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-display font-bold text-sm text-white">Codify<span className="text-lime-400">.in</span></span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 font-mono">
                  {certificate.verificationId}
                </span>
              </div>
              <h3 className="font-semibold text-white mb-1">{certificate.milestoneTitle}</h3>
              <p className="text-xs text-neutral-400 mb-4">{certificate.milestoneDescription}</p>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-neutral-500">
                  {t('user.certificates.issued')}: {new Date(certificate.issuedAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => setPreviewCertificate(certificate)}
                  className="text-xs font-medium text-lime-400 hover:underline"
                >
                  {t('user.certificates.inspectAndPrint')} ↗
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewCertificate && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 print:bg-white print:static">
          <div className="w-full max-w-3xl bg-neutral-950 border border-neutral-800 rounded-2xl p-6 print:border-0 print:p-0">
            <div className="flex items-center justify-between mb-4 print:hidden">
              <span className="flex items-center gap-2 text-sm font-semibold text-neutral-300">
                <IconAward className="w-4 h-4 text-lime-400" /> {t('user.certificates.officialRecord')}
              </span>
              <button
                onClick={() => setPreviewCertificate(null)}
                className="text-neutral-500 hover:text-white text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <div className="certificate-print-area bg-white rounded-lg p-2">
              <div className="border-2 border-black rounded-md px-14 py-8 text-center">
                <div className="border border-lime-500 rounded-md px-10 py-6">
                  <p className="font-display font-bold text-3xl mb-1 text-black">
                    Codify<span className="text-lime-600">.in</span>
                  </p>
                  <p className="text-[11px] tracking-widest text-neutral-500 mb-6">
                    {t('user.certificates.officialAdminRecord')}
                  </p>

                  <p className="text-xs text-neutral-500 mb-1">{t('user.certificates.issuedToCandidate')}</p>
                  <p className="text-lg font-bold text-black mb-1">{previewCertificate.userName}</p>
                  <p className="text-xs text-neutral-500 mb-6">({previewCertificate.userEmail})</p>

                  <p className="text-lime-600 font-bold text-base mb-2">{previewCertificate.milestoneTitle}</p>
                  <p className="text-xs text-neutral-600 mb-6 max-w-lg mx-auto">
                    {previewCertificate.milestoneDescription}
                  </p>

                  <div className="flex items-end justify-between text-[11px] text-neutral-500 border-t border-neutral-300 pt-4 mt-2 gap-6">
                    <div className="text-left">
                      <p>{t('user.certificates.dateClaimed')}</p>
                      <p className="text-black font-medium">
                        {new Date(previewCertificate.issuedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <img
                        src="https://cdn.phototourl.com/free/2026-07-25-53990b94-f159-46d7-880c-d837c767f0a8.png"
                        alt="Authorized signature"
                        className="h-10 mx-auto mb-1"
                      />
                      <p className="border-t border-neutral-300 pt-1">{t('user.certificates.authorizedSignature')}</p>
                    </div>
                    <div className="text-right">
                      <p>{t('user.certificates.verificationId')}</p>
                      <p className="text-black font-medium font-mono">{previewCertificate.verificationId}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4 print:hidden">
              <button
                onClick={handlePrint}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700 hover:bg-neutral-700 transition"
              >
                🖨 {t('user.certificates.printRecord')}
              </button>
              <button
                onClick={() => setPreviewCertificate(null)}
                className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-sm hover:bg-red-500 transition"
              >
                {t('user.certificates.closeWindow')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserCertificates
