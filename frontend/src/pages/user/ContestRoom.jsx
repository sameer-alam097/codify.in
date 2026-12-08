import { useEffect, useRef, useState, useCallback } from 'react'
import { IconLock, IconCheck, IconX, IconXCircle, IconCheckCircle } from '../../components/Icons.jsx'
import { useParams, useNavigate } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import { getContest, getContestProblems, getContestStatus, reportContestViolation } from '../../services/contestService.js'
import { createSubmission } from '../../services/submissionService.js'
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

function difficultyColor(level) {
  if (level === 'EASY') return 'text-blue-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function ContestRoom() {
  const { contestId } = useParams()
  const navigate = useNavigate()
  const isLight = useTheme()
  const email = localStorage.getItem('email') || ''
  const name = localStorage.getItem('name') || ''

  const [contest, setContest] = useState(null)
  const [problems, setProblems] = useState([])
  const [solvedIds, setSolvedIds] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('Java')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [violationWarning, setViolationWarning] = useState('')
  const [showExitConfirm, setShowExitConfirm] = useState(false)

  const [isRunning, setIsRunning] = useState(false)
  const [runResults, setRunResults] = useState([])
  const [runError, setRunError] = useState('')
  const [activeCase, setActiveCase] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState(null)

  const containerRef = useRef(null)
  const resultSectionRef = useRef(null)
  const intentionalNavRef = useRef(false)
  const kickedRef = useRef(false)

  // ---------- load contest, problems, status ----------
  useEffect(() => {
    async function fetchData() {
      try {
        const [contestInfo, probs, status] = await Promise.all([
          getContest(contestId),
          getContestProblems(contestId),
          getContestStatus(contestId, email),
        ])

        if (!status.joined) {
          navigate('/user/contests')
          return
        }

        if (contestInfo.startsAt && new Date(contestInfo.startsAt) > new Date()) {
          // Can happen if the host pushed the start time later via "Edit dates"
          // after this person had already joined — send them back rather than
          // letting them work in a room that isn't supposed to be open yet.
          navigate('/user/contests')
          return
        }

        setContest(contestInfo)
        setProblems(probs)
        setSolvedIds(status.solvedProblemIds || [])

        if (probs.length > 0) {
          setLanguage('Java')
          setCode(getStarterCode('Java', toPascalCase(probs[0].title)))
        }
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contestId])

  const problem = problems[currentIndex]

  function switchTo(index) {
    setCurrentIndex(index)
    setCode(getStarterCode(language, toPascalCase(problems[index]?.title)))
    setRunResults([])
    setRunError('')
    setSubmitResult(null)
    setActiveCase(0)
  }

  function exitRoom() {
    intentionalNavRef.current = true
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
    navigate('/user/contests')
  }

  // ---------- fullscreen enforcement — this is a protected room ----------
  useEffect(() => {
    if (isLoading) return
    const el = containerRef.current
    if (el && !document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    }

    function handleFullscreenChange() {
      if (!document.fullscreenElement && !intentionalNavRef.current && !kickedRef.current) {
        handleViolation()
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading])

  const handleViolation = useCallback(async () => {
    try {
      const updated = await reportContestViolation(contestId, email)
      if (updated.violationCount >= 3) {
        kickedRef.current = true
        setErrorMessage('Too many fullscreen exits — you have been removed from the protected contest room.')
        setTimeout(() => {
          intentionalNavRef.current = true
          if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
          navigate('/user/contests')
        }, 2500)
      } else {
        setViolationWarning(`You exited fullscreen (warning ${updated.violationCount}/3 — one more and you'll be removed)`)
        setTimeout(() => setViolationWarning(''), 5000)
      }
    } catch {
      // ignore — don't block the contest if the ping fails
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contestId, email, navigate])

  useEffect(() => {
    if (!resultSectionRef.current) return
    resultSectionRef.current.scrollTo({ top: resultSectionRef.current.scrollHeight, behavior: 'smooth' })
  }, [runResults, runError, submitResult])

  function runCodeWithTimeout(payload) {
    return Promise.race([
      runCode(payload),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Execution timed out')), 20000)),
    ])
  }

  async function handleRun() {
    setIsRunning(true)
    setRunError('')
    setRunResults([])
    try {
      const cases = parseTestCases(problem.testCases)
      if (cases.length === 0) throw new Error('No test cases added yet')
      const casesToRun = cases.slice(0, 10)
      const results = []
      for (let i = 0; i < casesToRun.length; i++) {
        const result = await runCodeWithTimeout({ code, language, input: casesToRun[i].input })
        results.push(result)
        setRunResults([...results])
      }
    } catch (error) {
      setRunError(error.message || 'Something went wrong while running')
    } finally {
      setIsRunning(false)
    }
  }

  async function handleSubmit() {
    setIsSubmitting(true)
    setSubmitResult(null)
    setRunError('')

    const cases = parseTestCases(problem.testCases).slice(0, 10)
    if (cases.length === 0) {
      setRunError('No test cases added yet')
      setIsSubmitting(false)
      return
    }

    try {
      let verdict = 'ACCEPTED'
      let failedCase = null

      for (let i = 0; i < cases.length; i++) {
        const result = await runCodeWithTimeout({ code, language, input: cases[i].input })
        if (result.status !== 'Success' || (result.output || '').trim() !== cases[i].output.trim()) {
          verdict = 'FAILED'
          failedCase = i + 1
          break
        }
      }

      await createSubmission({
        userEmail: email,
        userName: name,
        problemId: problem.id,
        problemTitle: problem.title,
        topic: problem.topic,
        difficulty: problem.difficulty,
        points: problem.points,
        language,
        verdict,
      })

      setSubmitResult({ verdict, failedCase, totalCases: cases.length })
      if (verdict === 'ACCEPTED') {
        setSolvedIds((prev) => (prev.includes(problem.id) ? prev : [...prev, problem.id]))
      }
    } catch (error) {
      setRunError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-neutral-500">Loading contest room…</div>
  }

  if (errorMessage && problems.length === 0) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-red-400">{errorMessage}</div>
  }

  const testCases = parseTestCases(problem?.testCases)

  return (
    <div ref={containerRef} className="h-screen flex flex-col bg-black text-white overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 shrink-0 bg-neutral-950">
        <div className="flex items-center gap-3">
          <span className="text-xs px-2 py-0.5 rounded bg-red-900/40 text-red-400 font-mono inline-flex items-center gap-1"><IconLock className="w-3 h-3" /> PROTECTED CONTEST ROOM</span>
          <h1 className="text-sm font-semibold text-white truncate max-w-xs">{contest?.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-400">Solved {solvedIds.length}/{problems.length}</span>
          <ThemeToggle />
          <button
            onClick={() => setShowExitConfirm(true)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-neutral-800 text-white border border-neutral-700 hover:border-neutral-500 transition"
          >
            Finish &amp; Exit
          </button>
        </div>
      </div>

      {violationWarning && (
        <div className="px-5 py-2 bg-yellow-950 border-b border-yellow-900 text-yellow-400 text-sm text-center shrink-0">
          {violationWarning}
        </div>
      )}
      {errorMessage && problems.length > 0 && (
        <div className="px-5 py-2 bg-red-950 border-b border-red-900 text-red-400 text-sm text-center shrink-0">
          {errorMessage}
        </div>
      )}

      <div className="flex-1 flex min-h-0">
        {/* Problem palette */}
        <div className="w-56 border-r border-neutral-800 shrink-0 overflow-y-auto p-3 space-y-1.5">
          {problems.map((p, index) => (
            <button
              key={p.id}
              onClick={() => switchTo(index)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between ${
                index === currentIndex ? 'bg-blue-400 text-black font-semibold' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <span className="truncate">{index + 1}. {p.title}</span>
              {solvedIds.includes(p.id) && <IconCheck className="w-3 h-3 text-blue-500 ml-1 inline" />}
            </button>
          ))}
        </div>

        {/* Problem statement */}
        <div className="w-96 shrink-0 border-r border-neutral-800 overflow-y-auto p-5">
          {problem && (
            <>
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-lg font-semibold text-white">{problem.title}</h2>
                <span className={`text-xs font-mono ${difficultyColor(problem.difficulty)}`}>{problem.difficulty}</span>
              </div>
              <p className="text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed">{problem.description}</p>
            </>
          )}
        </div>

        {/* Editor + run/submit */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800">
            <select
              value={language}
              onChange={(event) => {
                const lang = event.target.value
                setLanguage(lang)
                setCode(getStarterCode(lang, toPascalCase(problem?.title)))
              }}
              className="bg-neutral-900 text-sm text-white border border-neutral-800 rounded-lg px-2 py-1"
            >
              {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
            </select>

            <div className="flex items-center gap-2">
              <button onClick={handleRun} disabled={isRunning} className="px-4 py-1.5 rounded-lg border border-neutral-700 text-sm disabled:opacity-60">
                {isRunning ? 'Running…' : 'Run'}
              </button>
              <button onClick={handleSubmit} disabled={isSubmitting} className="px-4 py-1.5 rounded-lg bg-blue-400 text-black text-sm font-medium disabled:opacity-60">
                {isSubmitting ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={getMonacoLanguage(language)}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme={isLight ? 'light' : 'vs-dark'}
              options={{ fontSize: 14, minimap: { enabled: false } }}
            />
          </div>

          <div className="h-56 shrink-0 border-t border-neutral-800 flex flex-col overflow-hidden">
            <div className="p-3 pb-2 shrink-0">
              <div className="flex items-center gap-2 flex-wrap">
                {testCases.slice(0, 10).map((testCase, index) => {
                  const caseResult = runResults[index]
                  const passed = caseResult && caseResult.status === 'Success' && (caseResult.output || '').trim() === testCase.output.trim()
                  const failed = caseResult && !passed
                  return (
                    <button
                      key={index}
                      onClick={() => setActiveCase(index)}
                      className={
                        activeCase === index
                          ? 'px-3 py-1 rounded-lg text-xs bg-blue-400 text-black font-semibold'
                          : passed
                            ? 'px-3 py-1 rounded-lg text-xs bg-neutral-900 border border-blue-700 text-blue-400'
                            : failed
                              ? 'px-3 py-1 rounded-lg text-xs bg-neutral-900 border border-red-700 text-red-400'
                              : 'px-3 py-1 rounded-lg text-xs bg-neutral-900 border border-neutral-800 text-neutral-400'
                      }
                    >
                      Case {index + 1} {passed ? <IconCheck className="w-3 h-3 inline" /> : failed ? <IconX className="w-3 h-3 inline" /> : ''}
                    </button>
                  )
                })}
              </div>
            </div>

            <div ref={resultSectionRef} className="flex-1 min-h-0 overflow-y-auto px-3 pb-3">
              {runError && <div className="bg-red-950 border border-red-900 rounded-lg p-3 text-sm text-red-400">{runError}</div>}

              {runResults[activeCase] && (() => {
                const runResult = runResults[activeCase]
                const expected = testCases[activeCase]?.output || ''
                const isCorrect = runResult.status === 'Success' && (runResult.output || '').trim() === expected.trim()
                return (
                  <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm font-mono">
                    <p className={`font-semibold mb-2 ${isCorrect ? 'text-blue-400' : 'text-red-400'}`}>
                      {runResult.status !== 'Success' ? <span className="inline-flex items-center gap-1.5"><IconXCircle className="w-4 h-4" /> Failed to run</span> : isCorrect ? <span className="inline-flex items-center gap-1.5"><IconCheckCircle className="w-4 h-4" /> Correct output</span> : <span className="inline-flex items-center gap-1.5"><IconXCircle className="w-4 h-4" /> Wrong output</span>}
                    </p>
                    {runResult.output && <p className="text-neutral-200 whitespace-pre-wrap">{runResult.output}</p>}
                    {runResult.error && <p className="text-red-400 whitespace-pre-wrap">{runResult.error}</p>}
                  </div>
                )
              })()}

              {submitResult && (
                <div className={`mt-2 rounded-lg p-3 text-sm border ${
                  submitResult.verdict === 'ACCEPTED' ? 'bg-blue-950 border-blue-900' : 'bg-red-950 border-red-900'
                }`}>
                  <p className={`font-semibold ${submitResult.verdict === 'ACCEPTED' ? 'text-blue-400' : 'text-red-400'}`}>
                    {submitResult.verdict === 'ACCEPTED' ? <span className="inline-flex items-center gap-1.5"><IconCheckCircle className="w-4 h-4" /> Accepted</span> : <span className="inline-flex items-center gap-1.5"><IconXCircle className="w-4 h-4" /> {`Failed on case ${submitResult.failedCase}/${submitResult.totalCases}`}</span>}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-base mb-2">Leave the contest room?</h3>
            <p className="text-neutral-400 text-sm mb-6">
              You've solved {solvedIds.length} of {problems.length} problems so far. Your score is saved — you can come back and re-enter anytime before the contest ends.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowExitConfirm(false)} className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700">
                Keep working
              </button>
              <button onClick={exitRoom} className="px-4 py-1.5 rounded-lg bg-blue-400 text-black text-sm font-medium">
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ContestRoom
