import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import SiteNavbar from '../components/SiteNavbar.jsx'
import SidebarAccountCard from '../components/SidebarAccountCard.jsx'
import SidebarShell from '../components/SidebarShell.jsx'
import useAppScale from '../hooks/useAppScale.js'
import { IconGrid, IconFolder, IconUsers, IconShield, IconListChecks, IconTrophy, IconAward, IconHeadset, IconPlus, IconSettings, IconUser } from '../components/Icons.jsx'

function AdminLayout() {
  useAppScale()
  const { t } = useTranslation()

  const sidebarLinks = [
    { to: '/admin', label: t('nav.dashboard'), end: true, icon: <IconGrid /> },
    { to: '/admin/problems', label: t('nav.problemManagement'), icon: <IconFolder /> },
    { to: '/admin/bulk-add', label: t('nav.bulkAddProblems', 'Bulk Add Problems'), icon: <IconPlus /> },
    { to: '/admin/users', label: t('nav.userManagement'), icon: <IconUsers /> },
    { to: '/admin/admins', label: t('nav.adminManagement'), icon: <IconShield /> },
    { to: '/admin/submissions', label: t('nav.submissions'), icon: <IconListChecks /> },
    { to: '/admin/leaderboard', label: t('nav.leaderboard'), icon: <IconTrophy /> },
    { to: '/admin/contests', label: t('nav.contests'), icon: <IconAward /> },
    { to: '/admin/avatars', label: t('nav.avatars', 'Avatars'), icon: <IconUser /> },
    { to: '/admin/page-control', label: t('nav.pageControl', 'Page Control'), icon: <IconSettings /> },
    { to: '/admin/support', label: t('nav.supportCenter'), icon: <IconHeadset /> },
  ]

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">

      {/* Same top nav as the user side and the public site */}
      <SiteNavbar />

      <div className="flex flex-1 overflow-hidden">

        <SidebarShell className="w-[15rem] border-r border-neutral-800 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex flex-col shrink-0 h-full overflow-y-auto bg-black">
          <nav className="flex-1 space-y-1">
            {sidebarLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm bg-blue-400 text-black font-semibold'
                    : 'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-neutral-300 hover:bg-surface-2 hover:text-white'
                }
              >
                {link.icon} {link.label}
              </NavLink>
            ))}
          </nav>

          <SidebarAccountCard label={t('nav.adminAccount', 'Admin Account')} />
        </SidebarShell>

        <main className="flex-1 p-5 overflow-y-auto">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
