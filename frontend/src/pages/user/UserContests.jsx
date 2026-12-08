import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getActiveContests, getContestProblems, joinContest, getContestStatus, claimContestCertificate, requestContest, getMyContestRequests, deleteMyContestRequest, updateMyContestDates } from '../../services/contestService.js'
import { getAllProblems } from '../../services/problemService.js'
import { IconAward, IconCalendar, IconCheck, IconCheckCircle, IconClock, IconLock, IconMedal, IconTrash, IconTrophy, IconXCircle } from '../../components/Icons.jsx'

function difficultyColor(level) {
  if (level === 'EASY') return 'text-blue-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function contestPhase(contest) {
  const now = new Date()
  if (contest.expiresAt && new Date(contest.expiresAt) < now) return 'ENDED'
  if (contest.startsAt && new Date(contest.startsAt) > now) return 'UPCOMING'
  return 'LIVE'
}

function PhaseBadge({ contest }) {
  const phase = contestPhase(contest)
  const style = phase === 'ENDED' ? 'bg-red-900/30 text-red-400'
    : phase === 'UPCOMING' ? 'bg-yellow-400/10 text-yellow-400'
    : 'bg-blue-400/10 text-blue-400'
  const label = phase === 'ENDED' ? <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-sm bg-current" /> Ended</span>
    : phase === 'UPCOMING' ? <span className="inline-flex items-center gap-1"><IconClock className="w-3 h-3" /> Upcoming</span>
    : <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-blue-400" /> Live</span>
  return <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${style}`}>{label}</span>
}

function formatCountdown(ms) {
  if (ms <= 0) return '00:00:00'
  const totalSeconds = Math.floor(ms / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n) => String(n).padStart(2, '0')
  return days > 0 ? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

// Live ticking countdown to a contest's startsAt — re-renders every second
// while mounted, and calls onStart() the moment the clock hits zero so the
// parent can flip out of the "upcoming" state without a page refresh.
function StartCountdown({ startsAt, onStart }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const remaining = new Date(startsAt) - now

  useEffect(() => {
    if (remaining <= 0) onStart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining <= 0])

  return (
    <span className="text-base font-mono px-3.5 py-2 rounded-lg bg-yellow-400/10 text-yellow-400">
      <span className="inline-flex items-center gap-1.5"><IconClock className="w-4 h-4" /> Starts in {formatCountdown(remaining)}</span>
    </span>
  )
}

function ContestCard({ contest, email, name }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [problems, setProblems] = useState([])
  const [status, setStatus] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isJoining, setIsJoining] = useState(false)
  const [isClaiming, setIsClaiming] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [showJoinForm, setShowJoinForm] = useState(false)
  const [joinDetails, setJoinDetails] = useState({ name, email })
  const [nowTick, setNowTick] = useState(0) // bumped when the countdown hits zero, to re-derive `phase` below

  const phase = contestPhase(contest)

  async function refresh() {
    try {
      const [probs, st] = await Promise.all([
        getContestProblems(contest.id),
        getContestStatus(contest.id, email),
      ])
      setProblems(probs)
      setStatus(st)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contest.id])

  async function handleConfirmJoin(event) {
    event.preventDefault()
    if (!joinDetails.name.trim() || !joinDetails.email.trim()) {
      setErrorMessage(t('user.contests.nameEmailRequired') || 'Enter your name and email to continue')
      return
    }
    setIsJoining(true)
    setErrorMessage('')
    try {
      // This exact name gets saved against your entry and will be printed on
      // your certificate later, so make sure it's spelled the way you want.
      await joinContest(contest.id, { email: joinDetails.email.trim(), name: joinDetails.name.trim() })
      setShowJoinForm(false)
      navigate(`/user/contests/${contest.id}/room`)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsJoining(false)
    }
  }

  async function handleClaim() {
    setIsClaiming(true)
    setErrorMessage('')
    try {
      // Name/email here don't matter for what prints on the certificate — the
      // backend always uses the name captured when you joined.
      await claimContestCertificate(contest.id, { email, name })
      await refresh()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsClaiming(false)
    }
  }

  const progressPercent = status && status.totalProblems > 0
    ? Math.min(100, (status.score / (contest.minScore || 1)) * 100)
    : 0

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-8">
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <IconAward className="w-4 h-4 text-blue-400" /> {contest.title}
        </h3>
        <div className="flex items-center gap-2">
          <PhaseBadge contest={contest} />
          {contest.expiresAt && (
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-neutral-800 text-neutral-400">
              {t('admin.contests.expires')} {new Date(contest.expiresAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
      {contest.description && <p className="text-xs text-neutral-400 mb-3">{contest.description}</p>}

      {errorMessage && <p className="text-xs text-red-400 mb-2">{errorMessage}</p>}

      {isLoading ? (
        <p className="text-neutral-500 text-xs">{t('common.loading')}</p>
      ) : !status ? (
        <p className="text-xs text-red-400">Couldn't load this contest — {errorMessage || 'try refreshing the page'}</p>
      ) : !status.joined ? (
        showJoinForm ? (
          <form onSubmit={handleConfirmJoin} className="border border-neutral-800 rounded-lg p-3 bg-neutral-950/50">
            <p className="text-[11px] text-neutral-500 mb-2">This name will appear on your certificate — enter it exactly as you want it printed.</p>
            <input
              type="text"
              placeholder="Full name"
              value={joinDetails.name}
              onChange={(event) => setJoinDetails((prev) => ({ ...prev, name: event.target.value }))}
              className="w-full mb-2 px-3 py-1.5 text-sm rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
            />
            <input
              type="email"
              placeholder="Email"
              value={joinDetails.email}
              onChange={(event) => setJoinDetails((prev) => ({ ...prev, email: event.target.value }))}
              className="w-full mb-2 px-3 py-1.5 text-sm rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isJoining || phase === 'UPCOMING'}
                className="text-xs font-medium px-4 py-1.5 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition disabled:opacity-60"
              >
                {isJoining ? t('user.contests.joining') : 'Confirm & Join'}
              </button>
              <button
                type="button"
                onClick={() => setShowJoinForm(false)}
                className="text-xs font-medium px-4 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : phase === 'UPCOMING' ? (
          <StartCountdown startsAt={contest.startsAt} onStart={() => setNowTick((t) => t + 1)} />
        ) : (
          <button
            onClick={() => { setJoinDetails({ name, email }); setShowJoinForm(true) }}
            className="text-xs font-medium px-4 py-1.5 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition"
          >
            {t('user.contests.enterContest')}
          </button>
        )
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1.5">
            <span>{t('user.contests.scoreLine', { score: status.score, minScore: contest.minScore, solved: status.solved, total: status.totalProblems })}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-neutral-800 mb-3 overflow-hidden">
            <div className="h-full bg-blue-400 rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
          </div>

          {status.certificateClaimed ? (
            <span className="inline-block text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-400/10 text-blue-400 border border-blue-400/30 mb-3">
              <span className="inline-flex items-center gap-1.5"><IconCheck className="w-3.5 h-3.5" /> {t('user.contests.certificateClaimed')}</span>
            </span>
          ) : status.eligibleForCertificate ? (
            <button
              onClick={handleClaim}
              disabled={isClaiming}
              className="text-xs font-medium px-4 py-1.5 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition disabled:opacity-60 mb-3"
            >
              {isClaiming ? t('user.contests.claiming') : <span className="inline-flex items-center gap-1.5"><IconMedal className="w-3.5 h-3.5" /> {t('user.contests.claimCertificate')}</span>}
            </button>
          ) : status.expired ? (
            <p className="text-xs text-red-400 mb-3">{t('user.contests.contestExpired')}</p>
          ) : (
            <button
              onClick={() => navigate(`/user/contests/${contest.id}/room`)}
              className="text-xs font-medium px-4 py-1.5 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition mb-3"
            >
              <span className="inline-flex items-center gap-1.5"><IconLock className="w-3.5 h-3.5" /> Enter Contest Room</span>
            </button>
          )}

          <button onClick={() => setExpanded((prev) => !prev)} className="block text-xs text-neutral-500 hover:text-white">
            {expanded ? `▲ ${t('user.contests.hideProblems')}` : `▼ ${t('user.contests.showProblems', { count: problems.length })}`}
          </button>

          {expanded && (
            <div className="mt-3 border border-neutral-800 rounded-lg divide-y divide-neutral-800">
              {problems.map((problem) => (
                <Link
                  key={problem.id}
                  to={`/user/problems/${problem.id}`}
                  className="flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-800/50"
                >
                  <span>{problem.title}</span>
                  <span className={`text-xs font-medium ${difficultyColor(problem.difficulty)}`}>{problem.difficulty}</span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

const emptyRequestForm = {
  title: '',
  description: '',
  hostName: '',
  hostEmail: '',
  companyName: '',
  minScore: 30,
  certificateTitle: '',
  certificateDescription: '',
  startsAt: '',
  expiresAt: '',
}

function RequestStatusBadge({ status }) {
  const style = status === 'REJECTED' ? 'bg-red-900/30 text-red-400'
    : status === 'APPROVED' ? 'bg-blue-400/10 text-blue-400'
    : 'bg-yellow-400/10 text-yellow-400'
  const label = status === 'REJECTED' ? <span className="inline-flex items-center gap-1"><IconXCircle className="w-3 h-3" /> Rejected</span>
    : status === 'APPROVED' ? <span className="inline-flex items-center gap-1"><IconCheckCircle className="w-3 h-3" /> Approved — Live</span>
    : <span className="inline-flex items-center gap-1"><IconClock className="w-3 h-3" /> Pending review</span>
  return <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${style}`}>{label}</span>
}

function RequestContestForm({ email, name, onSubmitted }) {
  const [expanded, setExpanded] = useState(false)
  const [problems, setProblems] = useState([])
  const [formData, setFormData] = useState({ ...emptyRequestForm, hostName: name, hostEmail: email })
  const [selectedProblemIds, setSelectedProblemIds] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (expanded && problems.length === 0) {
      getAllProblems().then(setProblems).catch(() => {})
    }
  }, [expanded, problems.length])

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function toggleProblem(id) {
    setSelectedProblemIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    if (!formData.title.trim() || !formData.hostName.trim() || !formData.hostEmail.trim()) {
      setErrorMessage('Contest title, host name and host email are required')
      return
    }
    if (selectedProblemIds.length === 0) {
      setErrorMessage('Select at least one problem for the contest')
      return
    }
    setIsSubmitting(true)
    try {
      await requestContest({
        ...formData,
        problemIds: selectedProblemIds,
        certificateTitle: formData.certificateTitle || formData.title,
        createdByEmail: email,
        startsAt: formData.startsAt ? `${formData.startsAt}:00` : null,
        expiresAt: formData.expiresAt ? `${formData.expiresAt}:00` : null,
      })
      setSuccessMessage('Request submitted! An admin will review it and the contest will go live once approved.')
      setFormData({ ...emptyRequestForm, hostName: name, hostEmail: email })
      setSelectedProblemIds([])
      onSubmitted()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 mb-6">
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-semibold text-white inline-flex items-center gap-1.5"><IconTrophy className="w-4 h-4" /> Request a Contest</span>
        <span className="text-neutral-500 text-sm">{expanded ? '▲ Close' : '▼ Fill the form'}</span>
      </button>

      {expanded && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-neutral-500">
            Fill this out to host your own contest on Codify — an admin reviews every request before it goes live.
          </p>

          {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}
          {successMessage && <p className="text-xs text-blue-400">{successMessage}</p>}

          <div>
            <label className="block text-sm text-neutral-300 mb-1">Contest Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(event) => updateField('title', event.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(event) => updateField('description', event.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Host Name</label>
              <input
                type="text"
                value={formData.hostName}
                onChange={(event) => updateField('hostName', event.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Host Email</label>
              <input
                type="email"
                value={formData.hostEmail}
                onChange={(event) => updateField('hostEmail', event.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Company Name <span className="text-neutral-500">(optional)</span></label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(event) => updateField('companyName', event.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Starts <span className="text-neutral-500">(optional — blank = live immediately once approved)</span></label>
              <input
                type="datetime-local"
                value={formData.startsAt}
                onChange={(event) => updateField('startsAt', event.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Expires <span className="text-neutral-500">(optional)</span></label>
              <input
                type="datetime-local"
                value={formData.expiresAt}
                onChange={(event) => updateField('expiresAt', event.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Min. Score for Certificate</label>
              <input
                type="number"
                value={formData.minScore}
                onChange={(event) => updateField('minScore', Number(event.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-300 mb-1">Certificate Title <span className="text-neutral-500">(optional — defaults to contest title)</span></label>
              <input
                type="text"
                value={formData.certificateTitle}
                onChange={(event) => updateField('certificateTitle', event.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-neutral-300 mb-2">Problems ({selectedProblemIds.length} selected)</label>
            <div className="max-h-48 overflow-y-auto border border-neutral-800 rounded-lg divide-y divide-neutral-800">
              {problems.map((problem) => (
                <label key={problem.id} className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-neutral-800/50">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedProblemIds.includes(problem.id)}
                      onChange={() => toggleProblem(problem.id)}
                    />
                    {problem.title}
                  </span>
                  <span className={difficultyColor(problem.difficulty)}>{problem.difficulty}</span>
                </label>
              ))}
              {problems.length === 0 && <p className="px-3 py-2 text-xs text-neutral-500">Loading problems…</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="text-sm font-medium px-4 py-2 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting…' : 'Submit for Approval'}
          </button>
        </form>
      )}
    </div>
  )
}

function toDatetimeLocalValue(isoString) {
  if (!isoString) return ''
  return isoString.slice(0, 16) // "2026-08-20T10:30:00" -> "2026-08-20T10:30"
}

function MyRequests({ email, refreshKey, onChanged }) {
  const [requests, setRequests] = useState([])
  const [deletingId, setDeletingId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editDates, setEditDates] = useState({ startsAt: '', expiresAt: '' })
  const [isSavingDates, setIsSavingDates] = useState(false)

  useEffect(() => {
    if (!email) return
    getMyContestRequests(email).then(setRequests).catch(() => {})
  }, [email, refreshKey])

  async function handleDelete(id) {
    if (!window.confirm('Delete this contest request? This cannot be undone.')) return
    setDeletingId(id)
    setErrorMessage('')
    try {
      await deleteMyContestRequest(id, email)
      setRequests((prev) => prev.filter((r) => r.id !== id))
      onChanged()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  function openEditDates(r) {
    setEditingId(r.id)
    setEditDates({ startsAt: toDatetimeLocalValue(r.startsAt), expiresAt: toDatetimeLocalValue(r.expiresAt) })
  }

  async function handleSaveDates(id) {
    setIsSavingDates(true)
    setErrorMessage('')
    try {
      const updated = await updateMyContestDates(id, email, {
        startsAt: editDates.startsAt ? `${editDates.startsAt}:00` : '',
        expiresAt: editDates.expiresAt ? `${editDates.expiresAt}:00` : '',
      })
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)))
      setEditingId(null)
      onChanged()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSavingDates(false)
    }
  }

  if (requests.length === 0) return null

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 mb-6">
      <h3 className="font-semibold text-white mb-3">My Contest Requests</h3>
      {errorMessage && <p className="text-xs text-red-400 mb-2">{errorMessage}</p>}
      <div className="space-y-2">
        {requests.map((r) => (
          <div key={r.id} className="border border-neutral-800 rounded-lg px-3 py-2">
            <div className="flex items-center justify-between text-sm">
              <div>
                <p className="text-white">{r.title}</p>
                {r.status === 'REJECTED' && r.rejectionReason && (
                  <p className="text-xs text-red-400 mt-0.5">Reason: {r.rejectionReason}</p>
                )}
                {r.expiresAt && editingId !== r.id && (
                  <p className="text-[11px] text-neutral-500 mt-0.5">Expires {new Date(r.expiresAt).toLocaleString()}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <RequestStatusBadge status={r.status} />
                {r.status !== 'REJECTED' && (
                  <button
                    onClick={() => (editingId === r.id ? setEditingId(null) : openEditDates(r))}
                    title="Edit start/expiry dates"
                    className="text-xs text-neutral-400 hover:text-blue-400"
                  >
                    <span className="inline-flex items-center gap-1"><IconCalendar className="w-3.5 h-3.5" /> Edit dates</span>
                  </button>
                )}
                {r.status !== 'APPROVED' && (
                  <button
                    onClick={() => handleDelete(r.id)}
                    disabled={deletingId === r.id}
                    title="Delete this request"
                    className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    <IconTrash className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {editingId === r.id && (
              <div className="mt-3 pt-3 border-t border-neutral-800 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Starts</label>
                  <input
                    type="datetime-local"
                    value={editDates.startsAt}
                    onChange={(event) => setEditDates((prev) => ({ ...prev, startsAt: event.target.value }))}
                    className="w-full px-2 py-1.5 text-sm rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Expires</label>
                  <input
                    type="datetime-local"
                    value={editDates.expiresAt}
                    onChange={(event) => setEditDates((prev) => ({ ...prev, expiresAt: event.target.value }))}
                    className="w-full px-2 py-1.5 text-sm rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="md:col-span-2 flex gap-2">
                  <button
                    onClick={() => handleSaveDates(r.id)}
                    disabled={isSavingDates}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition disabled:opacity-60"
                  >
                    {isSavingDates ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function UserContests() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email') || ''
  const name = localStorage.getItem('name') || ''

  const [contests, setContests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [requestsRefreshKey, setRequestsRefreshKey] = useState(0)

  useEffect(() => {
    async function fetchData() {
      try {
        const list = await getActiveContests()
        setContests(list)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">{t('nav.contests')}</h1>
      <p className="text-neutral-400 text-sm mb-6">
        {t('user.contests.description')}
      </p>

      {errorMessage && (
        <div className="mb-6 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
          {errorMessage}
        </div>
      )}

      <RequestContestForm email={email} name={name} onSubmitted={() => setRequestsRefreshKey((k) => k + 1)} />
      <MyRequests email={email} refreshKey={requestsRefreshKey} onChanged={() => setRequestsRefreshKey((k) => k + 1)} />

      {isLoading ? (
        <p className="text-neutral-500 text-sm">{t('common.loading')}</p>
      ) : contests.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-sm text-neutral-500">
          {t('user.contests.noActiveContests')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contests.map((contest) => (
            <ContestCard key={contest.id} contest={contest} email={email} name={name} />
          ))}
        </div>
      )}
    </div>
  )
}

export default UserContests
