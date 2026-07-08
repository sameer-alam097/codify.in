function AdminHome() {
  const summary = {
    totalUsers: 3,
    totalSubmissions: 3,
    totalProblems: 2,
  }

  const recentActivity = [
    { id: 1, text: 'Aman Verma submitted "Binary Search" (Accepted)', date: '02 Jul 2026' },
    { id: 2, text: 'Priya Singh submitted "Reverse String" (Wrong Answer)', date: '02 Jul 2026' },
    { id: 3, text: 'New problem "Two Sum" added', date: '01 Jul 2026' },
    { id: 4, text: 'Rahul Sharma registered as a new user', date: '30 Jun 2026' },
  ]

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Overview</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Total Users</p>
          <p className="text-3xl font-bold mt-1">{summary.totalUsers}</p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Total Submissions</p>
          <p className="text-3xl font-bold mt-1">{summary.totalSubmissions}</p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <p className="text-neutral-400 text-sm">Total Problems</p>
          <p className="text-3xl font-bold mt-1">{summary.totalProblems}</p>
        </div>

      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold mb-4">Recent Activity</h3>

        <ul className="space-y-3">
          {recentActivity.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between border-b border-neutral-800 pb-3 last:border-b-0 last:pb-0"
            >
              <span className="text-sm text-neutral-200">{item.text}</span>
              <span className="text-xs text-neutral-500">{item.date}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-neutral-500 text-xs mt-6">
        Use the sidebar to manage Problems, Users, or view all Submissions in detail.
      </p>
    </div>
  )
}

export default AdminHome
