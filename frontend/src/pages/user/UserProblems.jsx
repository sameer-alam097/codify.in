import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getAllProblems } from '../../services/problemService.js'
import { getMySubmissions } from '../../services/submissionService.js'

const topicList = [
  'Basics — Math & Patterns',
  'Basics — Recursion',
  'Basics — Hashing',
  'Sorting Techniques',
  'Arrays',
  'Strings',
  'Hashing',
  'Binary Search',
  'Recursion',
  'Linked List',
  'Stack & Queue',
  'Sliding Window & Two Pointers',
]

function difficultyColor(level) {
  if (level === 'EASY') return 'text-lime-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function UserProblems() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const difficultyFilter = searchParams.get('difficulty') // easy | medium | hard
  const statusFilter = searchParams.get('status') // solved | unsolved
  const searchQuery = (searchParams.get('search') || '').toLowerCase()

  const [problems, setProblems] = useState([])
  const [solvedIds, setSolvedIds] = useState(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [openTopic, setOpenTopic] = useState(null)
  const [openDifficulty, setOpenDifficulty] = useState(null)

  useEffect(() => {
    async function loadData() {
      try {
        const allProblems = await getAllProblems()
        setProblems(allProblems)

        const email = localStorage.getItem('email')
        if (email) {
          const mySubmissions = await getMySubmissions(email)
          setSolvedIds(new Set(
            mySubmissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.problemId)
          ))
        }
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  // Auto-expand relevant topic/difficulty when coming from a sidebar filter link
  useEffect(() => {
    if (difficultyFilter) {
      setOpenDifficulty(difficultyFilter.toUpperCase())
    }
  }, [difficultyFilter])

  function toggleTopic(topic) {
    if (openTopic === topic) {
      setOpenTopic(null)
      setOpenDifficulty(null)
    } else {
      setOpenTopic(topic)
      setOpenDifficulty(difficultyFilter ? difficultyFilter.toUpperCase() : null)
    }
  }

  function toggleDifficulty(level) {
    setOpenDifficulty(openDifficulty === level ? null : level)
  }

  // Apply difficulty / solved-unsolved / search filters before grouping
  let filteredProblems = problems

  if (difficultyFilter) {
    filteredProblems = filteredProblems.filter((p) => p.difficulty === difficultyFilter.toUpperCase())
  }

  if (statusFilter === 'solved') {
    filteredProblems = filteredProblems.filter((p) => solvedIds.has(p.id))
  } else if (statusFilter === 'unsolved') {
    filteredProblems = filteredProblems.filter((p) => !solvedIds.has(p.id))
  }

  if (searchQuery) {
    filteredProblems = filteredProblems.filter((p) => p.title.toLowerCase().includes(searchQuery))
  }

  const activeTopics = difficultyFilter || statusFilter || searchQuery
    ? topicList.filter((topic) => filteredProblems.some((p) => p.topic === topic))
    : topicList

  const difficultyLevelsToShow = difficultyFilter ? [difficultyFilter.toUpperCase()] : ['EASY', 'MEDIUM', 'HARD']

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">{t('nav.problems')}</h2>
        {(difficultyFilter || statusFilter || searchQuery) && (
          <Link to="/user/problems" className="text-xs text-neutral-500 hover:text-white">
            {t('user.problems.clearFilter')} ✕
          </Link>
        )}
      </div>

      {errorMessage && (
        <p className="text-red-400 text-sm mb-4">{errorMessage}</p>
      )}

      {isLoading ? (
        <p className="text-neutral-400 text-sm">{t('admin.problems.loadingProblems')}</p>
      ) : activeTopics.length === 0 ? (
        <p className="text-neutral-500 text-sm">{t('user.problems.noProblemsMatchFilter')}</p>
      ) : (
        <div className="space-y-4">
          {activeTopics.map((topic) => {
            const topicProblems = filteredProblems.filter((problem) => problem.topic === topic)
            const isTopicOpen = openTopic === topic || Boolean(difficultyFilter || statusFilter || searchQuery)

            return (
              <div key={topic} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">

                <button
                  onClick={() => toggleTopic(topic)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2">
                    <span className={`text-neutral-500 text-xs transition-transform ${isTopicOpen ? 'rotate-90' : ''}`}>
                      ▶
                    </span>
                    <h3 className="font-semibold text-white">{topic}</h3>
                  </span>
                  <span className="text-xs text-neutral-500">
                    {t('admin.problems.problemsCount', { count: topicProblems.length })}
                  </span>
                </button>

                {isTopicOpen && (
                  <div className="mt-4">
                    {topicProblems.length === 0 ? (
                      <p className="text-neutral-500 text-sm">{t('admin.problems.noProblemsYet')}</p>
                    ) : (
                      <div className="space-y-2">
                        {difficultyLevelsToShow.map((level) => {
                          const problemsAtThisLevel = topicProblems.filter((p) => p.difficulty === level)
                          const isDifficultyOpen = openDifficulty === level || Boolean(difficultyFilter)

                          return (
                            <div key={level}>
                              {!difficultyFilter && (
                                <button
                                  onClick={() => toggleDifficulty(level)}
                                  className="w-full flex items-center justify-between text-left py-1"
                                >
                                  <span className="flex items-center gap-2">
                                    <span className={`text-neutral-600 text-[10px] transition-transform ${isDifficultyOpen ? 'rotate-90' : ''}`}>
                                      ▶
                                    </span>
                                    <span className={`text-xs font-semibold ${difficultyColor(level)}`}>
                                      {level.charAt(0) + level.slice(1).toLowerCase()}
                                    </span>
                                  </span>
                                  <span className="text-xs text-neutral-500">{problemsAtThisLevel.length}</span>
                                </button>
                              )}

                              {isDifficultyOpen && (
                                problemsAtThisLevel.length === 0 ? (
                                  <p className="text-neutral-500 text-xs pl-5 py-1">{t('admin.problems.noProblemsYet')}</p>
                                ) : (
                                  <ul className="space-y-1 mt-1 pl-5">
                                    {problemsAtThisLevel.map((problem) => (
                                      <Link
                                        key={problem.id}
                                        to={`/user/problems/${problem.id}`}
                                        className="flex items-center justify-between text-sm bg-neutral-950 rounded-lg px-3 py-2
                                                   hover:bg-neutral-800 transition"
                                      >
                                        <span className="flex items-center gap-2">
                                          {solvedIds.has(problem.id) && <span className="text-lime-400 text-xs">✓</span>}
                                          {problem.title}
                                        </span>
                                        <span className={`text-xs font-semibold ${difficultyColor(problem.difficulty)}`}>
                                          {problem.points || 0} {t('user.problems.pts')}
                                        </span>
                                      </Link>
                                    ))}
                                  </ul>
                                )
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <p className="text-neutral-500 text-sm mt-6">
        {t('user.problems.clickToOpenHint')}
      </p>
    </div>
  )
}

export default UserProblems
