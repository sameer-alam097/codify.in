import { useState } from 'react'

const initialCategories = [
  {
    name: 'Basics — Math & Patterns',
    problems: {
      Easy: [{ id: 1, title: 'Print Table of N' }],
      Medium: [{ id: 2, title: 'Check Armstrong Number' }],
      Hard: [{ id: 3, title: 'Print All Divisors in O(sqrt(N))' }],
    },
  },
  { name: 'Basics — Recursion', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Basics — Hashing', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Sorting Techniques', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Arrays', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Strings', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Hashing', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Binary Search', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Recursion', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Linked List', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Stack & Queue', problems: { Easy: [], Medium: [], Hard: [] } },
  { name: 'Sliding Window & Two Pointers', problems: { Easy: [], Medium: [], Hard: [] } },
]

function AdminProblems() {
  const [categories, setCategories] = useState(initialCategories)

  const [showForm, setShowForm] = useState(false)

  const [selectedTopic, setSelectedTopic] = useState(categories[0].name)
  const [selectedDifficulty, setSelectedDifficulty] = useState('Easy')
  const [questionTitle, setQuestionTitle] = useState('')

  function difficultyColor(level) {
    if (level === 'Easy') return 'text-lime-400'
    if (level === 'Medium') return 'text-yellow-400'
    return 'text-red-400'
  }

  const [openCategory, setOpenCategory] = useState(null)

  const [openDifficulty, setOpenDifficulty] = useState(null)

  function toggleCategory(categoryName) {
    if (openCategory === categoryName) {
      setOpenCategory(null)
      setOpenDifficulty(null)
    } else {
      setOpenCategory(categoryName)
      setOpenDifficulty(null)
    }
  }

  function toggleDifficulty(level) {
    setOpenDifficulty(openDifficulty === level ? null : level)
  }

  function handleAddProblem(event) {
    event.preventDefault()

    if (questionTitle.trim() === '') {
      return
    }

    const newProblem = {
      id: Date.now(),
      title: questionTitle.trim(),
    }

    const updatedCategories = categories.map((category) => {
      if (category.name !== selectedTopic) {
        return category
      }

      return {
        ...category,
        problems: {
          ...category.problems,
          [selectedDifficulty]: [...category.problems[selectedDifficulty], newProblem],
        },
      }
    })

    setCategories(updatedCategories)

    setQuestionTitle('')
    setShowForm(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Problem Management</h2>

        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium"
        >
          + Add Problem
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">

          <form
            onSubmit={handleAddProblem}
            className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold mb-4">Add New Problem</h3>

            <label className="block text-sm text-neutral-300 mb-1">Topic</label>
            <select
              value={selectedTopic}
              onChange={(event) => setSelectedTopic(event.target.value)}
              className="w-full mb-4 px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                         border border-neutral-700 focus:outline-none focus:border-lime-400
                         cursor-pointer hover:border-neutral-600 transition"
            >
              {categories.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>

            <label className="block text-sm text-neutral-300 mb-1">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(event) => setSelectedDifficulty(event.target.value)}
              className="w-full mb-4 px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                         border border-neutral-700 focus:outline-none focus:border-lime-400
                         cursor-pointer hover:border-neutral-600 transition"
            >
              <option value="Easy">🟢 Easy</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Hard">🔴 Hard</option>
            </select>

            <label className="block text-sm text-neutral-300 mb-1">Question</label>
            <textarea
              value={questionTitle}
              onChange={(event) => setQuestionTitle(event.target.value)}
              placeholder="Paste or type the question title here..."
              rows={3}
              required
              className="w-full mb-5 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400
                         resize-none"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm
                           border border-neutral-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium"
              >
                Add
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {categories.map((category) => {
          const totalProblems =
            category.problems.Easy.length +
            category.problems.Medium.length +
            category.problems.Hard.length

          const isCategoryOpen = openCategory === category.name

          return (
            <div
              key={category.name}
              className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5"
            >

              <button
                onClick={() => toggleCategory(category.name)}
                className="w-full flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2">

                  <span
                    className={`text-neutral-500 text-xs transition-transform ${
                      isCategoryOpen ? 'rotate-90' : ''
                    }`}
                  >
                    ▶
                  </span>
                  <h3 className="font-semibold text-white">{category.name}</h3>
                </span>
                <span className="text-xs text-neutral-500">
                  {totalProblems} problem{totalProblems !== 1 ? 's' : ''}
                </span>
              </button>

              {isCategoryOpen && (
                <div className="mt-4">
                  {totalProblems === 0 ? (
                    <p className="text-neutral-500 text-sm">No problems yet</p>
                  ) : (
                    <div className="space-y-2">
                      {['Easy', 'Medium', 'Hard'].map((level) => {
                        const problemsAtThisLevel = category.problems[level]
                        const isDifficultyOpen = openDifficulty === level

                        return (
                          <div key={level}>

                            <button
                              onClick={() => toggleDifficulty(level)}
                              className="w-full flex items-center justify-between text-left py-1"
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className={`text-neutral-600 text-[10px] transition-transform ${
                                    isDifficultyOpen ? 'rotate-90' : ''
                                  }`}
                                >
                                  ▶
                                </span>
                                <span className={`text-xs font-semibold ${difficultyColor(level)}`}>
                                  {level}
                                </span>
                              </span>
                              <span className="text-xs text-neutral-500">
                                {problemsAtThisLevel.length}
                              </span>
                            </button>

                            {isDifficultyOpen && (
                              problemsAtThisLevel.length === 0 ? (
                                <p className="text-neutral-500 text-xs pl-5 py-1">
                                  No {level.toLowerCase()} problems yet
                                </p>
                              ) : (
                                <ul className="space-y-1 mt-1 pl-5">
                                  {problemsAtThisLevel.map((problem) => (
                                    <li
                                      key={problem.id}
                                      className="flex items-center justify-between text-sm bg-neutral-950 rounded-lg px-3 py-2"
                                    >
                                      <span>{problem.title}</span>
                                      <span className="space-x-2">
                                        <button className="text-xs px-2 py-1 rounded-md bg-neutral-800 border border-neutral-700">
                                          Edit
                                        </button>
                                        <button className="text-xs px-2 py-1 rounded-md bg-neutral-800 border border-neutral-700 text-red-400">
                                          Delete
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

      <p className="text-neutral-500 text-sm mt-4">
        Test case management for each problem will be added on a future day.
      </p>
    </div>
  )
}

export default AdminProblems
