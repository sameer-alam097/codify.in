function AdminUsers() {
  const dummyUsers = [
    { id: 1, name: 'Rahul Sharma', email: 'rahul@example.com', status: 'Active' },
    { id: 2, name: 'Priya Singh', email: 'priya@example.com', status: 'Inactive' },
    { id: 3, name: 'Aman Verma', email: 'aman@example.com', status: 'Active' },
  ]

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">User Management</h2>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="text-neutral-400 border-b border-neutral-800">
              <th className="pb-2">Name</th>
              <th className="pb-2">Email</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {dummyUsers.map((user) => (
              <tr key={user.id} className="border-b border-neutral-800 last:border-b-0">
                <td className="py-2">{user.name}</td>
                <td className="py-2 text-neutral-400">{user.email}</td>
                <td className="py-2">
                  <span
                    className={
                      user.status === 'Active' ? 'text-lime-400' : 'text-neutral-500'
                    }
                  >
                    {user.status}
                  </span>
                </td>
                <td className="py-2">
                  <button className="text-xs px-3 py-1 rounded-md bg-neutral-800 border border-neutral-700">
                    Toggle Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminUsers
