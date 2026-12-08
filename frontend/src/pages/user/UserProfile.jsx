import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getProfile, updateProfile } from '../../services/userProfileService.js'
import { getMySubmissions, getAllSubmissions } from '../../services/submissionService.js'
import Select from '../../components/Select.jsx'
import Avatar from '../../components/Avatar.jsx'
import AvatarPicker from '../../components/AvatarPicker.jsx'
import { setCachedAvatar } from '../../utils/avatarCache.js'
import {
  IconListChecks,
  IconTrophy,
  IconBarChart,
  IconFlame,
  IconPencil,
  IconCheck,
  IconCalendar,
  IconUser,
  IconShield,
} from '../../components/Icons.jsx'
import { IconX } from '../../components/Icons.jsx'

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

function computeCurrentStreak(submissions) {
  const daySet = new Set(submissions.map((s) => new Date(s.createdAt).toDateString()))
  let current = 0
  const cursor = new Date()
  while (daySet.has(cursor.toDateString())) {
    current += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return current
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

const DEGREES = ['B.Tech', 'B.E.', 'BCA', 'MCA', 'M.Tech', 'B.Sc', 'Other']

// Fields counted for "profile strength": [key, label shown when missing, element id to focus]
const STRENGTH_FIELDS = [
  ['mobileNumber', 'Add your mobile number', 'pf-mobileNumber'],
  ['collegeName', 'Add your college', 'pf-collegeName'],
  ['degree', 'Choose your degree', 'pf-degree'],
  ['skills', 'List your skills', 'pf-skills'],
  ['githubLink', 'Link your GitHub', 'pf-githubLink'],
  ['linkedinLink', 'Link your LinkedIn', 'pf-linkedinLink'],
  ['bio', 'Write a short bio', 'pf-bio'],
]

const SKILL_STYLES = [
  'bg-blue-400/10 text-blue-400',
  'bg-sky-400/10 text-sky-400',
  'bg-purple-400/10 text-purple-400',
  'bg-yellow-400/10 text-yellow-400',
  'bg-red-400/10 text-red-400',
]

const ACCENTS = {
  lime: 'bg-blue-400/10 text-blue-400',
  yellow: 'bg-yellow-400/10 text-yellow-400',
  sky: 'bg-sky-400/10 text-sky-400',
  red: 'bg-red-400/10 text-red-400',
}

const inputCls =
  'w-full px-3 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700 placeholder-neutral-500 focus:outline-none focus:border-blue-400'

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>{label}</span>
        <span className={`w-[30px] h-[30px] rounded-[9px] flex items-center justify-center ${ACCENTS[accent]}`}>{icon}</span>
      </div>
      <p className="font-display text-3xl font-bold mt-2.5 leading-tight">{value}</p>
      <p className="text-xs text-neutral-500">{sub}</p>
    </div>
  )
}

function Detail({ label, icon, children }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs text-neutral-500 mb-0.5">
        <span className="text-sky-400">{icon}</span>
        {label}
      </p>
      <div className="text-sm break-words">{children}</div>
    </div>
  )
}

function StrengthRing({ percent }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  return (
    <svg viewBox="0 0 130 130" className="w-[130px] h-[130px]" role="img" aria-label={`Profile ${percent}% complete`}>
      <circle cx="65" cy="65" r={radius} fill="none" strokeWidth="10" stroke="rgba(148,163,184,.25)" />
      <circle
        cx="65"
        cy="65"
        r={radius}
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
        strokeDasharray={`${(percent / 100) * circumference} ${circumference}`}
        className="stroke-purple-400"
      />
      <text x="65" y="68" textAnchor="middle" className="fill-current" style={{ font: '700 26px Inter, sans-serif' }}>
        {percent}%
      </text>
      <text x="65" y="86" textAnchor="middle" className="fill-neutral-500" style={{ font: '11px Inter, sans-serif' }}>
        complete
      </text>
    </svg>
  )
}

function UserProfilePage() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email')

  const [profile, setProfile] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [problemsSolved, setProblemsSolved] = useState(0)
  const [rank, setRank] = useState('—')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [toast, setToast] = useState('')
  const [isPickingAvatar, setIsPickingAvatar] = useState(false)
  const toastTimer = useRef(null)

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
      setSubmissions(mySubmissions)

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // Close the edit modal with Escape (unless a dropdown is open)
  useEffect(() => {
    if (!isEditing) return undefined
    function onKey(event) {
      if (event.key === 'Escape' && !document.querySelector('[role="listbox"]')) setIsEditing(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isEditing])

  function showToast(message) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  function openEdit(focusId) {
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
    setTimeout(() => document.getElementById(focusId && focusId !== 'pf-degree' ? focusId : 'pf-name')?.focus(), 50)
  }

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function validate() {
    if (formData.name.trim().length < 2) return 'Please enter your name (at least 2 characters).'
    if (formData.mobileNumber.trim() && !/^[+0-9\s-]{7,16}$/.test(formData.mobileNumber.trim())) {
      return 'Mobile number looks invalid.'
    }
    if (formData.githubLink.trim() && !/^https?:\/\//i.test(formData.githubLink.trim())) {
      return 'GitHub link must start with http:// or https://'
    }
    if (formData.linkedinLink.trim() && !/^https?:\/\//i.test(formData.linkedinLink.trim())) {
      return 'LinkedIn link must start with http:// or https://'
    }
    return ''
  }

  async function handleSave(event) {
    event.preventDefault()
    const problem = validate()
    if (problem) {
      setSaveMessage(problem)
      return
    }
    try {
      setIsSaving(true)
      const updated = await updateProfile({ email, ...formData })
      setProfile(updated)
      localStorage.setItem('name', updated.name) // keep header/sidebar in sync
      setIsEditing(false)
      showToast('Profile updated')
    } catch (error) {
      setSaveMessage(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  function handleAvatarSaved(avatar) {
    setProfile((prev) => ({ ...prev, avatarId: avatar ? avatar.id : null, avatarUrl: avatar ? avatar.url : null }))
    setCachedAvatar(email, avatar ? avatar.url : '')
    setIsPickingAvatar(false)
    showToast(avatar ? 'Avatar updated' : 'Using your initial')
  }

  const name = profile?.name || localStorage.getItem('name') || 'User'
  const role = profile?.role || localStorage.getItem('role') || 'USER'

  const acceptedCount = submissions.filter((s) => s.verdict === 'ACCEPTED').length
  const acceptance = submissions.length === 0 ? '0%' : `${Math.round((acceptedCount / submissions.length) * 100)}%`
  const streak = computeCurrentStreak(submissions)

  const skills = (profile?.skills || '').split(',').map((s) => s.trim()).filter(Boolean)
  const filledCount = STRENGTH_FIELDS.filter(([key]) => profile?.[key] && String(profile[key]).trim()).length
  const percent = Math.round((filledCount / STRENGTH_FIELDS.length) * 100)

  const degreeOptions =
    formData.degree && !DEGREES.includes(formData.degree) ? [formData.degree, ...DEGREES] : DEGREES

  function LinkValue({ url }) {
    if (!url) return <span className="text-neutral-600">{t('user.profile.notAdded')}</span>
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">
        {url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
      </a>
    )
  }

  function TextValue({ value }) {
    return value ? <span>{value}</span> : <span className="text-neutral-600">{t('user.profile.notAdded')}</span>
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold">
            <span className="gradient-text">{t('common.profile')}</span>
          </h2>
          <p className="text-neutral-500 text-sm mt-1">This is how you appear on Codify. Keep it up to date.</p>
        </div>
        {!isLoading && !errorMessage && (
          <button
            type="button"
            onClick={() => openEdit()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300"
          >
            <IconPencil className="w-4 h-4" /> {t('user.profile.editProfile')}
          </button>
        )}
      </div>

      {errorMessage && <p className="text-yellow-400 text-sm mb-4">{errorMessage}</p>}

      {/* Hero */}
      <section className="flex flex-wrap items-center gap-5 bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mb-4">
        <div className="relative shrink-0">
          <Avatar url={profile?.avatarUrl} name={name} className="h-[78px] w-[78px] font-display text-3xl" />
          <button
            type="button"
            onClick={() => setIsPickingAvatar(true)}
            aria-label="Change avatar"
            title="Change avatar"
            className="absolute -bottom-0.5 -right-0.5 grid h-8 w-8 place-items-center rounded-full border-[3px] border-neutral-900 bg-blue-400 text-black hover:bg-blue-300"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
          </button>
        </div>
        <div className="flex-1 min-w-[220px]">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-display text-2xl font-bold">{name}</h3>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-purple-400/10 text-purple-400">{role}</span>
          </div>
          <p className="text-neutral-500 text-sm">{profile?.email || email}</p>
          {profile?.avatarId && !profile?.avatarUrl && (
            <p className="mt-1.5 text-xs text-yellow-400">Your avatar is no longer available. Pick a new one with the camera button.</p>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-800 text-xs text-neutral-400">
              <IconCalendar className="w-3.5 h-3.5" />
              {t('user.profile.memberSince')}{' '}
              {isLoading || !profile?.createdAt ? '—' : new Date(profile.createdAt).toLocaleDateString()}
            </span>
            {profile?.collegeName && (
              <span className="px-3 py-1 rounded-full border border-neutral-800 text-xs text-neutral-400">{profile.collegeName}</span>
            )}
            {profile?.degree && (
              <span className="px-3 py-1 rounded-full border border-neutral-800 text-xs text-neutral-400">{profile.degree}</span>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label={t('user.dashboard.problemsSolved')} value={isLoading ? '...' : problemsSolved} sub="Unique accepted problems" icon={<IconListChecks className="w-4 h-4" />} accent="lime" />
        <StatCard label={t('user.dashboard.currentRank')} value={isLoading ? '...' : rank} sub="On the global leaderboard" icon={<IconTrophy className="w-4 h-4" />} accent="yellow" />
        <StatCard label={t('user.dashboard.acceptanceRate')} value={isLoading ? '...' : acceptance} sub="Accepted ÷ total" icon={<IconBarChart className="w-4 h-4" />} accent="sky" />
        <StatCard label={t('user.dashboard.codingStreak')} value={isLoading ? '...' : `${streak} ${streak === 1 ? 'day' : 'days'}`} sub="Keep it going" icon={<IconFlame className="w-4 h-4" />} accent="red" />
      </div>

      {!isLoading && (
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Details */}
          <section className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
              <IconUser className="w-4 h-4 text-sky-400" /> {t('user.profile.details')}
            </h3>

            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
              <Detail label={t('auth.email')} icon={<IconUser className="w-3.5 h-3.5" />}>
                <TextValue value={profile?.email || email} />
              </Detail>
              <Detail label={t('user.profile.mobileNumber')} icon={<IconUser className="w-3.5 h-3.5" />}>
                <TextValue value={profile?.mobileNumber} />
              </Detail>
              <Detail label={t('user.profile.collegeName')} icon={<IconUser className="w-3.5 h-3.5" />}>
                <TextValue value={profile?.collegeName} />
              </Detail>
              <Detail label={t('user.profile.degree')} icon={<IconUser className="w-3.5 h-3.5" />}>
                <TextValue value={profile?.degree} />
              </Detail>
              <Detail label={t('user.profile.github')} icon={<IconUser className="w-3.5 h-3.5" />}>
                <LinkValue url={profile?.githubLink} />
              </Detail>
              <Detail label={t('user.profile.linkedin')} icon={<IconUser className="w-3.5 h-3.5" />}>
                <LinkValue url={profile?.linkedinLink} />
              </Detail>
            </div>

            <div className="mt-5 pt-5 border-t border-neutral-800">
              <p className="text-xs text-neutral-500 mb-2">{t('user.profile.skills')}</p>
              {skills.length === 0 ? (
                <span className="text-sm text-neutral-600">{t('user.profile.notAdded')}</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <span key={`${skill}-${index}`} className={`text-xs font-medium px-3 py-1 rounded-full ${SKILL_STYLES[index % SKILL_STYLES.length]}`}>
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-5 border-t border-neutral-800">
              <p className="text-xs text-neutral-500 mb-2">{t('user.profile.bio')}</p>
              {profile?.bio ? (
                <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
              ) : (
                <span className="text-sm text-neutral-600">{t('user.profile.notAdded')}</span>
              )}
            </div>
          </section>

          {/* Profile strength */}
          <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
              <IconShield className="w-4 h-4 text-purple-400" /> Profile strength
            </h3>
            <div className="flex justify-center mb-4">
              <StrengthRing percent={percent} />
            </div>
            <div className="space-y-1">
              {STRENGTH_FIELDS.map(([key, label, focusId]) => {
                const done = Boolean(profile?.[key] && String(profile[key]).trim())
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={done}
                    onClick={() => openEdit(focusId)}
                    className={`w-full flex items-center gap-3 px-2 py-1.5 rounded-lg text-left text-[13px] ${
                      done ? 'text-neutral-500 cursor-default' : 'hover:bg-purple-400/10'
                    }`}
                  >
                    <span
                      className={`w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0 border ${
                        done ? 'bg-blue-400 border-blue-400 text-black' : 'border-neutral-700 text-transparent'
                      }`}
                    >
                      <IconCheck className="w-2.5 h-2.5" />
                    </span>
                    <span>{done ? `${label.replace(/^(Add your|Add|Choose your|List your|Link your|Write a short) /, '')} added` : label}</span>
                    {!done && <span className="ml-auto text-[11px] font-semibold text-purple-400">Add →</span>}
                  </button>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {isPickingAvatar && (
        <AvatarPicker
          email={email}
          name={name}
          currentId={profile?.avatarId ?? null}
          onClose={() => setIsPickingAvatar(false)}
          onSaved={handleAvatarSaved}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-800 border border-blue-400 text-sm"
        >
          <IconCheck className="w-4 h-4 text-blue-400" /> {toast}
        </div>
      )}

      {isEditing && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-4 overflow-y-auto"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsEditing(false)
          }}
        >
          <form
            onSubmit={handleSave}
            noValidate
            role="dialog"
            aria-modal="true"
            aria-label={t('user.profile.editProfile')}
            className="w-full max-w-4xl max-h-[calc(100vh-2rem)] overflow-y-auto bg-neutral-900 border border-neutral-800 rounded-2xl p-5 my-auto"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold">{t('user.profile.editProfile')}</h3>
              <button type="button" onClick={() => setIsEditing(false)} aria-label={t('common.cancel')} className="text-neutral-500 hover:text-white"><IconX className="w-4 h-4" /></button>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-6 gap-x-3 gap-y-2.5">
              <div className="md:col-span-2">
                <label htmlFor="pf-name" className="block text-xs text-neutral-500 mb-1">{t('common.name')}</label>
                <input id="pf-name" maxLength={60} value={formData.name} onChange={(event) => updateField('name', event.target.value)} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="pf-email" className="block text-xs text-neutral-500 mb-1">{t('auth.email')}</label>
                <input id="pf-email" value={profile?.email || email || ''} disabled className={`${inputCls} opacity-60 cursor-not-allowed`} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="pf-mobileNumber" className="block text-xs text-neutral-500 mb-1">{t('user.profile.mobileNumber')}</label>
                <input id="pf-mobileNumber" value={formData.mobileNumber} onChange={(event) => updateField('mobileNumber', event.target.value)} placeholder="e.g. 9876543210" className={inputCls} />
              </div>
              <div id="pf-degree" className="md:col-span-2">
                <label className="block text-xs text-neutral-500 mb-1">{t('user.profile.degree')}</label>
                <Select value={formData.degree} onChange={(event) => updateField('degree', event.target.value)} className={inputCls}>
                  <option value="">Select degree</option>
                  {degreeOptions.map((degree) => (
                    <option key={degree} value={degree}>{degree}</option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2 md:col-span-4">
                <label htmlFor="pf-collegeName" className="block text-xs text-neutral-500 mb-1">{t('user.profile.collegeName')}</label>
                <input id="pf-collegeName" maxLength={80} value={formData.collegeName} onChange={(event) => updateField('collegeName', event.target.value)} className={inputCls} />
              </div>
              <div className="sm:col-span-2 md:col-span-2">
                <label htmlFor="pf-skills" className="block text-xs text-neutral-500 mb-1">
                  {t('user.profile.skills')} <span className="opacity-70">({t('user.profile.commaSeparated')})</span>
                </label>
                <input id="pf-skills" value={formData.skills} onChange={(event) => updateField('skills', event.target.value)} placeholder="e.g. Java, React, Spring Boot" className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="pf-githubLink" className="block text-xs text-neutral-500 mb-1">{t('user.profile.githubLink')}</label>
                <input id="pf-githubLink" value={formData.githubLink} onChange={(event) => updateField('githubLink', event.target.value)} placeholder="https://github.com/username" className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="pf-linkedinLink" className="block text-xs text-neutral-500 mb-1">{t('user.profile.linkedinLink')}</label>
                <input id="pf-linkedinLink" value={formData.linkedinLink} onChange={(event) => updateField('linkedinLink', event.target.value)} placeholder="https://linkedin.com/in/username" className={inputCls} />
              </div>
              <div className="sm:col-span-2 md:col-span-6">
                <label htmlFor="pf-bio" className="block text-xs text-neutral-500 mb-1">{t('user.profile.bioAboutMe')}</label>
                <textarea id="pf-bio" rows={2} maxLength={300} value={formData.bio} onChange={(event) => updateField('bio', event.target.value)} className={`${inputCls} resize-none`} />
              </div>
            </div>

            {saveMessage && <p role="alert" className="text-red-400 text-sm mt-3">{saveMessage}</p>}

            <div className="flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700">
                {t('common.cancel')}
              </button>
              <button type="submit" disabled={isSaving} className="px-4 py-1.5 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 disabled:opacity-60">
                {isSaving ? t('common.saving') : t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default UserProfilePage
