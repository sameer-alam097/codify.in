import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllProblems, createProblem, updateProblem, deleteProblem } from '../../services/problemService.js'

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

const emptyForm = {
  title: '',
  topic: topicList[0],
  difficulty: 'EASY',
  description: '',
  constraints: '',
  sampleInput: '',
  sampleOutput: '',
  explanation: '',
  hint: '',
  editorial: '',
  testCases: '',
  timeLimitSeconds: 1,
  points: 10,
}

function difficultyColor(level) {
  if (level === 'EASY') return 'text-lime-400'
  if (level === 'MEDIUM') return 'text-yellow-400'
  return 'text-red-400'
}

function AdminProblems() {
  const { t } = useTranslation()
  const [problems, setProblems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [openCategory, setOpenCategory] = useState(null)
  const [openDifficulty, setOpenDifficulty] = useState(null)

  async function loadProblems() {
    try {
      setIsLoading(true)
      const data = await getAllProblems()
      setProblems(data)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadProblems()
  }, [])

  function toggleCategory(topic) {
    if (openCategory === topic) {
      setOpenCategory(null)
      setOpenDifficulty(null)
    } else {
      setOpenCategory(topic)
      setOpenDifficulty(null)
    }
  }

  function toggleDifficulty(level) {
    setOpenDifficulty(openDifficulty === level ? null : level)
  }

  function openAddForm() {
    setEditingId(null)
    setFormData(emptyForm)
    setShowForm(true)
  }

  function openEditForm(problem) {
    setEditingId(problem.id)
    setFormData({
      title: problem.title || '',
      topic: problem.topic || topicList[0],
      difficulty: problem.difficulty || 'EASY',
      description: problem.description || '',
      constraints: problem.constraints || '',
      sampleInput: problem.sampleInput || '',
      sampleOutput: problem.sampleOutput || '',
      explanation: problem.explanation || '',
      hint: problem.hint || '',
      editorial: problem.editorial || '',
      testCases: problem.testCases || '',
      timeLimitSeconds: problem.timeLimitSeconds || 1,
      points: problem.points || 10,
    })
    setShowForm(true)
  }

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (formData.title.trim() === '') {
      return
    }

    try {
      setIsSubmitting(true)

      if (editingId) {
        await updateProblem(editingId, formData)
      } else {
        await createProblem(formData)
      }

      setShowForm(false)
      setFormData(emptyForm)
      setEditingId(null)
      await loadProblems()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteProblem(id)
      await loadProblems()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">{t('nav.problemManagement')}</h2>

        <button
          onClick={openAddForm}
          className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium"
        >
          + {t('admin.problems.addProblem')}
        </button>
      </div>

      {errorMessage && (
        <p className="text-red-400 text-sm mb-4">{errorMessage}</p>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">

          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl p-6 my-auto"
          >
            <h3 className="text-white font-semibold mb-4">
              {editingId ? t('admin.problems.editProblem') : t('admin.problems.addNewProblem')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.topic')}</label>
                <select
                  value={formData.topic}
                  onChange={(event) => updateField('topic', event.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                >
                  {topicList.map((topic) => (
                    <option key={topic} value={topic}>{topic}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.difficulty')}</label>
                <select
                  value={formData.difficulty}
                  onChange={(event) => updateField('difficulty', event.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                >
                  <option value="EASY">🟢 {t('nav.easy')}</option>
                  <option value="MEDIUM">🟡 {t('nav.medium')}</option>
                  <option value="HARD">🔴 {t('nav.hard')}</option>
                </select>
              </div>
            </div>

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.title')}</label>
            <input
              type="text"
              value={formData.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="e.g. Two Sum"
              required
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.description')}</label>
            <textarea
              value={formData.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="Full problem statement..."
              rows={3}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.constraints')}</label>
            <textarea
              value={formData.constraints}
              onChange={(event) => updateField('constraints', event.target.value)}
              placeholder="e.g. 1 <= N <= 10^5"
              rows={2}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.sampleInput')}</label>
                <textarea
                  value={formData.sampleInput}
                  onChange={(event) => updateField('sampleInput', event.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.sampleOutput')}</label>
                <textarea
                  value={formData.sampleOutput}
                  onChange={(event) => updateField('sampleOutput', event.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none font-mono text-sm"
                />
              </div>
            </div>

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.explanation')}</label>
            <textarea
              value={formData.explanation}
              onChange={(event) => updateField('explanation', event.target.value)}
              placeholder="Explain how the sample output was reached..."
              rows={2}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <label className="block text-sm text-neutral-300 mb-1">
              {t('admin.problems.hint')} <span className="text-neutral-500">({t('admin.problems.hintNote')})</span>
            </label>
            <textarea
              value={formData.hint}
              onChange={(event) => updateField('hint', event.target.value)}
              placeholder="e.g. Try using a hash map to store visited elements..."
              rows={2}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <label className="block text-sm text-neutral-300 mb-1">
              {t('admin.problems.editorial')} <span className="text-neutral-500">({t('admin.problems.editorialNote')})</span>
            </label>
            <textarea
              value={formData.editorial}
              onChange={(event) => updateField('editorial', event.target.value)}
              placeholder="Approach, complexity analysis, and a full worked solution..."
              rows={5}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none"
            />

            <label className="block text-sm text-neutral-300 mb-1">
              {t('admin.problems.testCases')} <span className="text-neutral-500">({t('admin.problems.testCasesNote')})</span>
            </label>
            <textarea
              value={formData.testCases}
              onChange={(event) => updateField('testCases', event.target.value)}
              placeholder={'5 => 10\n3 => 6'}
              rows={3}
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400 resize-none font-mono text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.timeLimit')}</label>
                <input
                  type="number"
                  min="1"
                  value={formData.timeLimitSeconds}
                  onChange={(event) => updateField('timeLimitSeconds', Number(event.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-300 mb-1">{t('admin.problems.points')}</label>
                <input
                  type="number"
                  min="0"
                  value={formData.points}
                  onChange={(event) => updateField('points', Number(event.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-white
                             border border-neutral-700 focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium disabled:opacity-60"
              >
                {isSubmitting ? t('common.saving') : editingId ? t('admin.problems.saveChanges') : t('common.add')}
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <p className="text-neutral-400 text-sm">{t('admin.problems.loadingProblems')}</p>
      ) : (
        <div className="space-y-4">
          {topicList.map((topic) => {
            const topicProblems = problems.filter((problem) => problem.topic === topic)
            const isCategoryOpen = openCategory === topic

            return (
              <div key={topic} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">

                <button
                  onClick={() => toggleCategory(topic)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2">
                    <span className={`text-neutral-500 text-xs transition-transform ${isCategoryOpen ? 'rotate-90' : ''}`}>
                      ▶
                    </span>
                    <h3 className="font-semibold text-white">{topic}</h3>
                  </span>
                  <span className="text-xs text-neutral-500">
                    {t('admin.problems.problemsCount', { count: topicProblems.length })}
                  </span>
                </button>

                {isCategoryOpen && (
                  <div className="mt-4">
                    {topicProblems.length === 0 ? (
                      <p className="text-neutral-500 text-sm">{t('admin.problems.noProblemsYet')}</p>
                    ) : (
                      <div className="space-y-2">
                        {['EASY', 'MEDIUM', 'HARD'].map((level) => {
                          const problemsAtThisLevel = topicProblems.filter((p) => p.difficulty === level)
                          const isDifficultyOpen = openDifficulty === level

                          return (
                            <div key={level}>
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

                              {isDifficultyOpen && (
                                problemsAtThisLevel.length === 0 ? (
                                  <p className="text-neutral-500 text-xs pl-5 py-1">{t('admin.problems.noProblemsYet')}</p>
                                ) : (
                                  <ul className="space-y-1 mt-1 pl-5">
                                    {problemsAtThisLevel.map((problem) => (
                                      <li
                                        key={problem.id}
                                        className="flex items-center justify-between text-sm bg-neutral-950 rounded-lg px-3 py-2"
                                      >
                                        <span>{problem.title}</span>
                                        <span className="space-x-2">
                                          <button
                                            onClick={() => openEditForm(problem)}
                                            className="text-xs px-2 py-1 rounded-md bg-neutral-800 border border-neutral-700"
                                          >
                                            {t('common.edit')}
                                          </button>
                                          <button
                                            onClick={() => handleDelete(problem.id)}
                                            className="text-xs px-2 py-1 rounded-md bg-neutral-800 border border-neutral-700 text-red-400"
                                          >
                                            {t('common.delete')}
                                          </button>
                                        </span>
                                      </li>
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
    </div>
  )
}

export default AdminProblems
