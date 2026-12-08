import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconBuilding, IconCheckCircle, IconClock, IconMail, IconMedal, IconTarget, IconUser, IconX, IconXCircle } from '../../components/Icons.jsx'
import { getAllProblems } from '../../services/problemService.js'
import { createContest, getAllContestsAdmin, deleteContest, getPendingContestRequests, approveContestRequest, rejectContestRequest } from '../../services/contestService.js'

const emptyForm = {
  title: '',
  description: '',
  minScore: 30,
  certificateTitle: '',
  certificateDescription: '',
  startsAt: '',
  expiresAt: '',
}

function difficultyColor(level) {
  if (level === 'EASY') return 'text-blue-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function AdminContests() {
  const { t } = useTranslation()
  const email = localStorage.getItem('email') || ''

  const [contests, setContests] = useState([])
  const [pendingRequests, setPendingRequests] = useState([])
  const [allProblems, setAllProblems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [actioningId, setActioningId] = useState(null)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [selectedProblemIds, setSelectedProblemIds] = useState([])
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [contestList, problems, requests] = await Promise.all([
          getAllContestsAdmin(), getAllProblems(), getPendingContestRequests(),
        ])
        setContests(contestList)
        setAllProblems(problems)
        setPendingRequests(requests)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  async function refreshRequests() {
    try {
      const [requests, contestList] = await Promise.all([getPendingContestRequests(), getAllContestsAdmin()])
      setPendingRequests(requests)
      setContests(contestList)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  async function handleApprove(id) {
    setActioningId(id)
    try {
      await approveContestRequest(id)
      await refreshRequests()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setActioningId(null)
    }
  }

  async function handleReject(id) {
    const reason = window.prompt('Reason for rejecting this contest request (optional):') || ''
    setActioningId(id)
    try {
      await rejectContestRequest(id, reason)
      await refreshRequests()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setActioningId(null)
    }
  }

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function toggleProblem(id) {
    setSelectedProblemIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  async function handleCreate() {
    if (!formData.title.trim()) {
      setErrorMessage(t('admin.contests.titleRequired'))
      return
    }
    if (selectedProblemIds.length === 0) {
      setErrorMessage(t('admin.contests.selectAtLeastOne'))
      return
    }

    setIsCreating(true)
    setErrorMessage('')
    try {
      const created = await createContest({
        ...formData,
        startsAt: formData.startsAt ? `${formData.startsAt}:00` : null,
        expiresAt: formData.expiresAt ? `${formData.expiresAt}:00` : null,
        problemIds: selectedProblemIds,
        certificateTitle: formData.certificateTitle || formData.title,
        certificateDescription: formData.certificateDescription || formData.description,
        createdByEmail: email,
      })
      setContests((prev) => [created, ...prev])
      setShowCreateModal(false)
      setFormData(emptyForm)
      setSelectedProblemIds([])
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsCreating(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm(t('admin.contests.deleteConfirm'))) return
    try {
      await deleteContest(id)
      setContests((prev) => prev.filter((c) => c.id !== id))
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  function isExpired(contest) {
    return contest.expiresAt && new Date(contest.expiresAt) < new Date()
  }

  function contestStatus(contest) {
    const now = new Date()
    if (contest.expiresAt && new Date(contest.expiresAt) < now) return 'ENDED'
    if (contest.startsAt && new Date(contest.startsAt) > now) return 'UPCOMING'
    return 'LIVE'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">{t('nav.contests')}</h1>
          <p className="text-neutral-400 text-sm">
            {t('admin.contests.description')}
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition"
        >
          + {t('admin.contests.createContest')}
        </button>
      </div>

      {errorMessage && (
        <div className="mb-6 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
          {errorMessage}
        </div>
      )}

      {pendingRequests.length > 0 && (
        <div className="mb-6 bg-neutral-900 border border-yellow-400/30 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-3">⏳ Pending Contest Requests ({pendingRequests.length})</h2>
          <div className="space-y-3">
            {pendingRequests.map((r) => (
              <div key={r.id} className="border border-neutral-800 rounded-lg p-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className="text-white font-medium">{r.title}</p>
                    {r.description && <p className="text-xs text-neutral-400 mt-0.5">{r.description}</p>}
                    <div className="flex items-center gap-3 text-[11px] text-neutral-500 mt-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5"><IconUser className="w-3.5 h-3.5 shrink-0" /> {r.hostName}</span>
                      <span className="inline-flex items-center gap-1.5"><IconMail className="w-3.5 h-3.5 shrink-0" /> {r.hostEmail}</span>
                      {r.companyName && <span className="inline-flex items-center gap-1.5"><IconBuilding className="w-3.5 h-3.5 shrink-0" /> {r.companyName}</span>}
                      <span className="inline-flex items-center gap-1.5"><IconTarget className="w-3.5 h-3.5 shrink-0" /> Min score {r.minScore}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(r.id)}
                      disabled={actioningId === r.id}
                      className="text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-400 text-black hover:bg-blue-300 transition disabled:opacity-60"
                    >
                      <span className="inline-flex items-center gap-1.5"><IconCheckCircle className="w-3.5 h-3.5 shrink-0" /> Accept</span>
                    </button>
                    <button
                      onClick={() => handleReject(r.id)}
                      disabled={actioningId === r.id}
                      className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-900/40 text-red-400 hover:bg-red-900/60 transition disabled:opacity-60"
                    >
                      <span className="inline-flex items-center gap-1.5"><IconXCircle className="w-3.5 h-3.5 shrink-0" /> Reject</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <p className="text-neutral-500 text-sm">{t('common.loading')}</p>
      ) : contests.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-sm text-neutral-500">
          {t('admin.contests.noContestsYet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contests.map((contest) => (
            <div key={contest.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-white">{contest.title}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                  contestStatus(contest) === 'ENDED' ? 'bg-red-900/30 text-red-400'
                    : contestStatus(contest) === 'UPCOMING' ? 'bg-yellow-400/10 text-yellow-400'
                    : 'bg-blue-400/10 text-blue-400'
                }`}>
                  {contestStatus(contest) === 'ENDED' ? t('admin.contests.expired')
                    : contestStatus(contest) === 'UPCOMING' ? <span className="inline-flex items-center gap-1"><IconClock className="w-3 h-3" /> Upcoming</span>
                    : <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-blue-400" /> Live</span>}
                </span>
              </div>
              {contest.description && <p className="text-xs text-neutral-400 mb-3">{contest.description}</p>}
              <div className="flex items-center gap-3 text-[11px] text-neutral-500 mb-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5"><IconTarget className="w-3.5 h-3.5 shrink-0" /> {t('admin.contests.minScore')} {contest.minScore}</span>
                <span className="inline-flex items-center gap-1.5"><IconMedal className="w-3.5 h-3.5 shrink-0" /> {contest.certificateTitle}</span>
                {contest.startsAt && <span className="inline-flex items-center gap-1.5"><IconClock className="w-3.5 h-3.5 shrink-0" /> Starts {new Date(contest.startsAt).toLocaleString()}</span>}
                {contest.expiresAt && <span>⏰ {t('admin.contests.expires')} {new Date(contest.expiresAt).toLocaleString()}</span>}
              </div>
              <button
                onClick={() => handleDelete(contest.id)}
                className="text-xs text-red-400 hover:underline"
              >
                {t('common.delete')}
              </button>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-5xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">{t('admin.contests.createContest')}</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-neutral-500 hover:text-white"><IconX className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <div>
            <label className="block text-sm text-neutral-300 mb-1">{t('admin.contests.contestTitle')}</label>
            <input
              value={formData.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="July DSA Sprint"
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.description')}</label>
            <textarea
              value={formData.description}
              onChange={(event) => updateField('description', event.target.value)}
              rows={2}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400 resize-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="flex flex-col justify-end">
                <label className="block text-sm text-neutral-300 mb-1">Starts <span className="text-neutral-500">({t('admin.contests.optional')} — blank = live immediately)</span></label>
                <input
                  type="datetime-local"
                  value={formData.startsAt}
                  onChange={(event) => updateField('startsAt', event.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
                />
              </div>
              <div className="flex flex-col justify-end">
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.contests.expires')} <span className="text-neutral-500">({t('admin.contests.optional')})</span></label>
                <input
                  type="datetime-local"
                  value={formData.expiresAt}
                  onChange={(event) => updateField('expiresAt', event.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-neutral-300 mb-1">{t('admin.contests.minScoreForCertificate')}</label>
              <input
                type="number"
                value={formData.minScore}
                onChange={(event) => updateField('minScore', Number(event.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
              />
            </div>

            </div>
            <div>
            <label className="block text-sm text-neutral-300 mb-1">
              {t('admin.contests.certificateTitle')} <span className="text-neutral-500">({t('admin.contests.defaultsToContestTitle')})</span>
            </label>
            <input
              value={formData.certificateTitle}
              onChange={(event) => updateField('certificateTitle', event.target.value)}
              placeholder="Codify July Sprint Achiever"
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">
              {t('admin.contests.certificateDescription')} <span className="text-neutral-500">({t('admin.contests.defaultsToContestDescription')})</span>
            </label>
            <textarea
              value={formData.certificateDescription}
              onChange={(event) => updateField('certificateDescription', event.target.value)}
              rows={2}
              className="w-full mb-5 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400 resize-none"
            />

            <label className="block text-sm text-neutral-300 mb-2">
              {t('nav.problems')} ({t('admin.contests.selectedCount', { count: selectedProblemIds.length })})
            </label>
            <div className="max-h-56 overflow-y-auto border border-neutral-800 rounded-lg divide-y divide-neutral-800 mb-6">
              {allProblems.map((problem) => (
                <label
                  key={problem.id}
                  className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-neutral-800/50"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedProblemIds.includes(problem.id)}
                      onChange={() => toggleProblem(problem.id)}
                      className="accent-blue-400 w-4 h-4"
                    />
                    {problem.title} <span className="text-neutral-500">({problem.points} pts)</span>
                  </span>
                  <span className={`text-xs font-medium ${difficultyColor(problem.difficulty)}`}>{problem.difficulty}</span>
                </label>
              ))}
            </div>

            </div>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700">
                {t('common.cancel')}
              </button>
              <button
                onClick={handleCreate}
                disabled={isCreating}
                className="px-4 py-2 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition disabled:opacity-60"
              >
                {isCreating ? t('admin.contests.creating') : t('admin.contests.createContest')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminContests
