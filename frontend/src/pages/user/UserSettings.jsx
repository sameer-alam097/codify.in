import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getProfile, changePassword } from '../../services/userProfileService.js'
import { getMySubmissions, getAllSubmissions } from '../../services/submissionService.js'
import { LANGUAGES } from '../../utils/languages.js'
import Select from '../../components/Select.jsx'
import { IconBell, IconCalendar, IconCheck, IconListChecks, IconLock, IconTrophy, IconUser } from '../../components/Icons.jsx'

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

function StatCard({ label, icon, value, delay }) {
  return (
    <div
      className="relative overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl p-5 stagger-fade"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-blue-400/5 blur-xl pointer-events-none" />
      <div className="flex items-center justify-between mb-2 relative">
        <p className="text-neutral-400 text-sm">{label}</p>
        <span className="w-8 h-8 rounded-lg bg-blue-400/10 text-blue-400 flex items-center justify-center shrink-0">
          {icon}
        </span>
      </div>
      <p className="font-display text-3xl font-bold gradient-text relative">{value}</p>
    </div>
  )
}

function CardTitle({ icon, children }) {
  return (
    <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
      <span className="text-blue-400">{icon}</span> {children}
    </h3>
  )
}

const inputClass =
  'w-full px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700 focus:outline-none focus:border-blue-400'

function UserSettingsPage() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email')

  const [profile, setProfile] = useState(null)
  const [problemsSolved, setProblemsSolved] = useState(0)
  const [rank, setRank] = useState('—')
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)

  const [language, setLanguage] = useState(localStorage.getItem('preferredLanguage') || 'Java')
  const [emailNotifications, setEmailNotifications] = useState(
    localStorage.getItem('emailNotifications') === 'true'
  )
  const [prefsSaved, setPrefsSaved] = useState(false)

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      if (!email) {
        setIsLoadingProfile(false)
        return
      }

      try {
        const [profileData, mySubmissions, allSubmissions] = await Promise.all([
          getProfile(email),
          getMySubmissions(email),
          getAllSubmissions(),
        ])

        setProfile(profileData)

        const solvedIds = new Set(
          mySubmissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.problemId)
        )
        setProblemsSolved(solvedIds.size)
        setRank(computeRank(allSubmissions, email))
      } catch (error) {
        // stay on default empty state
      } finally {
        setIsLoadingProfile(false)
      }
    }

    loadProfile()
  }, [email])

  function handleSavePreferences() {
    localStorage.setItem('preferredLanguage', language)
    localStorage.setItem('emailNotifications', String(emailNotifications))
    setPrefsSaved(true)
    setTimeout(() => setPrefsSaved(false), 2000)
  }

  async function handleChangePassword(event) {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (newPassword !== confirmPassword) {
      setPasswordError(t('user.settings.passwordMismatch'))
      return
    }

    if (!email) {
      setPasswordError(t('user.settings.reloginFirst'))
      return
    }

    try {
      setIsChangingPassword(true)
      await changePassword({ email, oldPassword, newPassword })
      setPasswordMessage(t('user.settings.passwordChangedSuccess'))
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setIsChangingPassword(false)
    }
  }

  const name = profile?.name || localStorage.getItem('name') || 'User'
  const role = profile?.role || localStorage.getItem('role') || 'USER'
  const memberSince =
    isLoadingProfile || !profile?.createdAt ? '—' : new Date(profile.createdAt).toLocaleDateString()

  return (
    <div>

      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold">
          <span className="gradient-text">{t('nav.settings')}</span>
        </h2>
        <p className="text-neutral-500 text-sm mt-1">
          {t('user.settings.subtitle', { defaultValue: 'Manage your account, preferences and password.' })}
        </p>
      </div>

      {/* Row 1: quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label={t('user.dashboard.problemsSolved')}
          icon={<IconListChecks className="w-4 h-4" />}
          value={isLoadingProfile ? '...' : problemsSolved}
          delay={0}
        />
        <StatCard
          label={t('user.dashboard.currentRank')}
          icon={<IconTrophy className="w-4 h-4" />}
          value={isLoadingProfile ? '...' : rank}
          delay={60}
        />
        <StatCard
          label={t('user.profile.memberSince')}
          icon={<IconCalendar className="w-4 h-4" />}
          value={memberSince}
          delay={120}
        />
      </div>

      {/* Row 2: account, preferences, password */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <CardTitle icon={<IconUser className="w-4 h-4" />}>
            {t('user.settings.account', { defaultValue: 'Account' })}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-400 text-black flex items-center justify-center text-xl font-bold shrink-0">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate">{name}</p>
              <p className="text-neutral-500 text-xs truncate">{profile?.email || email}</p>
            </div>
          </div>
          <div className="mt-5 flex justify-between items-center text-sm border-t border-neutral-800 pt-4">
            <span className="text-neutral-400">{t('admin.common.role')}</span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-400/10 text-blue-400">{role}</span>
          </div>
        </section>

        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col">
          <CardTitle icon={<IconBell className="w-4 h-4" />}>
            {t('user.settings.preferences', { defaultValue: 'Preferences' })}
          </CardTitle>

          <div className="space-y-5 flex-1">
            <div>
              <label className="block text-sm text-neutral-300 mb-1">{t('user.settings.preferredLanguage')}</label>
              <Select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className={inputClass}
              >
                {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">{t('user.settings.emailNotifications')}</span>
              <button
                type="button"
                role="switch"
                aria-checked={emailNotifications}
                aria-label={t('user.settings.emailNotifications')}
                onClick={() => setEmailNotifications(!emailNotifications)}
                className={`w-10 h-5 rounded-full flex items-center px-0.5 transition ${
                  emailNotifications ? 'bg-blue-400 justify-end' : 'bg-neutral-800 justify-start'
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${emailNotifications ? 'bg-black' : 'bg-neutral-600'}`} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSavePreferences}
            className="mt-5 w-full px-4 py-2 rounded-lg bg-blue-400 text-black text-sm font-medium"
          >
            {prefsSaved ? <span className="inline-flex items-center gap-1.5">{t('user.settings.saved')} <IconCheck className="w-3.5 h-3.5" /></span> : t('user.settings.savePreferences')}
          </button>
        </section>

        <form
          onSubmit={handleChangePassword}
          className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col gap-3"
        >
          <CardTitle icon={<IconLock className="w-4 h-4" />}>{t('user.settings.changePassword')}</CardTitle>

          {passwordError && <p className="text-red-400 text-xs">{passwordError}</p>}
          {passwordMessage && <p className="text-blue-400 text-xs">{passwordMessage}</p>}

          <input
            type="password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
            placeholder={t('user.settings.currentPassword')}
            autoComplete="current-password"
            required
            className={inputClass}
          />
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder={t('user.settings.newPasswordPlaceholder')}
            autoComplete="new-password"
            required
            minLength={6}
            className={inputClass}
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder={t('user.settings.confirmNewPasswordPlaceholder')}
            autoComplete="new-password"
            required
            minLength={6}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={isChangingPassword}
            className="mt-2 w-full px-4 py-2 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700 disabled:opacity-60"
          >
            {isChangingPassword ? t('user.settings.changingEllipsis') : t('user.settings.changePassword')}
          </button>
        </form>

      </div>
    </div>
  )
}

export default UserSettingsPage
