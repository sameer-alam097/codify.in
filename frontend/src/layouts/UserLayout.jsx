import { useNavigate } from 'react-router-dom'
import { Outlet } from 'react-router-dom'

function UserLayout() {
  const navigate = useNavigate()

  function handleLogout() {
    console.log('Logout clicked (not connected to backend yet)')
    navigate('/login')
  }

  const sidebarItems = [
    { label: 'Dashboard', enabled: true },
    { label: 'Problems', enabled: false },
    { label: 'My Submissions', enabled: false },
    { label: 'Progress Dashboard', enabled: false },
    { label: 'Leaderboard', enabled: false },
    { label: 'Profile', enabled: false },
    { label: 'Settings', enabled: false },
  ]

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">

      <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 shrink-0">
        <span className="font-bold text-lg">Codify.in</span>

        <input
          type="text"
          placeholder="Search Problems..."
          className="hidden sm:block w-72 px-4 py-1.5 rounded-lg bg-neutral-900 text-sm text-white
                     border border-neutral-800 focus:outline-none focus:border-lime-400"
        />

        <div className="flex items-center gap-5 text-sm text-neutral-300">
          <button className="hover:text-white">🔔 Notifications</button>
          <button className="hover:text-white">👤 Profile</button>
          <button
            onClick={handleLogout}
            className="text-red-400 hover:text-red-300"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">

        <aside className="w-56 border-r border-neutral-800 p-5 shrink-0 h-full">
          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <div
                key={item.label}
                className={
                  item.enabled
                    ? 'px-4 py-2 rounded-lg text-sm bg-lime-400 text-black font-semibold cursor-default'
                    : 'px-4 py-2 rounded-lg text-sm text-neutral-500 cursor-not-allowed'
                }
                title={item.enabled ? '' : 'Coming on a future day'}
              >
                {item.label}
              </div>
            ))}

            <div
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg text-sm text-red-400 hover:bg-neutral-900 cursor-pointer mt-4"
            >
              Logout
            </div>
          </nav>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default UserLayout
