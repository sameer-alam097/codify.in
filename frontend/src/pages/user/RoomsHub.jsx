import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getAllProblems } from '../../services/problemService.js'
import { createRoom, getMyRooms, getPublicRooms, getRoomInfo } from '../../services/roomService.js'
import { IconFlag } from '../../components/Icons.jsx'
import { LANGUAGES } from '../../utils/languages.js'

const emptyForm = {
  name: '',
  description: '',
  type: 'PUBLIC',
  language: 'Java',
  difficulties: ['EASY'],
  duration: 60,
  maxParticipants: 50,
  fullScreenRequired: true,
  startTime: '',
  inviteEmails: '',
}

function difficultyColor(level) {
  if (level === 'EASY') return 'text-lime-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function statusBadge(status) {
  if (status === 'LIVE') return 'bg-lime-400/10 text-lime-400'
  if (status === 'UPCOMING') return 'bg-yellow-400/10 text-yellow-400'
  if (status === 'COMPLETED') return 'bg-neutral-800 text-neutral-400'
  return 'bg-red-900/30 text-red-400'
}

function RoomsHub() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const email = localStorage.getItem('email') || ''
  const name = localStorage.getItem('name') || ''

  const [activeTab, setActiveTab] = useState('browse')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [allProblems, setAllProblems] = useState([])
  const [selectedProblemIds, setSelectedProblemIds] = useState([])
  const [isCreating, setIsCreating] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [myRooms, setMyRooms] = useState([])
  const [publicRooms, setPublicRooms] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const [joinCode, setJoinCode] = useState('')
  const [isJoining, setIsJoining] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [problems, mine, pub] = await Promise.all([
          getAllProblems(),
          getMyRooms(email),
          getPublicRooms(),
        ])
        setAllProblems(problems)
        setMyRooms(mine)
        setPublicRooms(pub)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    if (email) fetchData()
  }, [email])

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function toggleProblem(id) {
    setSelectedProblemIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  function toggleDifficulty(level) {
    setFormData((prev) => ({
      ...prev,
      difficulties: prev.difficulties.includes(level)
        ? prev.difficulties.filter((d) => d !== level)
        : [...prev.difficulties, level],
    }))
  }

  const filteredProblems = allProblems.filter(
    (p) => formData.difficulties.length === 0 || formData.difficulties.includes(p.difficulty)
  )

  async function handleCreateRoom() {
    if (!formData.name.trim()) {
      setErrorMessage(t('user.rooms.nameRequired'))
      return
    }
    if (selectedProblemIds.length === 0) {
      setErrorMessage(t('user.rooms.selectAtLeastOneQuestion'))
      return
    }

    setIsCreating(true)
    setErrorMessage('')
    try {
      const created = await createRoom({
        ...formData,
        difficulty: formData.difficulties.join(','),
        startTime: formData.startTime ? `${formData.startTime}:00` : null,
        problemIds: selectedProblemIds,
        inviteEmails: formData.inviteEmails
          .split(/[\n,]+/)
          .map((e) => e.trim())
          .filter(Boolean),
        creatorEmail: email,
        creatorName: name,
      })
      setShowCreateModal(false)
      setFormData(emptyForm)
      setSelectedProblemIds([])
      navigate(`/user/rooms/${created.roomId}`)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsCreating(false)
    }
  }

  async function handleJoinByCode() {
    if (!joinCode.trim()) return
    setIsJoining(true)
    setErrorMessage('')
    try {
      await getRoomInfo(joinCode.trim().toUpperCase())
      navigate(`/user/rooms/${joinCode.trim().toUpperCase()}`)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">{t('nav.assessments')}</h1>
      <p className="text-neutral-400 text-sm mb-6">
        {t('user.rooms.description')}
      </p>

      {errorMessage && (
        <div className="mb-6 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-lg bg-lime-400 text-black text-sm font-semibold hover:bg-lime-300 transition"
        >
          + {t('user.rooms.createAssessment')}
        </button>
        <button
          onClick={() => setActiveTab('browse')}
          className={activeTab === 'browse'
            ? 'px-4 py-2 rounded-lg bg-white text-black text-sm font-semibold'
            : 'px-4 py-2 rounded-lg border border-neutral-800 text-sm text-neutral-300 hover:text-white'}
        >
          {t('user.rooms.browse')}
        </button>
        <button
          onClick={() => setActiveTab('mine')}
          className={activeTab === 'mine'
            ? 'px-4 py-2 rounded-lg bg-white text-black text-sm font-semibold'
            : 'px-4 py-2 rounded-lg border border-neutral-800 text-sm text-neutral-300 hover:text-white'}
        >
          {t('user.rooms.myAssessments')}
        </button>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 mb-8">
        <p className="font-semibold text-sm mb-3">{t('user.rooms.joinWithId')}</p>
        <div className="flex gap-2">
          <input
            value={joinCode}
            onChange={(event) => setJoinCode(event.target.value)}
            placeholder="RM-834920"
            className="flex-1 px-3 py-2 rounded-lg bg-neutral-800 text-white text-sm
                       border border-neutral-700 focus:outline-none focus:border-lime-400 font-mono"
          />
          <button
            onClick={handleJoinByCode}
            disabled={isJoining}
            className="px-5 py-2 rounded-lg bg-lime-400 text-black text-sm font-semibold hover:bg-lime-300 transition disabled:opacity-60"
          >
            {isJoining ? t('user.rooms.finding') : t('user.rooms.join')}
          </button>
        </div>
        <p className="text-[11px] text-neutral-500 mt-2">
          {t('user.rooms.haveLinkInstead')}
        </p>
      </div>

      {activeTab === 'mine' ? (
        <>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-300 mb-3">
            {t('user.rooms.assessmentsYouCreated', { count: myRooms.length })}
          </h2>
          {isLoading ? (
            <p className="text-neutral-500 text-sm">{t('common.loading')}</p>
          ) : myRooms.length === 0 ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-sm text-neutral-500">
              {t('user.rooms.noRoomsYet')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myRooms.map((room) => (
                <RoomCard key={room.id} room={room} onClick={() => navigate(`/user/rooms/${room.roomId}`)} />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-300 mb-3">
            {t('user.rooms.publicAssessments')}
          </h2>
          {isLoading ? (
            <p className="text-neutral-500 text-sm">{t('common.loading')}</p>
          ) : publicRooms.length === 0 ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-sm text-neutral-500">
              {t('user.rooms.noPublicAssessments')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {publicRooms.map((room) => (
                <RoomCard key={room.id} room={room} onClick={() => navigate(`/user/rooms/${room.roomId}`)} />
              ))}
            </div>
          )}
        </>
      )}
        </div>

        <div className="space-y-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="text-sm font-semibold mb-3 flex items-center gap-2">
              <span className="text-lime-400">✦</span> {t('user.rooms.howItWorks')}
            </p>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li className="flex gap-2">
                <span className="text-lime-400">①</span>
                <span>{t('user.rooms.howItWorksStep1')}</span>
              </li>
              <li className="flex gap-2">
                <span className="text-lime-400">②</span>
                <span>{t('user.rooms.howItWorksStep2')}</span>
              </li>
              <li className="flex gap-2">
                <span className="text-lime-400">③</span>
                <span>{t('user.rooms.howItWorksStep3Prefix')} <b className="text-neutral-200">{t('user.rooms.enterExamMode')}</b>.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-lime-400">④</span>
                <span>{t('user.rooms.howItWorksStep4')}</span>
              </li>
            </ul>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="text-sm font-semibold mb-3 flex items-center gap-2">
              <span className="text-lime-400">🛠</span> {t('user.rooms.hostTools')}
            </p>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>{t('user.rooms.hostToolStart')}</li>
              <li>{t('user.rooms.hostToolExport')}</li>
              <li>{t('user.rooms.hostToolLeaderboard')}</li>
              <li>{t('user.rooms.hostToolVisibility')}</li>
            </ul>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="text-lime-400">📊</span> {t('user.rooms.yourActivity')}
            </p>
            <div className="flex justify-between text-xs text-neutral-400 mb-1.5">
              <span>{t('user.rooms.assessmentsCreatedLabel')}</span>
              <span className="text-neutral-200 font-semibold">{myRooms.length}</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>{t('user.rooms.publicRoomsLiveNow')}</span>
              <span className="text-neutral-200 font-semibold">{publicRooms.length}</span>
            </div>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">{t('user.rooms.createAssessment')}</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-neutral-500 hover:text-white">✕</button>
            </div>

            <label className="block text-sm text-neutral-300 mb-1">{t('user.rooms.roomName')}</label>
            <input
              value={formData.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Weekly DSA Assessment"
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.description')}</label>
            <textarea
              value={formData.description}
              onChange={(event) => updateField('description', event.target.value)}
              rows={2}
              placeholder="What is this room for?"
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.rooms.roomType')}</label>
                <select
                  value={formData.type}
                  onChange={(event) => updateField('type', event.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                >
                  <option value="PUBLIC">{t('user.rooms.public')}</option>
                  <option value="PRIVATE">{t('user.rooms.private')}</option>
                </select>
                <p className="text-[11px] text-neutral-500 mt-1">
                  {formData.type === 'PUBLIC' ? t('user.rooms.listedPublicly') : t('user.rooms.hiddenPrivate')}
                </p>
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.common.language')}</label>
                <select
                  value={formData.language}
                  onChange={(event) => updateField('language', event.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                >
                  {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">
                  {t('admin.problems.difficulty')} <span className="text-neutral-500">({t('user.rooms.pickOneOrMore')})</span>
                </label>
                <div className="flex items-center gap-4 px-1 py-2">
                  {['EASY', 'MEDIUM', 'HARD'].map((level) => (
                    <label key={level} className="flex items-center gap-1.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.difficulties.includes(level)}
                        onChange={() => toggleDifficulty(level)}
                        className="accent-lime-400 w-4 h-4"
                      />
                      <span className={difficultyColor(level)}>{level.charAt(0) + level.slice(1).toLowerCase()}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.rooms.timerDuration')}</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(event) => updateField('duration', Number(event.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.rooms.maxParticipants')}</label>
                <input
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(event) => updateField('maxParticipants', Number(event.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('user.rooms.startTime')} <span className="text-neutral-500">({t('admin.contests.optional')})</span></label>
                <input
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={(event) => updateField('startTime', event.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 mb-5 text-sm text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.fullScreenRequired}
                onChange={(event) => updateField('fullScreenRequired', event.target.checked)}
                className="accent-lime-400 w-4 h-4"
              />
              {t('user.rooms.fullScreenRequiredLabel')}
            </label>

            <label className="block text-sm text-neutral-300 mb-1">
              {t('user.rooms.inviteByEmail')} <span className="text-neutral-500">({t('user.rooms.inviteByEmailNote')})</span>
            </label>
            <textarea
              value={formData.inviteEmails}
              onChange={(event) => updateField('inviteEmails', event.target.value)}
              rows={2}
              placeholder="one@example.com, two@example.com&#10;or one per line"
              className="w-full mb-5 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none text-sm"
            />

            <label className="block text-sm text-neutral-300 mb-2">
              {t('user.rooms.questionsSelected', { count: selectedProblemIds.length })}
            </label>
            <div className="max-h-56 overflow-y-auto border border-neutral-800 rounded-lg divide-y divide-neutral-800 mb-6">
              {filteredProblems.map((problem) => (
                <label
                  key={problem.id}
                  className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-neutral-800/50"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedProblemIds.includes(problem.id)}
                      onChange={() => toggleProblem(problem.id)}
                      className="accent-lime-400 w-4 h-4"
                    />
                    {problem.title}
                  </span>
                  <span className={`text-xs font-medium ${difficultyColor(problem.difficulty)}`}>
                    {problem.difficulty}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleCreateRoom}
                disabled={isCreating}
                className="px-4 py-2 rounded-lg bg-lime-400 text-black text-sm font-semibold hover:bg-lime-300 transition disabled:opacity-60"
              >
                {isCreating ? t('admin.contests.creating') : t('user.rooms.createAssessment')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function RoomCard({ room, onClick }) {
  const { t } = useTranslation()
  return (
    <button
      onClick={onClick}
      className="text-left bg-neutral-900 border border-neutral-800 rounded-xl p-5 hover:border-lime-400/50 transition"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-2 font-semibold text-white">
          <IconFlag className="w-4 h-4 text-lime-400" /> {room.name}
        </span>
        <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${statusBadge(room.status)}`}>
          {room.status}
        </span>
      </div>
      {room.description && <p className="text-xs text-neutral-400 mb-3">{room.description}</p>}
      <div className="flex items-center gap-4 text-[11px] text-neutral-500 flex-wrap">
        <span>⏱ {room.duration} {t('user.rooms.min')}</span>
        <span>👥 {t('user.rooms.max')} {room.maxParticipants}</span>
        <span>{room.language} · {(room.difficulty || '').split(',').map((d) => d.charAt(0) + d.slice(1).toLowerCase()).join(' / ')}</span>
        <span className="font-mono">{room.roomId}</span>
      </div>
    </button>
  )
}

export default RoomsHub
