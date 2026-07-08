import { NavLink, Outlet, useNavigate } from 'react-router-dom'

function AdminLayout() {
  const navigate = useNavigate()

  function handleLogout() {
    console.log('Logout clicked (not connected to backend yet)')
    navigate('/login')
  }

  const sidebarLinks = [
    { to: '/admin', label: 'Home', end: true },
    { to: '/admin/problems', label: 'Problem Management' },
    { to: '/admin/users', label: 'User Management' },
    { to: '/admin/submissions', label: 'Submissions' },
  ]

  return (
    <div className="h-screen bg-black text-white flex overflow-hidden">

      <aside className="w-64 border-r border-neutral-800 p-5 flex flex-col shrink-0 h-screen">

        <h2 className="text-lg font-bold mb-8">Admin Panel</h2>

        <nav className="flex-1 space-y-1">
          {sidebarLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-lime-400 text-black font-semibold'
                    : 'text-neutral-300 hover:bg-neutral-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-4 px-4 py-2 rounded-lg text-sm text-red-400
                     border border-neutral-800 hover:bg-neutral-900 text-left"
        >
          Logout
        </button>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">

        <header className="flex items-center justify-between px-8 py-5 border-b border-neutral-800 shrink-0">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <span className="text-neutral-400 text-sm">Logged in as: Admin</span>
        </header>

        <main className="p-8 overflow-y-auto flex-1">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
