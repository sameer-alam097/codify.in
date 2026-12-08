import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Editor from '@monaco-editor/react'
import {
  getRoomInfo, enterExam, getRoomQuestions, getMyRoomSubmissions,
  autoSaveQuestion, submitQuestion, finishExam, reportRoomViolation,
} from '../../services/roomService.js'
import { runCode } from '../../services/executionService.js'
import { useTheme } from '../../hooks/useTheme.js'
import ThemeToggle from '../../components/ThemeToggle.jsx'
import { LANGUAGES, getStarterCode, getMonacoLanguage } from '../../utils/languages.js'

function parseTestCases(rawTestCases) {
  if (!rawTestCases) return []
  return rawTestCases
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const [input, output] = line.split('=>').map((part) => part.trim())
      return { input, output }
    })
}

function toPascalCase(title) {
  if (!title) return 'Main'
  const cleaned = title.replace(/[^a-zA-Z0-9 ]/g, ' ')
  const words = cleaned.split(' ').filter(Boolean)
  const pascal = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('')
  return pascal || 'Main'
}

function formatCountdown(totalSeconds) {
  if (totalSeconds <= 0) return '00:00'
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return h > 0
    ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function ExamRoom() {
  const { t } = useTranslation()
  const { roomId } = useParams()
  const navigate = useNavigate()
  const isLight = useTheme()
  const email = localStorage.getItem('email') || ''
  const name = localStorage.getItem('name') || ''

  const [room, setRoom] = useState(null)
  const [participant, setParticipant] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({}) // questionId -> { code, language, status, markedForReview }
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [secondsLeft, setSecondsLeft] = useState(0)
  const [violationWarning, setViolationWarning] = useState('')
  const [showFinishConfirm, setShowFinishConfirm] = useState(false)
  const [showPalette, setShowPalette] = useState(true)

  const [isRunning, setIsRunning] = useState(false)
  const [runResults, setRunResults] = useState([])
  const [runError, setRunError] = useState('')
  const [activeCase, setActiveCase] = useState(0)
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false)
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)

  const containerRef = useRef(null)
  const resultSectionRef = useRef(null)
  const intentionalNavRef = useRef(false)
  const hasFinishedRef = useRef(false)
  const answersRef = useRef({})
  const currentIndexRef = useRef(0)
  const questionsRef = useRef([])

  useEffect(() => { answersRef.current = answers }, [answers])
  useEffect(() => { currentIndexRef.current = currentIndex }, [currentIndex])
  useEffect(() => { questionsRef.current = questions }, [questions])

  useEffect(() => {
    if (!resultSectionRef.current) return
    resultSectionRef.current.scrollTo({
      top: resultSectionRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [runResults, runError])

  // ---------- initial load: room, resume/start exam, questions, saved answers ----------
  useEffect(() => {
    async function fetchData() {
      try {
        const info = await getRoomInfo(roomId)
        setRoom(info.room)

        const enteredParticipant = await enterExam(roomId, { email, name })
        setParticipant(enteredParticipant)

        const endsAt = new Date(enteredParticipant.endsAt).getTime()
        setSecondsLeft(Math.max(0, Math.floor((endsAt - Date.now()) / 1000)))

        const [qs, mySubs] = await Promise.all([
          getRoomQuestions(roomId),
          getMyRoomSubmissions(roomId, email),
        ])
        setQuestions(qs)

        const initialAnswers = {}
        qs.forEach((q) => {
          const existing = mySubs.find((s) => s.questionId === q.id)
          initialAnswers[q.id] = existing
            ? { code: existing.code, language: existing.language, status: existing.status, markedForReview: existing.markedForReview }
            : { code: getStarterCode('Java', toPascalCase(q.title)), language: 'Java', status: 'UNATTEMPTED', markedForReview: false }
        })
        setAnswers(initialAnswers)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  function finishAndLeave() {
    intentionalNavRef.current = true
    hasFinishedRef.current = true
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
    navigate(`/leaderboard/${roomId}`)
  }

  const doFinish = useCallback(async () => {
    if (hasFinishedRef.current) return
    hasFinishedRef.current = true
    try {
      await finishExam(roomId, { email, name })
    } catch {
      // best-effort — still leave the exam
    }
    intentionalNavRef.current = true
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
    navigate(`/leaderboard/${roomId}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, email, navigate])

  // ---------- fullscreen enforcement ----------
  useEffect(() => {
    if (!room || !room.fullScreenRequired) return

    const el = containerRef.current
    if (el && !document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    }

    function handleFullscreenChange() {
      if (!document.fullscreenElement && !intentionalNavRef.current && !hasFinishedRef.current) {
        handleViolation(t('user.examRoom.exitedFullScreen'))
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room])

  const handleViolation = useCallback(async (reason) => {
    try {
      const updated = await reportRoomViolation(roomId, email)
      setParticipant(updated)
      if (updated.submittedAt) {
        setErrorMessage(t('user.examRoom.autoSubmittedTooManyViolations'))
        intentionalNavRef.current = true
        hasFinishedRef.current = true
        setTimeout(() => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {})
          }
          navigate(`/leaderboard/${roomId}`)
        }, 2000)
      } else {
        setViolationWarning(`⚠ ${reason} (${t('user.examRoom.violationWarningSuffix', { count: updated.violationCount })})`)
        setTimeout(() => setViolationWarning(''), 5000)
      }
    } catch {
      // ignore — don't block the exam if the ping fails
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, email, navigate])

  // ---------- countdown + auto-submit on timeout ----------
  useEffect(() => {
    if (isLoading || !participant) return
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          doFinish()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, participant])

  // ---------- exit = immediate submit (tab close / navigate away) ----------
  useEffect(() => {
    function handlePageHide() {
      if (hasFinishedRef.current || intentionalNavRef.current) return
      const payload = JSON.stringify({ email, name })
      navigator.sendBeacon?.(
        `http://localhost:8080/api/rooms/${roomId}/finish`,
        new Blob([payload], { type: 'application/json' })
      )
    }
    function handleBeforeUnload(event) {
      if (hasFinishedRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [roomId, email, name])

  // ---------- autosave every 5s ----------
  useEffect(() => {
    if (isLoading || !participant) return
    const interval = setInterval(() => {
      const q = questionsRef.current[currentIndexRef.current]
      const answer = answersRef.current[q?.id]
      if (!q || !answer) return
      autoSaveQuestion(roomId, {
        email, questionId: q.id, code: answer.code, language: answer.language, markedForReview: answer.markedForReview,
      }).catch(() => {})
    }, 5000)
    return () => clearInterval(interval)
  }, [isLoading, participant, roomId, email])

  function updateAnswer(questionId, patch) {
    setAnswers((prev) => ({ ...prev, [questionId]: { ...prev[questionId], ...patch } }))
  }

  function runCodeWithTimeout(payload) {
    return Promise.race([
      runCode(payload),
      new Promise((_, reject) => setTimeout(() => reject(new Error(t('user.examRoom.executionTimedOut'))), 20000)),
    ])
  }

  async function handleRun() {
    setIsRunning(true)
    setRunError('')
    setRunResults([])
    try {
      const q = questions[currentIndex]
      const answer = answers[q?.id]
      if (!q || !answer) {
        throw new Error(t('user.examRoom.questionNotLoaded'))
      }
      const testCases = parseTestCases(q.testCases)
      if (testCases.length === 0) {
        throw new Error(t('user.problemDetail.noTestCasesYet'))
      }

      const casesToRun = testCases.slice(0, 10)
      const results = []
      for (let i = 0; i < casesToRun.length; i++) {
        const result = await runCodeWithTimeout({ code: answer.code, language: answer.language, input: casesToRun[i].input })
        results.push(result)
        setRunResults([...results])
      }
    } catch (error) {
      console.error('Exam Run failed:', error)
      setRunError(error.message || t('user.examRoom.somethingWentWrongRunning'))
    } finally {
      setIsRunning(false)
    }
  }

  async function handleSubmitQuestion() {
    setShowSubmitConfirm(false)
    setIsSubmittingQuestion(true)
    try {
      const q = questions[currentIndex]
      const answer = answers[q?.id]
      if (!q || !answer) {
        throw new Error(t('user.examRoom.questionNotLoaded'))
      }

      const testCases = parseTestCases(q.testCases).slice(0, 10)
      let allPassed = testCases.length > 0
      for (const tc of testCases) {
        const result = await runCodeWithTimeout({ code: answer.code, language: answer.language, input: tc.input })
        if (result.status !== 'Success' || (result.output || '').trim() !== (tc.output || '').trim()) {
          allPassed = false
          break
        }
      }
      const status = allPassed ? 'ACCEPTED' : 'FAILED'
      const marks = allPassed ? (q.points || 0) : 0
      await submitQuestion(roomId, { email, questionId: q.id, code: answer.code, language: answer.language, status, marks })
      updateAnswer(q.id, { status })
    } catch (error) {
      console.error('Exam Submit failed:', error)
      setErrorMessage(error.message || t('user.examRoom.somethingWentWrongSubmitting'))
      setTimeout(() => setErrorMessage(''), 6000)
    } finally {
      setIsSubmittingQuestion(false)
    }
  }

  function goToQuestion(index) {
    setRunResults([])
    setRunError('')
    setActiveCase(0)
    setCurrentIndex(index)
  }

  if (isLoading) {
    return <div className="h-screen bg-black text-white flex items-center justify-center text-sm text-neutral-500">{t('user.examRoom.loadingExam')}</div>
  }

  if (errorMessage && !participant) {
    return (
      <div className="h-screen bg-black text-white flex flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-red-400 text-sm">{errorMessage}</p>
      </div>
    )
  }

  const q = questions[currentIndex]
  const answer = q ? answers[q.id] : null
  const testCases = q ? parseTestCases(q.testCases) : []
  const isTimeCritical = secondsLeft <= 60
  const answeredCount = questions.filter((qq) => ['ACCEPTED', 'FAILED', 'ANSWERED'].includes(answers[qq.id]?.status)).length
  const markedCount = questions.filter((qq) => answers[qq.id]?.markedForReview).length

  return (
    <div ref={containerRef} className="h-screen bg-black text-white flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3 border-b border-neutral-800 shrink-0">
        <span className="text-sm font-semibold">🔒 {t('user.examRoom.assessmentModePrefix')} {room.name}</span>
        <div className="flex items-center gap-4">
          {violationWarning && <span className="text-xs text-yellow-400 animate-pulse">{violationWarning}</span>}
          {errorMessage && (
            <span className="text-xs text-red-400 max-w-xs truncate" title={errorMessage}>⚠ {errorMessage}</span>
          )}
          <button onClick={() => setShowFinishConfirm(true)} className="text-xs px-3 py-1.5 rounded-lg border border-red-900 text-red-400 hover:bg-red-950">
            {t('user.examRoom.submitExam')}
          </button>
          <ThemeToggle />
          <span className={`font-mono text-sm px-3 py-1 rounded-lg border ${isTimeCritical ? 'border-red-600 text-red-400' : 'border-neutral-800 text-neutral-300'}`}>
            ⏱ {formatCountdown(secondsLeft)}
          </span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {showPalette && (
          <div className="w-56 border-r border-neutral-800 overflow-y-auto p-4 shrink-0">
            <p className="text-[11px] text-neutral-500 mb-3">
              {t('user.examRoom.answeredMarkedCount', { answered: answeredCount, total: questions.length, marked: markedCount })}
            </p>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((qq, index) => {
                const st = answers[qq.id]
                const isAnswered = ['ACCEPTED', 'FAILED', 'ANSWERED'].includes(st?.status)
                const isMarked = st?.markedForReview
                return (
                  <button
                    key={qq.id}
                    onClick={() => goToQuestion(index)}
                    className={`w-9 h-9 rounded-lg text-xs font-medium flex items-center justify-center border transition
                      ${index === currentIndex ? 'ring-2 ring-lime-400' : ''}
                      ${isMarked ? 'border-purple-500 text-purple-300' : isAnswered ? 'bg-lime-400 text-black border-lime-400' : 'border-neutral-700 text-neutral-400'}`}
                  >
                    {index + 1}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-[11px] text-neutral-500">
              <p><span className="inline-block w-2.5 h-2.5 rounded-sm bg-lime-400 mr-1.5" />{t('user.roomLobby.answered')}</p>
              <p><span className="inline-block w-2.5 h-2.5 rounded-sm border border-neutral-700 mr-1.5" />{t('user.roomLobby.unanswered')}</p>
              <p><span className="inline-block w-2.5 h-2.5 rounded-sm border border-purple-500 mr-1.5" />{t('user.examRoom.marked')}</p>
            </div>
          </div>
        )}

        <div className="w-1/2 border-r border-neutral-800 overflow-y-auto p-6">
          <button onClick={() => setShowPalette((p) => !p)} className="text-xs text-neutral-500 hover:text-white mb-3">
            {showPalette ? `‹ ${t('user.examRoom.hidePalette')}` : `› ${t('user.examRoom.showPalette')}`}
          </button>
          <h2 className="text-xl font-bold mb-1">Q{currentIndex + 1}. {q?.title}</h2>
          <p className="text-xs text-neutral-500 mb-4">{q?.topic} · {q?.difficulty} · {q?.points} {t('user.problems.pts')}</p>
          <p className="text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed">{q?.description}</p>
          {q?.constraints && (
            <div className="mt-4">
              <p className="text-sm font-semibold mb-1">{t('admin.problems.constraints')}</p>
              <p className="text-sm text-neutral-400 whitespace-pre-wrap">{q.constraints}</p>
            </div>
          )}

          <label className="flex items-center gap-2 mt-6 text-sm text-purple-300 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={!!answer?.markedForReview}
              onChange={(event) => updateAnswer(q.id, { markedForReview: event.target.checked })}
              className="accent-purple-500 w-4 h-4"
            />
            {t('user.examRoom.markForReview')}
          </label>

          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-1.5 rounded-lg border border-neutral-700 text-sm disabled:opacity-40"
            >
              ← {t('user.examRoom.previous')}
            </button>
            <button
              onClick={() => goToQuestion(Math.min(questions.length - 1, currentIndex + 1))}
              disabled={currentIndex === questions.length - 1}
              className="px-4 py-1.5 rounded-lg border border-neutral-700 text-sm disabled:opacity-40"
            >
              {t('user.examRoom.next')} →
            </button>
          </div>
        </div>

        <div className="w-1/2 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800">
            <select
              value={answer?.language}
              onChange={(event) => {
                const lang = event.target.value
                updateAnswer(q.id, { language: lang, code: getStarterCode(lang, toPascalCase(q.title)) })
              }}
              className="bg-neutral-900 text-sm text-white border border-neutral-800 rounded-lg px-2 py-1"
            >
              {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
            </select>

            <div className="flex items-center gap-2">
              <button onClick={handleRun} disabled={isRunning} className="px-4 py-1.5 rounded-lg border border-neutral-700 text-sm disabled:opacity-60">
                {isRunning ? t('user.problemDetail.runningEllipsis') : t('user.problemDetail.run')}
              </button>
              <button onClick={() => setShowSubmitConfirm(true)} disabled={isSubmittingQuestion} className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium disabled:opacity-60">
                {isSubmittingQuestion ? t('user.problemDetail.submittingEllipsis') : t('user.examRoom.submitCode')}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={getMonacoLanguage(answer?.language)}
              value={answer?.code}
              onChange={(value) => updateAnswer(q.id, { code: value || '' })}
              theme={isLight ? 'light' : 'vs-dark'}
              options={{ fontSize: 14, minimap: { enabled: false } }}
            />
          </div>

          <div className="h-64 shrink-0 border-t border-neutral-800 flex flex-col overflow-hidden">
            <div className="p-4 pb-3 shrink-0">
              <p className="text-sm font-semibold mb-3 text-neutral-300">{t('user.problemDetail.terminalTestCases')}</p>

              <div className="flex items-center gap-2 flex-wrap">
                {testCases.length === 0 ? (
                  <span className="text-xs text-neutral-500">{t('user.problemDetail.noTestCasesAddedYet')}</span>
                ) : (
                  testCases.slice(0, 10).map((testCase, index) => {
                    const caseResult = runResults[index]
                    const passed = caseResult && caseResult.status === 'Success' && (caseResult.output || '').trim() === testCase.output.trim()
                    const failed = caseResult && !passed
                    return (
                      <button
                        key={index}
                        onClick={() => setActiveCase(index)}
                        className={
                          activeCase === index
                            ? 'px-3 py-1 rounded-lg text-xs bg-lime-400 text-black font-semibold'
                            : passed
                              ? 'px-3 py-1 rounded-lg text-xs bg-neutral-900 border border-lime-700 text-lime-400'
                              : failed
                                ? 'px-3 py-1 rounded-lg text-xs bg-neutral-900 border border-red-700 text-red-400'
                                : 'px-3 py-1 rounded-lg text-xs bg-neutral-900 border border-neutral-800 text-neutral-400'
                        }
                      >
                        {t('user.problemDetail.caseNumber', { number: index + 1 })} {passed ? '✓' : failed ? '✗' : ''}
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            <div ref={resultSectionRef} className="flex-1 min-h-0 overflow-y-auto px-4 pb-4">
              {testCases.length > 0 && (
                <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm font-mono">
                  <p className="text-neutral-500 text-xs mb-1">{t('user.problemDetail.input')}</p>
                  <p className="text-neutral-200 mb-2">{testCases[activeCase]?.input}</p>
                  <p className="text-neutral-500 text-xs mb-1">{t('user.problemDetail.expectedOutput')}</p>
                  <p className="text-neutral-200">{testCases[activeCase]?.output}</p>
                </div>
              )}

              {runError && (
                <div className="mt-3 bg-red-950 border border-red-900 rounded-lg p-3 text-sm text-red-400">
                  {runError}
                </div>
              )}

              {isRunning && !runResults[activeCase] && (
                <p className="mt-3 text-xs text-neutral-500">{t('user.problemDetail.runningCase', { number: activeCase + 1 })}</p>
              )}

              {runResults[activeCase] && (() => {
                const runResult = runResults[activeCase]
                const expected = testCases[activeCase]?.output || ''
                const isCorrect = runResult.status === 'Success' && (runResult.output || '').trim() === expected.trim()
                return (
                  <div className="mt-3 bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm font-mono">
                    <p className={`text-sm font-semibold mb-2 ${isCorrect ? 'text-lime-400' : 'text-red-400'}`}>
                      {runResult.status !== 'Success' ? `❌ ${t('user.problemDetail.failedToRun')}` : isCorrect ? `✅ ${t('user.problemDetail.correctOutput')}` : `❌ ${t('user.problemDetail.wrongOutput')}`}
                    </p>
                    <p className="text-neutral-500 text-xs mb-2">
                      {t('user.problemDetail.executionStatus')}: {runResult.status}
                      {runResult.timeSeconds != null && ` · ${t('user.problemDetail.runtime')}: ${Math.round(runResult.timeSeconds * 1000)} ms`}
                      {runResult.memoryMb != null && ` · ${t('user.problemDetail.memory')}: ${runResult.memoryMb.toFixed(1)} MB`}
                    </p>
                    {runResult.output && (
                      <>
                        <p className="text-neutral-500 text-xs mb-1">{t('user.problemDetail.yourOutput')}</p>
                        <p className="text-neutral-200 mb-2 whitespace-pre-wrap">{runResult.output}</p>
                      </>
                    )}
                    {runResult.error && (
                      <>
                        <p className="text-neutral-500 text-xs mb-1">{t('user.problemDetail.error')}</p>
                        <p className="text-red-400 whitespace-pre-wrap">{runResult.error}</p>
                      </>
                    )}
                  </div>
                )
              })()}

              {answer?.status && answer.status !== 'UNATTEMPTED' && answer.status !== 'ANSWERED' && (
                <div className={`mt-3 rounded-lg p-3 text-sm border ${
                  answer.status === 'ACCEPTED' ? 'bg-lime-950 border-lime-900' : 'bg-red-950 border-red-900'
                }`}>
                  <p className={`font-semibold ${answer.status === 'ACCEPTED' ? 'text-lime-400' : 'text-red-400'}`}>
                    {answer.status === 'ACCEPTED' ? `✅ ${t('user.examRoom.questionSolved')}` : `❌ ${t('user.examRoom.notAcceptedYet')}`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-base mb-2">{t('user.problemDetail.submitSolutionQuestion')}</h3>
            <p className="text-neutral-400 text-sm mb-6">
              {t('user.problemDetail.submitConfirmMessage')}
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowSubmitConfirm(false)} className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700">
                {t('common.no')}
              </button>
              <button onClick={handleSubmitQuestion} className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium">
                {t('user.problemDetail.yesSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showFinishConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-base mb-2">{t('user.examRoom.submitWholeExamQuestion')}</h3>
            <p className="text-neutral-400 text-sm mb-6">
              {t('user.examRoom.answeredCountFinalizeNote', { answered: answeredCount, total: questions.length })}
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowFinishConfirm(false)} className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700">
                {t('user.examRoom.keepWorking')}
              </button>
              <button onClick={doFinish} className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-500">
                {t('user.examRoom.submitExam')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExamRoom
