import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ThemeToggle from '../components/ThemeToggle.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { IconGrid, IconFolder, IconUsers, IconShield, IconListChecks, IconTrophy, IconAward, IconLogOut, IconHeadset } from '../components/Icons.jsx'

function AdminLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('name')
    navigate('/login')
  }

  const sidebarLinks = [
    { to: '/admin', label: t('nav.adminHome'), end: true, icon: <IconGrid /> },
    { to: '/admin/problems', label: t('nav.problemManagement'), icon: <IconFolder /> },
    { to: '/admin/users', label: t('nav.userManagement'), icon: <IconUsers /> },
    { to: '/admin/admins', label: t('nav.adminManagement'), icon: <IconShield /> },
    { to: '/admin/submissions', label: t('nav.submissions'), icon: <IconListChecks /> },
    { to: '/admin/leaderboard', label: t('nav.leaderboard'), icon: <IconTrophy /> },
    { to: '/admin/contests', label: t('nav.contests'), icon: <IconAward /> },
    { to: '/admin/support', label: t('nav.supportCenter'), icon: <IconHeadset /> },
  ]

  return (
    <div className="h-screen bg-black text-white flex overflow-hidden">

      <aside className="w-64 border-r border-neutral-800 p-4 flex flex-col shrink-0 h-screen bg-black">

        <h2 className="font-display text-lg font-bold mb-8 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-lime-300 to-lime-600 text-black flex items-center justify-center text-sm font-mono">
            {'</>'}
          </span>
          <span>Codify <span className="gradient-text">Admin</span></span>
        </h2>

        <nav className="flex-1 space-y-1">
          {sidebarLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-lime-400 text-black font-semibold'
                    : 'text-neutral-300 hover:bg-neutral-900'
                }`
              }
            >
              {link.icon} {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm text-red-400
                     border border-neutral-800 hover:bg-neutral-900 text-left"
        >
          <IconLogOut /> {t('common.logout')}
        </button>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">

        <header className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 shrink-0 bg-black">
          <h1 className="font-display text-xl font-bold">{t('nav.adminDashboard')}</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <LanguageSwitcher />
            <span className="text-neutral-400 text-sm">{t('nav.loggedInAsAdmin')}</span>
          </div>
        </header>

        <main className="p-5 overflow-y-auto flex-1">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
