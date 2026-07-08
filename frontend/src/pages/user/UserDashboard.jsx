function UserDashboard() {
  const stats = {
    problemsSolved: 0,
    currentRank: '—',
    acceptanceRate: '0%',
    codingStreak: '0 days',
  }

  const solvedByDifficulty = [
    { level: 'Easy', solved: 0, color: 'bg-lime-400' },
    { level: 'Medium', solved: 0, color: 'bg-yellow-400' },
    { level: 'Hard', solved: 0, color: 'bg-red-400' },
  ]

  const languageUsage = [
    { language: 'Java', percent: 0 },
    { language: 'Python', percent: 0 },
    { language: 'C++', percent: 0 },
  ]

  const recentSubmissions = []

  const heatmapCells = new Array(35).fill(0)

  function heatColor(level) {
    if (level === 0) return 'bg-neutral-800'
    if (level === 1) return 'bg-lime-900'
    if (level === 2) return 'bg-lime-700'
    if (level === 3) return 'bg-lime-500'
    return 'bg-lime-400'
  }

  return (
    <div>

      <h2 className="text-xl font-bold mb-6">Welcome, User</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Problems Solved</p>
          <p className="text-2xl font-bold mt-1">{stats.problemsSolved}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Current Rank</p>
          <p className="text-2xl font-bold mt-1">{stats.currentRank}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Acceptance Rate</p>
          <p className="text-2xl font-bold mt-1">{stats.acceptanceRate}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Coding Streak</p>
          <p className="text-2xl font-bold mt-1">{stats.codingStreak}</p>
        </div>
      </div>

      <section className="mb-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold mb-4">📊 Solved by Difficulty</h3>
        <div className="space-y-3">
          {solvedByDifficulty.map((item) => (
            <div key={item.level}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-neutral-300">{item.level}</span>
                <span className="text-neutral-400">{item.solved} solved</span>
              </div>
              <div className="w-full bg-neutral-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${item.color}`}
                  style={{ width: `${item.solved * 10}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold mb-4">🔥 Coding Heatmap Calendar</h3>
        <div className="grid grid-cols-7 gap-1.5 w-fit">
          {heatmapCells.map((level, index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-sm ${heatColor(level)}`}
            />
          ))}
        </div>
        <p className="text-neutral-500 text-xs mt-3">Last 5 weeks (dummy data)</p>
      </section>

      <section className="mb-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold mb-4">🌐 Language Usage</h3>
        <div className="space-y-3">
          {languageUsage.map((item) => (
            <div key={item.language}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-neutral-300">{item.language}</span>
                <span className="text-neutral-400">{item.percent}%</span>
              </div>
              <div className="w-full bg-neutral-800 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-lime-400"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold mb-4">Recent Submissions</h3>
        {recentSubmissions.length === 0 ? (
          <p className="text-neutral-500 text-sm">No submissions yet — solve your first problem to see it here.</p>
        ) : (
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="text-neutral-400 border-b border-neutral-800">
              <th className="pb-2">Problem</th>
              <th className="pb-2">Verdict</th>
              <th className="pb-2">Language</th>
              <th className="pb-2">Time</th>
              <th className="pb-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {recentSubmissions.map((submission) => (
              <tr key={submission.id} className="border-b border-neutral-800 last:border-b-0">
                <td className="py-2">{submission.problem}</td>
                <td className="py-2">
                  <span
                    className={
                      submission.verdict === 'Accepted' ? 'text-lime-400' : 'text-red-400'
                    }
                  >
                    {submission.verdict}
                  </span>
                </td>
                <td className="py-2 text-neutral-400">{submission.language}</td>
                <td className="py-2 text-neutral-400">{submission.time}</td>
                <td className="py-2 text-neutral-400">{submission.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </section>

    </div>
  )
}

export default UserDashboard
