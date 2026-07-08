function AdminSubmissions() {
  const dummySubmissions = [
    { id: 101, user: 'Rahul Sharma', problem: 'Two Sum', verdict: 'Accepted', language: 'Java' },
    { id: 102, user: 'Priya Singh', problem: 'Reverse String', verdict: 'Wrong Answer', language: 'Python' },
    { id: 103, user: 'Aman Verma', problem: 'Binary Search', verdict: 'Accepted', language: 'C++' },
  ]

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Recent Submissions</h2>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="text-neutral-400 border-b border-neutral-800">
              <th className="pb-2">User</th>
              <th className="pb-2">Problem</th>
              <th className="pb-2">Verdict</th>
              <th className="pb-2">Language</th>
            </tr>
          </thead>
          <tbody>
            {dummySubmissions.map((submission) => (
              <tr key={submission.id} className="border-b border-neutral-800 last:border-b-0">
                <td className="py-2">{submission.user}</td>
                <td className="py-2 text-neutral-400">{submission.problem}</td>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminSubmissions
