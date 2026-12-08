import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getMySubmissions } from '../../services/submissionService.js'
import { getMyCertificates, claimCertificate } from '../../services/certificateService.js'
import { IconAward, IconCheck, IconFlag, IconListChecks, IconLock, IconPrinter, IconX } from '../../components/Icons.jsx'

const MILESTONE_KEYS = [
  { key: 'FIRST_CODE', i18nKey: 'firstCode', required: 1 },
  { key: 'RISING_DEVELOPER', i18nKey: 'risingDeveloper', required: 10 },
  { key: 'ALGORITHM_PROFICIENCY', i18nKey: 'algorithmProficiency', required: 50 },
  { key: 'CENTURION', i18nKey: 'centurion', required: 100 },
]

// One colour per milestone (full class names so Tailwind can see them)
const TONES = {
  FIRST_CODE: { icon: 'bg-blue-400/15 text-blue-400', bar: 'bg-blue-400', top: 'bg-blue-400', hover: 'hover:border-blue-400/40' },
  RISING_DEVELOPER: { icon: 'bg-sky-400/15 text-sky-500', bar: 'bg-sky-400', top: 'bg-sky-400', hover: 'hover:border-sky-400/40' },
  ALGORITHM_PROFICIENCY: { icon: 'bg-purple-400/15 text-purple-500', bar: 'bg-purple-400', top: 'bg-purple-400', hover: 'hover:border-purple-400/40' },
  CENTURION: { icon: 'bg-yellow-400/15 text-yellow-500', bar: 'bg-yellow-400', top: 'bg-yellow-400', hover: 'hover:border-yellow-400/40' },
}
const FALLBACK_TONE = TONES.FIRST_CODE
const LOCKED_ICON = 'bg-neutral-800 text-neutral-500'

function StatCard({ label, icon, value, sub, color, delay, children }) {
  return (
    <div
      className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl p-5 stagger-fade"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-blue-400/5 blur-xl pointer-events-none" />
      <div className="flex items-center justify-between mb-2 relative">
        <p className="text-neutral-400 text-sm">{label}</p>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color}`}>{icon}</span>
      </div>
      <p className="font-display text-3xl font-bold gradient-text relative">{value}</p>
      {sub && <p className="text-xs text-neutral-500 mt-1 relative">{sub}</p>}
      {children}
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <h3 className="font-display text-base font-semibold flex items-center gap-2 mt-8 mb-4">
      <IconAward className="w-4 h-4 text-blue-400" /> {children}
    </h3>
  )
}

function UserCertificatesPage() {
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
    else setIsLoading(false)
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

  const readyToClaim = MILESTONES.filter((m) => !getClaimedCertificate(m.key) && solvedCount >= m.required).length
  const nextMilestone = MILESTONES.find((m) => solvedCount < m.required)
  const nextPercent = nextMilestone ? Math.round((solvedCount / nextMilestone.required) * 100) : 100
  const dash = isLoading ? '...' : null

  return (
    <div>

      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold">
          <span className="gradient-text">{t('user.certificates.title')}</span>
        </h2>
        <p className="text-neutral-500 text-sm mt-1">{t('user.certificates.subtitle')}</p>
      </div>

      {errorMessage && (
        <div className="mb-6 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
          {errorMessage}
        </div>
      )}

      {/* Top row: 4 stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={t('user.dashboard.problemsSolved')}
          icon={<IconListChecks className="w-4 h-4" />}
          color="bg-blue-400/10 text-blue-400"
          value={dash ?? solvedCount}
          sub={t('user.certificates.countsTowardAll', { defaultValue: 'Counts toward every milestone' })}
          delay={0}
        />
        <StatCard
          label={t('user.certificates.credentialsClaimed', { defaultValue: 'Credentials claimed' })}
          icon={<IconAward className="w-4 h-4" />}
          color="bg-yellow-400/10 text-yellow-500"
          value={dash ?? certificates.length}
          sub={t('user.certificates.outOfMilestones', { defaultValue: 'Out of {{count}} milestones', count: MILESTONES.length })}
          delay={60}
        />
        <StatCard
          label={t('user.certificates.readyToClaim', { defaultValue: 'Ready to claim' })}
          icon={<IconAward className="w-4 h-4" />}
          color="bg-sky-400/10 text-sky-500"
          value={dash ?? readyToClaim}
          sub={readyToClaim > 0
            ? t('user.certificates.claimBelow', { defaultValue: 'Claim them below' })
            : t('user.certificates.nothingWaiting', { defaultValue: 'Nothing waiting right now' })}
          delay={120}
        />
        <StatCard
          label={t('user.certificates.nextMilestone', { defaultValue: 'Next milestone' })}
          icon={<IconFlag className="w-4 h-4" />}
          color="bg-purple-400/10 text-purple-500"
          value={dash ?? (nextMilestone
            ? t('user.certificates.toGo', { defaultValue: '{{count}} to go', count: nextMilestone.required - solvedCount })
            : t('user.certificates.allDone', { defaultValue: 'All done' }))}
          sub={nextMilestone
            ? nextMilestone.title.replace('Codify ', '')
            : t('user.certificates.haveEvery', { defaultValue: 'You have every milestone' })}
          delay={180}
        >
          <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden mt-2 relative">
            <div className="h-full rounded-full bg-purple-400" style={{ width: `${isLoading ? 0 : nextPercent}%` }} />
          </div>
        </StatCard>
      </div>

      {/* Milestones */}
      <SectionTitle>{t('user.certificates.availableMilestones')}</SectionTitle>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MILESTONES.map((milestone) => {
          const claimed = getClaimedCertificate(milestone.key)
          const tone = TONES[milestone.key] || FALLBACK_TONE
          const progress = Math.min(solvedCount, milestone.required)
          const progressPercent = (progress / milestone.required) * 100
          const isEligible = solvedCount >= milestone.required

          return (
            <div
              key={milestone.key}
              className={`bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between transition ${tone.hover}`}
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${isEligible ? tone.icon : LOCKED_ICON}`}>
                    {isEligible ? <IconAward className="w-4 h-4" /> : <IconLock className="w-4 h-4" />}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-neutral-500 border border-neutral-700 rounded px-2 py-0.5">
                    {t('user.certificates.requiredSolved', { defaultValue: '{{count}} solved', count: milestone.required })}
                  </span>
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
                    className={`h-full rounded-full transition-all ${tone.bar}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {claimed ? (
                  <span className="block text-center text-xs font-medium px-3 py-2 rounded-lg bg-blue-400/10 text-blue-400 border border-blue-400/30">
                    <IconCheck className="w-3.5 h-3.5 inline -mt-0.5" /> {t('user.certificates.claimed')}
                  </span>
                ) : (
                  <button
                    onClick={() => handleClaim(milestone)}
                    disabled={!isEligible || claimingKey === milestone.key}
                    className="w-full text-xs font-medium px-3 py-2 rounded-lg bg-blue-400 text-black
                               disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-300 transition"
                  >
                    {claimingKey === milestone.key ? t('user.certificates.claiming') : t('user.certificates.claimCredential')}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Claimed credentials */}
      <SectionTitle>{t('user.certificates.yourClaimedCredentials', { count: certificates.length })}</SectionTitle>

      {isLoading ? (
        <p className="text-neutral-500 text-sm">{t('common.loading')}</p>
      ) : certificates.length === 0 ? (
        <div className="border border-dashed border-neutral-700 rounded-2xl p-7 text-center text-neutral-500 text-sm">
          {t('user.certificates.noCredentialsYet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {certificates.map((certificate) => {
            const tone = TONES[certificate.milestoneKey] || FALLBACK_TONE
            return (
              <div
                key={certificate.id}
                className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex flex-col gap-3"
              >
                <div className={`absolute inset-x-0 top-0 h-[3px] ${tone.top}`} />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm text-white">Codify<span className="text-blue-400">.in</span></span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 font-mono">
                    {certificate.verificationId}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">{certificate.milestoneTitle}</h3>
                  <p className="text-xs text-neutral-400">{certificate.milestoneDescription}</p>
                </div>
                <div className="flex items-center justify-between mt-auto pt-1">
                  <span className="text-[11px] text-neutral-500">
                    {t('user.certificates.issued')}: {new Date(certificate.issuedAt).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => setPreviewCertificate(certificate)}
                    className="text-xs font-medium text-blue-400 hover:underline"
                  >
                    {t('user.certificates.inspectAndPrint')} ↗
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {previewCertificate && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 print:bg-white print:static">
          <div className="w-full max-w-3xl max-h-full overflow-auto bg-neutral-950 border border-neutral-800 rounded-2xl p-6 print:border-0 print:p-0">
            <div className="flex items-center justify-between mb-4 print:hidden">
              <span className="flex items-center gap-2 text-sm font-semibold text-neutral-300">
                <IconAward className="w-4 h-4 text-blue-400" /> {t('user.certificates.officialRecord')}
              </span>
              <button
                onClick={() => setPreviewCertificate(null)}
                className="text-neutral-500 hover:text-white text-lg leading-none"
                aria-label={t('user.certificates.closeWindow')}
              >
                <IconX className="w-4 h-4" />
              </button>
            </div>

            <div className="certificate-print-area bg-white rounded-lg p-2">
              <div className="border-2 border-black rounded-md px-6 sm:px-14 py-8 text-center">
                <div className="border border-blue-500 rounded-md px-4 sm:px-10 py-6">
                  <p className="font-display font-bold text-3xl mb-1 text-black">
                    Codify<span className="text-blue-600">.in</span>
                  </p>
                  <p className="text-[11px] tracking-widest text-neutral-500 mb-6">
                    {t('user.certificates.officialAdminRecord')}
                  </p>

                  <p className="text-xs text-neutral-500 mb-1">{t('user.certificates.issuedToCandidate')}</p>
                  <p className="text-lg font-bold text-black mb-1">{previewCertificate.userName}</p>
                  <p className="text-xs text-neutral-500 mb-6">({previewCertificate.userEmail})</p>

                  <p className="text-blue-600 font-bold text-base mb-2">{previewCertificate.milestoneTitle}</p>
                  <p className="text-xs text-neutral-600 mb-6 max-w-lg mx-auto">
                    {previewCertificate.milestoneDescription}
                  </p>

                  <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between text-[11px] text-neutral-500 border-t border-neutral-300 pt-4 mt-2 gap-4 sm:gap-6">
                    <div className="sm:text-left">
                      <p>{t('user.certificates.dateClaimed')}</p>
                      <p className="text-black font-medium">
                        {new Date(previewCertificate.issuedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <img
                        src="/signature.png"
                        alt="Authorized signature"
                        className="h-10 mx-auto mb-1"
                      />
                      <p className="border-t border-neutral-300 pt-1">{t('user.certificates.authorizedSignature')}</p>
                    </div>
                    <div className="sm:text-right">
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
                <span className="inline-flex items-center gap-1.5"><IconPrinter className="w-4 h-4" /> {t('user.certificates.printRecord')}</span>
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

export default UserCertificatesPage
