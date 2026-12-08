import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getProfile, changePassword } from '../../services/userProfileService.js'
import { getMySubmissions, getAllSubmissions } from '../../services/submissionService.js'
import { LANGUAGES } from '../../utils/languages.js'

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

function UserSettings() {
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

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">{t('nav.settings')}</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">

        {/* Left column: Profile Info + Preferences */}
        <div className="space-y-6">

          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-full bg-lime-400 text-black flex items-center justify-center text-xl font-bold">
                {name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold">{name}</p>
                <p className="text-neutral-500 text-xs">{profile?.email || email}</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">{t('admin.common.role')}</span>
                <span>{role}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">{t('user.dashboard.problemsSolved')}</span>
                <span>{isLoadingProfile ? '...' : problemsSolved}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">{t('user.dashboard.currentRank')}</span>
                <span>{isLoadingProfile ? '...' : rank}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">{t('user.profile.memberSince')}</span>
                <span>
                  {isLoadingProfile || !profile?.createdAt
                    ? '—'
                    : new Date(profile.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-5">

            <div>
              <label className="block text-sm text-neutral-300 mb-1">{t('user.settings.preferredLanguage')}</label>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                           border border-neutral-700 focus:outline-none focus:border-lime-400"
              >
                {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-300">{t('user.settings.emailNotifications')}</span>
              <button
                onClick={() => setEmailNotifications(!emailNotifications)}
                className={`w-10 h-5 rounded-full flex items-center px-0.5 transition ${
                  emailNotifications ? 'bg-lime-400 justify-end' : 'bg-neutral-800 justify-start'
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${emailNotifications ? 'bg-black' : 'bg-neutral-600'}`} />
              </button>
            </div>

            <button
              onClick={handleSavePreferences}
              className="w-full px-4 py-2 rounded-lg bg-lime-400 text-black text-sm font-medium"
            >
              {prefsSaved ? `${t('user.settings.saved')} ✓` : t('user.settings.savePreferences')}
            </button>
          </div>
        </div>

        {/* Right column: Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4 h-fit"
        >
          <h3 className="text-sm font-semibold text-neutral-200">{t('user.settings.changePassword')}</h3>

          {passwordError && (
            <p className="text-red-400 text-xs">{passwordError}</p>
          )}
          {passwordMessage && (
            <p className="text-lime-400 text-xs">{passwordMessage}</p>
          )}

          <input
            type="password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
            placeholder={t('user.settings.currentPassword')}
            required
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white text-sm
                       border border-neutral-700 focus:outline-none focus:border-lime-400"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder={t('user.settings.newPasswordPlaceholder')}
            required
            minLength={6}
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white text-sm
                       border border-neutral-700 focus:outline-none focus:border-lime-400"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder={t('user.settings.confirmNewPasswordPlaceholder')}
            required
            minLength={6}
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white text-sm
                       border border-neutral-700 focus:outline-none focus:border-lime-400"
          />

          <button
            type="submit"
            disabled={isChangingPassword}
            className="w-full px-4 py-2 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700 disabled:opacity-60"
          >
            {isChangingPassword ? t('user.settings.changingEllipsis') : t('user.settings.changePassword')}
          </button>
        </form>

      </div>
    </div>
  )
}

export default UserSettings
