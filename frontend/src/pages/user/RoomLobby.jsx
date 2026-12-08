import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getRoomInfo, joinRoom, enterExam, startRoom, endRoom, deleteRoom, getRoomParticipants, exportRoomResults, getRoomLeaderboard, requiresVerification, verifyInvite } from '../../services/roomService.js'
import { IconAlert, IconBarChart, IconCheck, IconClipboard, IconClock, IconFlag, IconKey, IconLink, IconLock, IconMaximize, IconRepeat, IconSave, IconSparkle, IconTrophy, IconWrench } from '../../components/Icons.jsx'
import { useTheme } from '../../hooks/useTheme.js'

function difficultyColor(level) {
  if (level === 'EASY') return 'text-blue-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function RoomLobbyPage() {
  const { t } = useTranslation()
  const { roomId } = useParams()
  const navigate = useNavigate()
  const isLight = useTheme()
  const email = localStorage.getItem('email') || ''
  const name = localStorage.getItem('name') || ''

  const [room, setRoom] = useState(null)
  const [participantCount, setParticipantCount] = useState(0)
  const [participant, setParticipant] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isJoining, setIsJoining] = useState(false)
  const [isEntering, setIsEntering] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [linkCopied, setLinkCopied] = useState(false)
  const [showExamWarning, setShowExamWarning] = useState(false)
  const [hostParticipants, setHostParticipants] = useState([])
  const [showHostPanel, setShowHostPanel] = useState(false)
  const [leaderboard, setLeaderboard] = useState([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  const [startsInSeconds, setStartsInSeconds] = useState(null)

  const [needsVerification, setNeedsVerification] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [verifyForm, setVerifyForm] = useState({ name, email, secretKey: '', confirmed: false })
  const [isVerifying, setIsVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState('')
  const [rulesAcknowledged, setRulesAcknowledged] = useState(false)

  const isHost = room && room.creatorEmail === email

  useEffect(() => {
    if (!showExamWarning) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [showExamWarning])

  useEffect(() => {
    async function fetchData() {
      try {
        const info = await getRoomInfo(roomId)
        setRoom(info.room)
        setParticipantCount(info.participantCount)

        const needsVerify = await requiresVerification(roomId)
        setNeedsVerification(needsVerify)
        if (needsVerify && sessionStorage.getItem(`verified_${roomId}`) === email) {
          setIsVerified(true)
        }
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()

    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [roomId])

  useEffect(() => {
    if (!room || !room.startTime) {
      setStartsInSeconds(null)
      return
    }
    function tick() {
      const diff = Math.floor((new Date(room.startTime).getTime() - Date.now()) / 1000)
      setStartsInSeconds(diff > 0 ? diff : 0)
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [room])

  function formatStartsIn(totalSeconds) {
    const d = Math.floor(totalSeconds / 86400)
    const h = Math.floor((totalSeconds % 86400) / 3600)
    const m = Math.floor((totalSeconds % 3600) / 60)
    const s = totalSeconds % 60
    if (d > 0) return `${d}d ${h}h ${m}m`
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  useEffect(() => {
    if (!room) return
    const shouldShowLeaderboard = room.status === 'COMPLETED' || room.status === 'EXPIRED'
    if (!shouldShowLeaderboard) return

    let cancelled = false
    async function fetchLeaderboard() {
      setLeaderboardLoading(true)
      try {
        const board = await getRoomLeaderboard(roomId)
        if (!cancelled) setLeaderboard(board)
      } catch {
        // leaderboard is a nice-to-have here — errors don't need to block the lobby
      } finally {
        if (!cancelled) setLeaderboardLoading(false)
      }
    }
    fetchLeaderboard()
    const interval = setInterval(fetchLeaderboard, 5000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [room, roomId, participant])

  async function handleVerify() {
    if (!verifyForm.confirmed) {
      setVerifyError(t('user.roomLobby.confirmIntegrityRequired'))
      return
    }
    setIsVerifying(true)
    setVerifyError('')
    try {
      await verifyInvite(roomId, {
        name: verifyForm.name,
        email: verifyForm.email,
        secretKey: verifyForm.secretKey,
      })
      sessionStorage.setItem(`verified_${roomId}`, verifyForm.email)
      setIsVerified(true)
    } catch (error) {
      setVerifyError(error.message)
    } finally {
      setIsVerifying(false)
    }
  }

  async function handleJoin() {
    setIsJoining(true)
    setErrorMessage('')
    try {
      const joined = await joinRoom(roomId, { email, name })
      setParticipant(joined)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsJoining(false)
    }
  }

  async function handleConfirmEnter() {
    // Fullscreen must be requested synchronously inside a real click handler —
    // if we wait until after the enterExam() call returns, the browser no
    // longer treats it as a direct user gesture and silently rejects it.
    if (room?.fullScreenRequired) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    }

    setIsEntering(true)
    try {
      await enterExam(roomId, { email, name })
      navigate(`/user/rooms/${roomId}/exam`)
    } catch (error) {
      setErrorMessage(error.message)
      setShowExamWarning(false)
    } finally {
      setIsEntering(false)
    }
  }

  function handleCopyLink() {
    const link = `${window.location.origin}/user/rooms/${roomId}`
    navigator.clipboard.writeText(link)
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
  }

  async function loadHostPanel() {
    setShowHostPanel(true)
    try {
      const list = await getRoomParticipants(roomId)
      setHostParticipants(list)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  async function handleStartRoom() {
    try {
      const updated = await startRoom(roomId, email)
      setRoom(updated)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  async function handleEndRoom() {
    if (!window.confirm(t('user.roomLobby.endRoomConfirm'))) return
    try {
      const updated = await endRoom(roomId, email)
      setRoom(updated)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  async function handleDeleteRoom() {
    if (!window.confirm(t('user.roomLobby.deleteRoomConfirm'))) return
    try {
      await deleteRoom(roomId, email)
      navigate('/user/rooms')
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  async function handleExport() {
    try {
      const csv = await exportRoomResults(roomId, email)
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${roomId}-results.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  if (isLoading) {
    return <p className="text-neutral-500 text-sm">{t('user.roomLobby.loadingRoom')}</p>
  }

  if (!room) {
    return (
      <div>
        <p className="text-red-400 text-sm mb-4">{errorMessage || t('user.roomLobby.roomNotFound')}</p>
        <Link to="/user/rooms" className="text-blue-400 text-sm hover:underline">← {t('user.roomLobby.backToRooms')}</Link>
      </div>
    )
  }

  if (needsVerification && !isVerified && !isHost) {
    return (
      <div className="max-w-md mx-auto">
        <div className="mb-4">
          <h2 className="text-lg font-bold">{room.name}</h2>
          <p className="text-xs text-neutral-500">
            {t('user.roomLobby.hostedBy')} <b className="text-neutral-300">{room.creatorName}</b> · {t('user.roomLobby.minutesCount', { count: room.duration })} · {t('user.roomLobby.problemsCount', { count: room.questionCount })}
          </p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h3 className="font-semibold text-white mb-1">{t('user.roomLobby.verifyYourIdentity')}</h3>
          <p className="text-xs text-neutral-500 mb-5">
            {t('user.roomLobby.verifyInstructionsPrefix')} <span className="text-blue-400">{t('user.roomLobby.secretKey')}</span> {t('user.roomLobby.verifyInstructionsSuffix')}
          </p>

          {verifyError && (
            <p className="text-xs text-red-400 mb-4 px-3 py-2 rounded-lg bg-red-950 border border-red-900">{verifyError}</p>
          )}

          <label className="block text-[11px] uppercase tracking-wide text-neutral-500 mb-1">{t('auth.fullName')}</label>
          <input
            value={verifyForm.name}
            onChange={(event) => setVerifyForm((prev) => ({ ...prev, name: event.target.value }))}
            className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
          />

          <label className="block text-[11px] uppercase tracking-wide text-neutral-500 mb-1">{t('user.roomLobby.emailFromInvitation')}</label>
          <input
            value={verifyForm.email}
            onChange={(event) => setVerifyForm((prev) => ({ ...prev, email: event.target.value }))}
            className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400"
          />

          <label className="block text-[11px] uppercase tracking-wide text-neutral-500 mb-1"><IconKey className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.secretKeyFromInvitation')}</label>
          <input
            value={verifyForm.secretKey}
            onChange={(event) => setVerifyForm((prev) => ({ ...prev, secretKey: event.target.value.toUpperCase() }))}
            placeholder="e.g. 4NHVFQ"
            className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white border border-neutral-700 focus:outline-none focus:border-blue-400 font-mono tracking-widest"
          />

          <label className="flex items-start gap-2 mb-5 text-xs text-neutral-400 cursor-pointer">
            <input
              type="checkbox"
              checked={verifyForm.confirmed}
              onChange={(event) => setVerifyForm((prev) => ({ ...prev, confirmed: event.target.checked }))}
              className="accent-blue-400 w-4 h-4 mt-0.5"
            />
            I confirm that I am the intended recipient of this room invitation and will participate with academic integrity.
          </label>

          <button
            onClick={handleVerify}
            disabled={isVerifying}
            className="w-full py-2.5 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition disabled:opacity-60"
          >
            {isVerifying ? t('user.roomLobby.verifyingEllipsis') : <><IconLock className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.verifyAndProceed')} →</>}
          </button>

          <p className="text-[11px] text-neutral-600 text-center mt-4">
            {t('user.roomLobby.cantFindSecretKey')}
          </p>
        </div>
      </div>
    )
  }

  const alreadyAttempted = participant?.submittedAt

  const isClosed = room.status === 'COMPLETED' || room.status === 'EXPIRED'
  const ruleKeys = [
    'rule1', 'rule2', 'rule3',
    ...(room.fullScreenRequired ? ['rule4', 'rule5'] : []),
    'rule6', 'rule7', 'rule8',
  ]

  return (
    <div>
      <Link to="/user/rooms" className="text-xs text-neutral-500 hover:text-white mb-4 inline-block">← {t('user.roomLobby.backToRooms')}</Link>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <IconFlag className="w-5 h-5 text-blue-400" /> {room.name}
          </h1>
          {room.description && <p className="text-neutral-400 text-sm mt-2 max-w-2xl">{room.description}</p>}
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            <span className="font-mono text-xs bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg">{room.roomId}</span>
            <button onClick={handleCopyLink} className="text-blue-400 text-xs hover:underline">
              {linkCopied ? <><IconCheck className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.linkCopied')}</> : <><IconLink className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.copyJoinLink')}</>}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded font-mono ${
            room.type === 'PRIVATE' ? 'bg-neutral-800 text-neutral-400' : 'bg-blue-400/10 text-blue-400'
          }`}>
            {room.type}
          </span>
          <span className="text-xs px-2 py-1 rounded font-mono bg-neutral-800 text-neutral-300">
            {room.status}
          </span>
        </div>
      </div>

      {errorMessage && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-sm">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-neutral-800 border border-neutral-800 rounded-xl overflow-hidden my-6">
        <InfoRow label={t('user.roomLobby.creator')} value={room.creatorName} />
        <InfoRow label={t('user.roomLobby.questions')} value={room.questionCount} />
        <InfoRow label={t('admin.common.language')} value={room.language} />
        <InfoRow label={t('admin.problems.difficulty')} value={
          <span className="space-x-1.5">
            {(room.difficulty || '').split(',').map((d) => (
              <span key={d} className={difficultyColor(d)}>{d.charAt(0) + d.slice(1).toLowerCase()}</span>
            ))}
          </span>
        } />
        <InfoRow label={t('user.roomLobby.duration')} value={`${room.duration} ${t('user.rooms.min')}`} />
        <InfoRow label={t('user.roomLobby.participants')} value={`${participantCount}${room.maxParticipants ? ` / ${room.maxParticipants}` : ''}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {isClosed ? (
              <section className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <IconTrophy className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('nav.leaderboard')}
                  </p>
                  <Link to={`/leaderboard/${roomId}`} className="text-[11px] text-blue-400 hover:underline">
                    {t('user.roomLobby.fullView')} →
                  </Link>
                </div>

                {leaderboardLoading && leaderboard.length === 0 ? (
                  <p className="text-neutral-500 text-xs">{t('common.loading')}</p>
                ) : leaderboard.length === 0 ? (
                  <p className="text-neutral-500 text-xs">{t('user.roomLobby.noOneFinished')}</p>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.slice(0, 8).map((entry) => (
                      <div key={entry.rank} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-neutral-300">
                          <span className="text-neutral-500 w-4">{entry.rank}</span>
                          {entry.name}
                        </span>
                        <span className="text-blue-400 font-semibold">{entry.score}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
        ) : (
          <section className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="text-blue-400"><IconSparkle className="w-4 h-4" /></span> {t('user.roomLobby.whatToExpect')}
              </p>
              <ul className="space-y-3 text-xs text-neutral-400">
                <li className="flex gap-2">
                  <span className="text-blue-400"><IconClock className="w-4 h-4" /></span>
                  <span>{t('user.roomLobby.expectStep1Prefix')} <b className="text-neutral-200">{t('user.roomLobby.enterRoomMode')}</b> {t('user.roomLobby.expectStep1Suffix')}</span>
                </li>
                {room.fullScreenRequired && (
                  <li className="flex gap-2">
                    <span className="text-blue-400"><IconMaximize className="w-4 h-4" /></span>
                    <span>{t('user.roomLobby.expectFullScreenRequired')}</span>
                  </li>
                )}
                <li className="flex gap-2">
                  <span className="text-blue-400"><IconRepeat className="w-4 h-4" /></span>
                  <span>{t('user.roomLobby.expectOneAttemptPrefix')} <b className="text-neutral-200">{t('user.roomLobby.oneAttemptOnly')}</b>. {t('user.roomLobby.expectOneAttemptSuffix')}</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400"><IconSave className="w-4 h-4" /></span>
                  <span>{t('user.roomLobby.expectAutoSave')}</span>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold mb-3 text-red-400 flex items-center gap-2">
                <span><IconAlert className="w-4 h-4" /></span> {t('user.roomLobby.warnings')}
              </p>
              <ul className="space-y-3 text-xs text-neutral-400">
                <li className="flex gap-2"><span className="text-red-400">•</span><span>{t('user.roomLobby.warning1Prefix')} <b className="text-red-400">{t('user.roomLobby.warning1Bold')}</b> {t('user.roomLobby.warning1Suffix')}</span></li>
                <li className="flex gap-2"><span className="text-red-400">•</span><span>{t('user.roomLobby.warning2')}</span></li>
                <li className="flex gap-2"><span className="text-red-400">•</span><span>{t('user.roomLobby.warning3')}</span></li>
              </ul>
            </div>
          </section>
        )}

        <aside className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-4">
          {room.startTime && (
            <>
              {startsInSeconds !== null && startsInSeconds > 0 && (
                <div className="rounded-lg bg-yellow-400/10 border border-yellow-400/30 px-4 py-3">
                  <p className="text-[11px] text-yellow-400 font-semibold uppercase tracking-wide">{t('user.roomLobby.startsIn')}</p>
                  <p className="font-mono text-2xl font-bold text-yellow-300">{formatStartsIn(startsInSeconds)}</p>
                </div>
              )}
              <p className="text-xs text-yellow-400/90">
                ⏰ {t('user.roomLobby.fixedSchedulePrefix')} {new Date(room.startTime).toLocaleString()} → {t('user.roomLobby.fixedScheduleSuffix', { minutes: room.duration })}
              </p>
            </>
          )}

          {alreadyAttempted ? (
            <div className="px-4 py-3 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-300 text-sm">
              {t('user.roomLobby.alreadyAttempted')}
              <Link to={`/leaderboard/${roomId}`} className="text-blue-400 hover:underline ml-2">{t('user.roomLobby.viewLeaderboard')} →</Link>
            </div>
          ) : !participant ? (
            isClosed ? (
              <p className="text-sm text-neutral-500">{t('user.roomLobby.noLongerAcceptingParticipants')}</p>
            ) : (
              <button
                onClick={handleJoin}
                disabled={isJoining}
                className="w-full py-3 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition disabled:opacity-60"
              >
                {isJoining ? t('user.rooms.joining') : t('user.rooms.join')}
              </button>
            )
          ) : (
            <button
              onClick={() => setShowExamWarning(true)}
              className="w-full py-3 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition"
            >
              {t('user.roomLobby.enterRoomMode')} →
            </button>
          )}

          {!isClosed && (
            <div className="mt-auto pt-4 border-t border-neutral-800">
              <p className="text-[11px] uppercase tracking-wide text-neutral-500 mb-2">{t('user.roomLobby.questionPalette')}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-neutral-400">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-400 inline-block" /> {t('user.roomLobby.answered')}</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm border border-neutral-700 inline-block" /> {t('user.roomLobby.unanswered')}</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm border border-purple-500 inline-block" /> {t('user.roomLobby.markedForReview')}</span>
              </div>
            </div>
          )}
        </aside>
      </div>

      {!isClosed && (
        <section className="mt-6 bg-neutral-900 border border-neutral-800 rounded-xl p-5">
          <p className="text-sm font-semibold mb-4"><IconClipboard className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.roomRules')}</p>
          {room.fullScreenRequired && (
            <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-lg px-4 py-3 mb-4 text-xs text-neutral-300">
              <b className="text-yellow-400">{t('user.roomLobby.proctoringNotice')}</b> {t('user.roomLobby.proctoringNoticeText')}
            </div>
          )}
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 text-xs text-neutral-400">
            {ruleKeys.map((key, index) => (
              <li key={key} className="flex gap-3">
                <span className="w-5 h-5 shrink-0 rounded-full bg-blue-400/10 text-blue-400 text-[11px] font-semibold flex items-center justify-center">{index + 1}</span>
                <span>{t(`user.roomLobby.${key}`, { minutes: room.duration })}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {isHost && (
        <section className="mt-6 bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <button onClick={loadHostPanel} className="text-sm text-neutral-400 hover:text-white mb-4">
              <IconWrench className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.hostControls')} {showHostPanel ? '▲' : '▼'}
            </button>
            {showHostPanel && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button onClick={handleStartRoom} className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs hover:text-blue-400">{t('user.roomLobby.startRoom')}</button>
                  <button onClick={handleEndRoom} className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs hover:text-yellow-400">{t('user.roomLobby.endRoom')}</button>
                  <button onClick={handleExport} className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs hover:text-blue-400">{t('user.roomLobby.exportResultsCsv')}</button>
                  <Link to={`/leaderboard/${roomId}`} className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs hover:text-blue-400">{t('user.roomLobby.liveLeaderboard')}</Link>
                  <button onClick={handleDeleteRoom} className="px-3 py-1.5 rounded-lg bg-red-950 border border-red-900 text-xs text-red-400 hover:bg-red-900">{t('user.roomLobby.deleteRoom')}</button>
                </div>

                <p className="text-sm font-semibold text-neutral-300 mb-1">
                  <IconBarChart className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.detailedLeaderboard')} <span className="text-neutral-500 font-normal">({t('user.roomLobby.hostViewNote')})</span>
                </p>
                <div className="border border-neutral-800 rounded-xl divide-y divide-neutral-800">
                  {hostParticipants.length === 0 ? (
                    <p className="text-neutral-500 text-sm p-4">{t('user.roomLobby.noParticipantsYet')}</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-[11px] text-neutral-500 uppercase tracking-wide border-b border-neutral-800">
                            <th className="px-4 py-2 font-medium">{t('common.name')}</th>
                            <th className="px-4 py-2 font-medium">{t('auth.email')}</th>
                            <th className="px-4 py-2 font-medium">{t('user.roomLobby.status')}</th>
                            <th className="px-4 py-2 font-medium text-right">{t('user.roomLobby.score')}</th>
                            <th className="px-4 py-2 font-medium text-right">{t('user.roomLobby.timeTaken')}</th>
                            <th className="px-4 py-2 font-medium text-right">{t('user.roomLobby.violations')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...hostParticipants].sort((a, b) => b.score - a.score).map((p) => (
                            <tr key={p.id} className="border-b border-neutral-800 last:border-b-0">
                              <td className="px-4 py-2 font-medium">{p.userName}</td>
                              <td className="px-4 py-2 text-neutral-400">{p.userEmail}</td>
                              <td className="px-4 py-2">
                                {p.submittedAt ? (
                                  <span className="text-blue-400"><IconCheck className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.submitted')}</span>
                                ) : p.attempted ? (
                                  <span className="text-yellow-400">⏳ {t('user.roomLobby.inProgress')}</span>
                                ) : (
                                  <span className="text-neutral-500">{t('user.roomLobby.joined')}</span>
                                )}
                              </td>
                              <td className="px-4 py-2 text-right font-semibold text-blue-400">{p.score}</td>
                              <td className="px-4 py-2 text-right text-neutral-400 font-mono text-xs">
                                {p.timeTakenSeconds != null
                                  ? `${Math.floor(p.timeTakenSeconds / 60)}m ${p.timeTakenSeconds % 60}s`
                                  : '—'}
                              </td>
                              <td className="px-4 py-2 text-right text-neutral-400">{p.violationCount || 0}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
        </section>
      )}

      {showExamWarning && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 py-4 overflow-hidden">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto overscroll-contain bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-base mb-4"><IconClipboard className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.roomRules')}</h3>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-neutral-300 mb-5">
              <li className="flex gap-2">
                <span className="text-blue-400 shrink-0"><IconCheck className="w-3.5 h-3.5" /></span>
                {t('user.roomLobby.rule1', { minutes: room.duration })}
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 shrink-0"><IconCheck className="w-3.5 h-3.5" /></span>
                {t('user.roomLobby.rule2')}
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 shrink-0"><IconCheck className="w-3.5 h-3.5" /></span>
                {t('user.roomLobby.rule3')}
              </li>
              {room.fullScreenRequired && (
                <>
                  <li className="flex gap-2">
                    <span className="text-red-400 shrink-0"><IconAlert className="w-3.5 h-3.5" /></span>
                    {t('user.roomLobby.rule4')}
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-400 shrink-0"><IconAlert className="w-3.5 h-3.5" /></span>
                    {t('user.roomLobby.rule5')}
                  </li>
                </>
              )}
              <li className="flex gap-2">
                <span className="text-blue-400 shrink-0"><IconCheck className="w-3.5 h-3.5" /></span>
                {t('user.roomLobby.rule6')}
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 shrink-0"><IconCheck className="w-3.5 h-3.5" /></span>
                {t('user.roomLobby.rule7')}
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 shrink-0"><IconCheck className="w-3.5 h-3.5" /></span>
                {t('user.roomLobby.rule8')}
              </li>
            </ul>

            {room.fullScreenRequired && (
              <div className="bg-red-950/50 border border-red-900 rounded-lg p-3 mb-5">
                <p className="text-red-400 text-xs font-semibold mb-1"><IconAlert className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.roomLobby.proctoringNotice')}</p>
                <p className="text-red-300/80 text-xs">
                  {t('user.roomLobby.proctoringNoticeText')}
                </p>
              </div>
            )}

            <label className="flex items-start gap-2 mb-5 text-xs text-neutral-400 cursor-pointer">
              <input
                type="checkbox"
                checked={rulesAcknowledged}
                onChange={(event) => setRulesAcknowledged(event.target.checked)}
                className="accent-blue-400 w-4 h-4 mt-0.5"
              />
              {t('user.roomLobby.rulesAcknowledgeLabel')}
            </label>

            <div className="flex gap-2">
              <button
                onClick={() => setShowExamWarning(false)}
                className="px-4 py-2.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('user.roomLobby.notYet')}
              </button>
              <button
                onClick={handleConfirmEnter}
                disabled={isEntering || !rulesAcknowledged}
                className="flex-1 py-2.5 rounded-lg bg-blue-400 text-black text-sm font-semibold hover:bg-blue-300 transition disabled:opacity-40"
              >
                {isEntering ? t('user.roomLobby.startingEllipsis') : `▷ ${t('user.roomLobby.startRoomNow')}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="bg-neutral-900 px-5 py-4">
      <p className="text-[11px] text-neutral-500 uppercase tracking-wide">{label}</p>
      <p className="text-white font-semibold">{value}</p>
    </div>
  )
}

export default RoomLobbyPage
