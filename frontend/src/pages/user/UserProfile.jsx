import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getProfile, updateProfile } from '../../services/userProfileService.js'
import { getMySubmissions, getAllSubmissions } from '../../services/submissionService.js'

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

const emptyForm = {
  name: '',
  mobileNumber: '',
  collegeName: '',
  degree: '',
  skills: '',
  githubLink: '',
  linkedinLink: '',
  bio: '',
}

function UserProfile() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email')

  const [profile, setProfile] = useState(null)
  const [problemsSolved, setProblemsSolved] = useState(0)
  const [rank, setRank] = useState('—')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  async function loadData() {
    if (!email) {
      setErrorMessage(t('user.profile.reloginToLoad'))
      setIsLoading(false)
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
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [email])

  function openEdit() {
    setFormData({
      name: profile?.name || '',
      mobileNumber: profile?.mobileNumber || '',
      collegeName: profile?.collegeName || '',
      degree: profile?.degree || '',
      skills: profile?.skills || '',
      githubLink: profile?.githubLink || '',
      linkedinLink: profile?.linkedinLink || '',
      bio: profile?.bio || '',
    })
    setSaveMessage('')
    setIsEditing(true)
  }

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave(event) {
    event.preventDefault()
    try {
      setIsSaving(true)
      const updated = await updateProfile({ email, ...formData })
      setProfile(updated)
      localStorage.setItem('name', updated.name) // keep header/sidebar in sync
      setIsEditing(false)
    } catch (error) {
      setSaveMessage(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const name = profile?.name || localStorage.getItem('name') || 'User'
  const role = profile?.role || localStorage.getItem('role') || 'USER'

  const detailFields = [
    { label: t('user.profile.mobileNumber'), value: profile?.mobileNumber },
    { label: t('user.profile.collegeName'), value: profile?.collegeName },
    { label: t('user.profile.degree'), value: profile?.degree },
    { label: t('user.profile.skills'), value: profile?.skills },
    { label: t('user.profile.github'), value: profile?.githubLink, isLink: true },
    { label: t('user.profile.linkedin'), value: profile?.linkedinLink, isLink: true },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">{t('common.profile')}</h2>
        {!isLoading && !errorMessage && (
          <button
            onClick={openEdit}
            className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium"
          >
            {t('user.profile.editProfile')}
          </button>
        )}
      </div>

      {errorMessage && <p className="text-yellow-400 text-sm mb-4">{errorMessage}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-lime-400 text-black flex items-center justify-center text-2xl font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-lg">{name}</p>
              <p className="text-neutral-500 text-sm">{role}</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-neutral-800 pb-2">
              <span className="text-neutral-400">{t('auth.email')}</span>
              <span>{profile?.email || email}</span>
            </div>
            <div className="flex justify-between border-b border-neutral-800 pb-2">
              <span className="text-neutral-400">{t('user.dashboard.problemsSolved')}</span>
              <span>{isLoading ? '...' : problemsSolved}</span>
            </div>
            <div className="flex justify-between border-b border-neutral-800 pb-2">
              <span className="text-neutral-400">{t('user.dashboard.currentRank')}</span>
              <span>{isLoading ? '...' : rank}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">{t('user.profile.memberSince')}</span>
              <span>
                {isLoading || !profile?.createdAt
                  ? '—'
                  : new Date(profile.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {!isLoading && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <p className="text-sm font-semibold text-neutral-300 mb-4">{t('user.profile.details')}</p>
            <div className="space-y-3 text-sm">
              {detailFields.map((field) => (
                <div key={field.label} className="flex justify-between gap-4">
                  <span className="text-neutral-400 shrink-0">{field.label}</span>
                  {field.value ? (
                    field.isLink ? (
                      <a
                        href={field.value}
                        target="_blank"
                        rel="noreferrer"
                        className="text-lime-400 hover:underline truncate"
                      >
                        {field.value}
                      </a>
                    ) : (
                      <span className="text-right truncate">{field.value}</span>
                    )
                  ) : (
                    <span className="text-neutral-600">{t('user.profile.notAdded')}</span>
                  )}
                </div>
              ))}

              {profile?.bio && (
                <div className="pt-2 border-t border-neutral-800">
                  <p className="text-neutral-400 mb-1">{t('user.profile.bio')}</p>
                  <p className="text-neutral-300 whitespace-pre-wrap">{profile.bio}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto"
          >
            <h3 className="text-white font-semibold mb-4">{t('user.profile.editProfile')}</h3>

            {saveMessage && (
              <p className="text-red-400 text-sm mb-3">{saveMessage}</p>
            )}

            <label className="block text-sm text-neutral-300 mb-1">{t('common.name')}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(event) => updateField('name', event.target.value)}
              required
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.profile.mobileNumber')}</label>
                <input
                  type="text"
                  value={formData.mobileNumber}
                  onChange={(event) => updateField('mobileNumber', event.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.profile.degree')}</label>
                <input
                  type="text"
                  value={formData.degree}
                  onChange={(event) => updateField('degree', event.target.value)}
                  placeholder="e.g. B.Tech CSE"
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <label className="block text-sm text-neutral-300 mb-1">{t('user.profile.collegeName')}</label>
            <input
              type="text"
              value={formData.collegeName}
              onChange={(event) => updateField('collegeName', event.target.value)}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">
              {t('user.profile.skills')} <span className="text-neutral-500">({t('user.profile.commaSeparated')})</span>
            </label>
            <input
              type="text"
              value={formData.skills}
              onChange={(event) => updateField('skills', event.target.value)}
              placeholder="e.g. Java, React, Spring Boot"
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.profile.githubLink')}</label>
                <input
                  type="url"
                  value={formData.githubLink}
                  onChange={(event) => updateField('githubLink', event.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.profile.linkedinLink')}</label>
                <input
                  type="url"
                  value={formData.linkedinLink}
                  onChange={(event) => updateField('linkedinLink', event.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <label className="block text-sm text-neutral-300 mb-1">{t('user.profile.bioAboutMe')}</label>
            <textarea
              value={formData.bio}
              onChange={(event) => updateField('bio', event.target.value)}
              rows={3}
              className="w-full mb-5 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium disabled:opacity-60"
              >
                {isSaving ? t('common.saving') : t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default UserProfile
