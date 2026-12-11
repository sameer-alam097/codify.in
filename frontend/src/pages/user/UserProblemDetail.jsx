import { IconCheck, IconCheckCircle, IconLightbulb, IconTrophy, IconX, IconXCircle } from '../../components/Icons.jsx'
import { useEffect, useRef, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getAllProblems } from '../../services/problemService.js'
import { runCode } from '../../services/executionService.js'
import { translateText } from '../../services/translationService.js'
import { SHOW_TRANSLATION } from '../../config/features.js'
import { createSubmission, getMySubmissions } from '../../services/submissionService.js'
import { formatVerdict } from '../../utils/formatVerdict.js'
import { LANGUAGES, getStarterCode, getMonacoLanguage } from '../../utils/languages.js'
import Editor from '@monaco-editor/react'
import { useTheme } from '../../hooks/useTheme.js'
import ThemeToggle from '../../components/ThemeToggle.jsx'
import Select from '../../components/Select.jsx'

function difficultyColor(level) {
  if (level === 'EASY') return 'text-blue-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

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
  const pascal = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join('')
  return pascal || 'Main'
}

function UserProblemDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const isLight = useTheme()

  const [problem, setProblem] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [activeTab, setActiveTab] = useState('Description')
  const [language, setLanguage] = useState('Java')
  const [code, setCode] = useState(getStarterCode('Java', 'Main'))
  const [activeCase, setActiveCase] = useState(0)
  const resultSectionRef = useRef(null)

  const [isRunning, setIsRunning] = useState(false)
  const [runResults, setRunResults] = useState([]) // one entry per test case (index-aligned), filled in as each case finishes
  const [runError, setRunError] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState(null)

  const [mySubmissionsForProblem, setMySubmissionsForProblem] = useState([])
  const [showHint, setShowHint] = useState(false)
  const [translateLang, setTranslateLang] = useState('')
  const [translatedDescription, setTranslatedDescription] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [translateError, setTranslateError] = useState('')

  async function handleTranslateDescription(lang) {
    setTranslateLang(lang)
    setTranslateError('')

    if (!lang) {
      setTranslatedDescription('')
      return
    }
    if (!problem?.description) return

    setIsTranslating(true)
    try {
      const translated = await translateText(problem.description, lang)
      setTranslatedDescription(translated)
    } catch (error) {
      setTranslateError(error.message)
      setTranslatedDescription('')
    } finally {
      setIsTranslating(false)
    }
  }
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)

  useEffect(() => {
    setTranslateLang('')
    setTranslatedDescription('')
    setTranslateError('')

    async function loadProblem() {
      try {
        const allProblems = await getAllProblems()
        const found = allProblems.find((item) => String(item.id) === id)
        setProblem(found || null)

        if (found) {
          setCode(getStarterCode('Java', toPascalCase(found.title)))
        }
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadProblem()
  }, [id])

  useEffect(() => {
    async function loadMySubmissions() {
      const email = localStorage.getItem('email')
      if (!email) return

      try {
        const allMySubmissions = await getMySubmissions(email)
        setMySubmissionsForProblem(allMySubmissions.filter((s) => String(s.problemId) === id))
      } catch (error) {
        // silently ignore — submissions tab just stays empty
      }
    }

    loadMySubmissions()
  }, [id, submitResult])

  function handleLanguageChange(newLanguage) {
    setLanguage(newLanguage)
    setCode(getStarterCode(newLanguage, problem ? toPascalCase(problem.title) : 'Main'))
  }

  function handleCaseChange(index) {
    setActiveCase(index)
    // Results are kept per-case now, so switching tabs no longer wipes
    // out what was already run for the other cases.
  }

  async function handleRun() {
    if (testCases.length === 0) {
      setRunError(t('user.problemDetail.noTestCasesYet'))
      return
    }

    setIsRunning(true)
    setRunError('')
    setRunResults([])

    const casesToRun = testCases.slice(0, 10)

    try {
      const results = []
      for (let i = 0; i < casesToRun.length; i++) {
        const result = await runCode({ code, language, input: casesToRun[i].input })
        results.push(result)
        // Update after each case so results appear progressively instead of
        // all-at-once at the end.
        setRunResults([...results])
      }
    } catch (error) {
      setRunError(error.message)
    } finally {
      setIsRunning(false)
    }
  }

  async function handleSubmit() {
    setShowSubmitConfirm(false)
    setIsSubmitting(true)
    setSubmitResult(null)
    setRunError('')

    const cases = parseTestCases(problem.testCases).slice(0, 10)

    if (cases.length === 0) {
      setRunError(t('user.problemDetail.noTestCasesYet'))
      setIsSubmitting(false)
      return
    }

    try {
      let verdict = 'ACCEPTED'
      let failedCase = null
      let failedDetails = null
      let maxTimeSeconds = 0
      let maxMemoryMb = 0

      for (let i = 0; i < cases.length; i++) {
        const result = await runCode({ code, language, input: cases[i].input })

        if (result.timeSeconds != null) maxTimeSeconds = Math.max(maxTimeSeconds, result.timeSeconds)
        if (result.memoryMb != null) maxMemoryMb = Math.max(maxMemoryMb, result.memoryMb)

        if (result.status !== 'Success') {
          verdict = 'FAILED'
          failedCase = i + 1
          failedDetails = {
            input: cases[i].input,
            expectedOutput: cases[i].output,
            actualOutput: result.output,
            error: result.error,
          }
          break
        }

        if ((result.output || '').trim() !== cases[i].output.trim()) {
          verdict = 'FAILED'
          failedCase = i + 1
          failedDetails = {
            input: cases[i].input,
            expectedOutput: cases[i].output,
            actualOutput: result.output,
            error: '',
          }
          break
        }
      }

      const email = localStorage.getItem('email')
      const name = localStorage.getItem('name')

      await createSubmission({
        userEmail: email,
        userName: name,
        problemId: problem.id,
        problemTitle: problem.title,
        topic: problem.topic,
        difficulty: problem.difficulty,
        points: problem.points,
        language,
        verdict: verdict === 'ACCEPTED' ? 'ACCEPTED' : 'FAILED',
      })

      setSubmitResult({ verdict, failedCase, totalCases: cases.length, failedDetails, maxTimeSeconds, maxMemoryMb })
    } catch (error) {
      setRunError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Auto-scroll the terminal panel itself (it has its own internal scroll,
  // since it sits in a fixed-height box) so freshly rendered results are
  // actually visible instead of sitting below the fold.
  useEffect(() => {
    if (!resultSectionRef.current) return
    resultSectionRef.current.scrollTo({
      top: resultSectionRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [runResults, submitResult, runError])

  if (isLoading) {
    return (
      <div className="h-full bg-black text-white flex items-center justify-center">
        <p className="text-neutral-400 text-sm">{t('user.problemDetail.loadingProblem')}</p>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="h-full bg-black text-white flex items-center justify-center">
        <p className="text-red-400 text-sm">{errorMessage}</p>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="h-full bg-black text-white flex flex-col items-center justify-center gap-3">
        <p className="text-neutral-400 text-sm">{t('user.problemDetail.problemNotFound')}</p>
        <Link to="/user/problems" className="text-blue-400 text-sm">← {t('user.problemDetail.backToProblems')}</Link>
      </div>
    )
  }

  const testCases = parseTestCases(problem.testCases)

  return (
    <div className="h-full bg-black text-white flex flex-col overflow-hidden">

      {/* Top bar — replaces sidebar/header while solving a problem */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 shrink-0">
        <button
          onClick={() => navigate('/user/problems')}
          className="flex items-center gap-2 text-sm text-neutral-300 hover:text-white
                     px-3 py-1.5 rounded-lg border border-neutral-800 hover:border-neutral-600 transition"
        >
          ← {t('user.problemDetail.leaveWorkspace')}
        </button>

        <h1 className="text-sm font-semibold text-neutral-200">{problem.title}</h1>

        <div className="flex items-center gap-4">
          <span className={`text-xs font-semibold ${difficultyColor(problem.difficulty)}`}>
            {problem.difficulty.charAt(0) + problem.difficulty.slice(1).toLowerCase()}
          </span>
          <ThemeToggle />
        </div>
      </div>

      <div className="flex-1 flex flex-col sm:flex-row overflow-hidden">

      {/* Left panel — Description / Editorial / Submissions only */}
      <div className="w-full sm:w-1/2 border-r border-neutral-800 overflow-y-auto p-6">

        <div className="flex items-center gap-6 border-b border-neutral-800 mb-5">
          {[
            { key: 'Description', label: t('user.problemDetail.tabDescription') },
            { key: 'Editorial', label: t('user.problemDetail.tabEditorial') },
            { key: 'Submissions', label: t('user.problemDetail.tabSubmissions') },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={
                activeTab === tab.key
                  ? 'pb-3 text-sm font-semibold text-blue-400 border-b-2 border-blue-400'
                  : 'pb-3 text-sm text-neutral-500'
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'Description' && (
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold">{problem.title}</h2>
                <span className={`text-xs font-semibold ${difficultyColor(problem.difficulty)}`}>
                  {problem.difficulty.charAt(0) + problem.difficulty.slice(1).toLowerCase()}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {SHOW_TRANSLATION && (
                <Select
                  value={translateLang}
                  onChange={(event) => handleTranslateDescription(event.target.value)}
                  disabled={isTranslating}
                  className="text-xs bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1.5 text-neutral-300
                             focus:outline-none focus:border-blue-400 disabled:opacity-50"
                >
                  <option value="">Translate</option>
                  <option value="hi">हिन्दी</option>
                  <option value="bn">বাংলা</option>
                  <option value="ta">தமிழ்</option>
                  <option value="te">తెలుగు</option>
                  <option value="mr">मराठी</option>
                  <option value="gu">ગુજરાતી</option>
                  <option value="kn">ಕನ್ನಡ</option>
                  <option value="es">Español</option>
                </Select>
                )}
                {problem.hint && (
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border border-blue-400/40
                             text-blue-400 hover:bg-blue-400/10 transition"
                >
                  <IconLightbulb className="w-3.5 h-3.5 inline-block align-[-2px]" /> {showHint ? t('user.problemDetail.hideHint') : t('user.problemDetail.showHint')}
                </button>
                )}
              </div>
            </div>

            <p className="text-neutral-500 text-xs mb-4">{problem.topic}</p>

            {translateError && (
              <p className="text-red-400 text-xs mb-3">{translateError}</p>
            )}

            {problem.description && (
              <p className="text-neutral-300 text-sm mb-5 whitespace-pre-wrap">
                {isTranslating ? t('common.loading') : (translatedDescription || problem.description)}
              </p>
            )}

            {(problem.sampleInput || problem.sampleOutput) && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-4">
                <p className="text-sm font-semibold mb-2">{t('user.problemDetail.example')}</p>
                {problem.sampleInput && (
                  <p className="text-sm text-neutral-400 mb-1">
                    <span className="text-neutral-300 font-medium">{t('user.problemDetail.input')}:</span> {problem.sampleInput}
                  </p>
                )}
                {problem.sampleOutput && (
                  <p className="text-sm text-neutral-400 mb-1">
                    <span className="text-neutral-300 font-medium">{t('user.problemDetail.output')}:</span> {problem.sampleOutput}
                  </p>
                )}
                {problem.explanation && (
                  <p className="text-sm text-neutral-500 mt-2">
                    <span className="text-neutral-300 font-medium">{t('user.problemDetail.explanationLabel')}:</span> {problem.explanation}
                  </p>
                )}
              </div>
            )}

            {problem.constraints && (
              <div className="mb-4">
                <p className="text-sm font-semibold mb-1">{t('admin.problems.constraints')}</p>
                <p className="text-sm text-neutral-400 whitespace-pre-wrap">{problem.constraints}</p>
              </div>
            )}

            {problem.hint && showHint && (
              <div className="bg-neutral-900 border border-blue-400/30 rounded-xl p-4 mb-4">
                <p className="text-sm font-semibold text-blue-400 mb-1"><IconLightbulb className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('admin.problems.hint')}</p>
                <p className="text-sm text-neutral-400 whitespace-pre-wrap">{problem.hint}</p>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-neutral-500 mt-6 pt-4 border-t border-neutral-800">
              <span>⏱ {t('user.problemDetail.timeLimit')}: {problem.timeLimitSeconds || 1}s</span>
              <span><IconTrophy className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('admin.problems.points')}: {problem.points || 0}</span>
            </div>
          </div>
        )}

        {activeTab === 'Editorial' && (
          problem.editorial ? (
            <p className="text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed">{problem.editorial}</p>
          ) : (
            <p className="text-neutral-500 text-sm">{t('user.problemDetail.editorialNotAdded')}</p>
          )
        )}

        {activeTab === 'Submissions' && (
          mySubmissionsForProblem.length === 0 ? (
            <p className="text-neutral-500 text-sm">{t('user.problemDetail.notSubmittedYet')}</p>
          ) : (
            <div className="space-y-2">
              {mySubmissionsForProblem.map((submission) => (
                <div
                  key={submission.id}
                  className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm"
                >
                  <span className={submission.verdict === 'ACCEPTED' ? 'text-blue-400' : 'text-red-400'}>
                    {formatVerdict(submission.verdict)}
                  </span>
                  <span className="text-neutral-500 text-xs">{submission.language}</span>
                  <span className="text-neutral-500 text-xs">
                    {new Date(submission.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Right panel — Code editor + fixed-height Terminal below (never squeezes the editor) */}
      <div className="w-full sm:w-1/2 flex flex-col">

        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
          <Select
            value={language}
            onChange={(event) => handleLanguageChange(event.target.value)}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-sm border border-neutral-800"
          >
            {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
          </Select>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRun}
              disabled={isRunning || isSubmitting}
              className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm font-medium border border-neutral-700 disabled:opacity-60"
            >
              {isRunning ? t('user.problemDetail.runningEllipsis') : t('user.problemDetail.run')}
            </button>
            <button
              onClick={() => setShowSubmitConfirm(true)}
              disabled={isRunning || isSubmitting}
              className="px-4 py-1.5 rounded-lg bg-blue-400 text-black text-sm font-medium disabled:opacity-60"
            >
              {isSubmitting ? t('user.problemDetail.submittingEllipsis') : t('user.problemDetail.submit')}
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-[240px] overflow-hidden">
          <Editor
            height="100%"
            language={getMonacoLanguage(language)}
            value={code}
            onChange={(value) => setCode(value || '')}
            theme={isLight ? 'light' : 'vs-dark'}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              wordWrap: 'on',
            }}
          />
        </div>

        {/* Terminal — fixed height; title + case tabs stay put, only the
            result content below them scrolls */}
        <div className="h-64 shrink-0 border-t border-neutral-800 flex flex-col overflow-hidden">

          <div className="p-4 pb-3 shrink-0">
            <p className="text-sm font-semibold mb-3 text-neutral-300">{t('user.problemDetail.terminalTestCases')}</p>

            <div className="flex items-center gap-2 flex-wrap">
              {testCases.length === 0 ? (
                <span className="text-xs text-neutral-500">{t('user.problemDetail.noTestCasesAddedYet')}</span>
              ) : (
                testCases.slice(0, 10).map((testCase, index) => {
                  const caseResult = runResults[index]
                  const passed =
                    caseResult &&
                    caseResult.status === 'Success' &&
                    (caseResult.output || '').trim() === testCase.output.trim()
                  const failed = caseResult && !passed

                  return (
                    <button
                      key={index}
                      onClick={() => handleCaseChange(index)}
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
                      {t('user.problemDetail.caseNumber', { number: index + 1 })} {passed ? <IconCheck className="w-3 h-3 inline-block align-[-1px]" /> : failed ? <IconX className="w-3 h-3 inline-block align-[-1px]" /> : ''}
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div
            ref={resultSectionRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 pb-4"
          >

          {testCases.length > 0 && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm font-mono">
              <p className="text-neutral-500 text-xs mb-1">{t('user.problemDetail.input')}</p>
              <p className="text-neutral-200 mb-2">{testCases[activeCase].input}</p>
              <p className="text-neutral-500 text-xs mb-1">{t('user.problemDetail.expectedOutput')}</p>
              <p className="text-neutral-200">{testCases[activeCase].output}</p>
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
            return (
              <div className="mt-3 bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm font-mono">

                {testCases.length > 0 && (
                  <p className={`text-sm font-semibold mb-2 ${
                    runResult.status === 'Success' &&
                    (runResult.output || '').trim() === testCases[activeCase].output.trim()
                      ? 'text-blue-400'
                      : 'text-red-400'
                  }`}>
                    {runResult.status !== 'Success'
                      ? <><IconXCircle className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.problemDetail.failedToRun')}</>
                      : (runResult.output || '').trim() === testCases[activeCase].output.trim()
                        ? <><IconCheckCircle className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.problemDetail.correctOutput')}</>
                        : <><IconXCircle className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.problemDetail.wrongOutput')}</>}
                  </p>
                )}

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

          {submitResult && (
            <div className={`mt-3 rounded-lg p-3 text-sm border ${
              submitResult.verdict === 'ACCEPTED'
                ? 'bg-blue-950 border-blue-900'
                : 'bg-red-950 border-red-900'
            }`}>
              <p className={`font-semibold ${
                submitResult.verdict === 'ACCEPTED' ? 'text-blue-400' : 'text-red-400'
              }`}>
                {submitResult.verdict === 'ACCEPTED'
                  ? <><IconCheckCircle className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.problemDetail.acceptedAllPassed', { count: submitResult.totalCases })}</>
                  : <><IconXCircle className="w-3.5 h-3.5 inline-block align-[-2px]" /> {t('user.problemDetail.failedCaseDidNotPass', { number: submitResult.failedCase })}</>}
              </p>

              {(submitResult.maxTimeSeconds > 0 || submitResult.maxMemoryMb > 0) && (
                <p className="text-neutral-500 text-xs mt-1">
                  {t('user.problemDetail.runtime')}: {Math.round(submitResult.maxTimeSeconds * 1000)} ms
                  {' · '}{t('user.problemDetail.memory')}: {submitResult.maxMemoryMb.toFixed(1)} MB
                </p>
              )}

              {submitResult.verdict !== 'ACCEPTED' && submitResult.failedDetails && (
                <div className="mt-3 space-y-2 font-mono text-xs">
                  <div>
                    <p className="text-neutral-500">{t('user.problemDetail.input')}</p>
                    <p className="text-neutral-200">{submitResult.failedDetails.input}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">{t('user.problemDetail.expectedOutput')}</p>
                    <p className="text-neutral-200">{submitResult.failedDetails.expectedOutput}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">{t('user.problemDetail.yourOutput')}</p>
                    <p className="text-neutral-200 whitespace-pre-wrap">
                      {submitResult.failedDetails.actualOutput || t('user.problemDetail.noOutput')}
                    </p>
                  </div>
                  {submitResult.failedDetails.error && (
                    <div>
                      <p className="text-neutral-500">{t('user.problemDetail.error')}</p>
                      <p className="text-red-400 whitespace-pre-wrap">{submitResult.failedDetails.error}</p>
                    </div>
                  )}
                </div>
              )}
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
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.no')}
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-1.5 rounded-lg bg-blue-400 text-black text-sm font-medium"
              >
                {t('user.problemDetail.yesSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserProblemDetailPage
