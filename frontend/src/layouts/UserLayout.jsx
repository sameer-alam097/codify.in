import { useState, useEffect } from 'react'
import { useLocation, NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import SiteNavbar from '../components/SiteNavbar.jsx'
import SidebarAccountCard from '../components/SidebarAccountCard.jsx'
import useAppScale from '../hooks/useAppScale.js'
import AiChatWidget from '../components/AiChatWidget.jsx'
import PageGuard from '../components/PageGuard.jsx'
import usePageSettings from '../hooks/usePageSettings.js'
import { pageKeyForPath } from '../utils/pageRegistry.js'
import { IconHome, IconFolder, IconFileText, IconTrophy, IconAward, IconFlag, IconUser, IconSettings, IconHeadset } from '../components/Icons.jsx'

function UserLayout() {
  useAppScale()
  const { t } = useTranslation()
  const location = useLocation()
  const { isOff } = usePageSettings()

  // Small "SOON" tag next to pages the admin has switched off
  const soon = (path) =>
    isOff(pageKeyForPath(path)) ? (
      <span className="ml-auto rounded-full bg-yellow-400/15 px-2 py-0.5 font-mono text-[9px] font-semibold text-yellow-400">SOON</span>
    ) : null

  const sidebarItems = [
    { label: t('nav.dashboard'), icon: <IconHome />, path: '/user' },
    {
      label: t('nav.problems'),
      icon: <IconFolder />,
      path: '/user/problems',
      children: [
        { label: t('nav.allProblems'), path: '/user/problems' },
        { label: t('nav.easy'), path: '/user/problems?difficulty=easy' },
        { label: t('nav.medium'), path: '/user/problems?difficulty=medium' },
        { label: t('nav.hard'), path: '/user/problems?difficulty=hard' },
        { label: t('nav.solved'), path: '/user/problems?status=solved' },
        { label: t('nav.unsolved'), path: '/user/problems?status=unsolved' },
      ],
    },
    {
      label: t('nav.mySubmissions'),
      icon: <IconFileText />,
      path: '/user/submissions',
      children: [
        { label: t('nav.submissionHistory'), path: '/user/submissions' },
        { label: t('nav.accepted'), path: '/user/submissions?verdict=accepted' },
        { label: t('nav.failed'), path: '/user/submissions?verdict=failed' },
      ],
    },
    {
      label: t('nav.leaderboard'),
      icon: <IconTrophy />,
      path: '/user/leaderboard',
      children: [
        { label: t('nav.global'), path: '/user/leaderboard?scope=global' },
        { label: t('nav.weekly'), path: '/user/leaderboard?scope=weekly' },
        { label: t('nav.languageWise'), path: '/user/leaderboard?scope=language' },
      ],
    },
    { label: t('nav.rooms'), icon: <IconFlag />, path: '/user/rooms' },
    { label: t('nav.contests'), icon: <IconTrophy />, path: '/user/contests' },
    { label: t('nav.certificates'), icon: <IconAward />, path: '/user/certificates' },
    { label: t('nav.supportCenter'), icon: <IconHeadset />, path: '/user/support' },
    { label: t('common.profile'), icon: <IconUser />, path: '/user/profile' },
    { label: t('nav.settings'), icon: <IconSettings />, path: '/user/settings' },
  ]

  // Flat list for the mobile "Menu" button in the navbar
  const menuLinks = sidebarItems.map((item) => ({ to: item.path, label: item.label, icon: item.icon, end: item.path === '/user' }))

  // Auto-open the submenu that matches the current page
  const activeParent = sidebarItems.find(
    (item) => item.children && location.pathname.startsWith(item.path)
  )
  const [openMenu, setOpenMenu] = useState(activeParent ? activeParent.path : null)

  // Keep the submenu in sync on every navigation — not just the first render —
  // so arriving at a Problems/Submissions/Leaderboard page via the search box,
  // a card link, or any route other than clicking the sidebar parent still
  // opens the right submenu instead of leaving it collapsed.
  useEffect(() => {
    if (activeParent) {
      setOpenMenu(activeParent.path)
    }
  }, [location.pathname])

  function toggleMenu(path) {
    setOpenMenu((prev) => (prev === path ? null : path))
  }

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">

      {/* Same top nav as the public site, so it never disappears */}
      <SiteNavbar menuLinks={menuLinks} />

      <div className="flex flex-1 overflow-hidden">

        <aside className="hidden lg:flex w-[14rem] border-r border-neutral-800 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-col shrink-0 h-full overflow-y-auto bg-black">
          <nav className="flex-1 space-y-1">
            {sidebarItems.map((item) => {
              const hasChildren = Boolean(item.children)
              const isOpen = openMenu === item.path

              return (
                <div key={item.path}>
                  {hasChildren ? (
                    <button
                      onClick={() => toggleMenu(item.path)}
                      className={
                        location.pathname.startsWith(item.path)
                          ? 'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm whitespace-nowrap bg-blue-400 text-black font-semibold'
                          : 'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm whitespace-nowrap text-neutral-300 hover:bg-surface-2 hover:text-white'
                      }
                    >
                      <span className="flex items-center gap-2.5">{item.icon} {item.label}</span>
                      {soon(item.path)}
                    </button>
                  ) : (
                    <NavLink
                      to={item.path}
                      end={item.path === '/user'}
                      className={({ isActive }) =>
                        isActive
                          ? 'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap bg-blue-400 text-black font-semibold'
                          : 'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap text-neutral-300 hover:bg-surface-2 hover:text-white'
                      }
                    >
                      {item.icon} {item.label}
                      {soon(item.path)}
                    </NavLink>
                  )}

                  {hasChildren && isOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l border-neutral-800 pl-3">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          className={({ isActive }) =>
                            isActive && location.search === (child.path.split('?')[1] ? `?${child.path.split('?')[1]}` : '')
                              ? 'block px-3 py-1.5 rounded-lg text-xs text-blue-400 font-medium'
                              : 'block px-3 py-1.5 rounded-lg text-xs text-neutral-500 hover:text-white'
                          }
                        >
                          • {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>

          <SidebarAccountCard label={t('nav.userAccount', 'User Account')} />
        </aside>

        <main className="flex-1 px-4 lg:px-10 py-5 overflow-y-auto">
          <PageGuard>
            <Outlet />
          </PageGuard>
        </main>

      </div>

      <AiChatWidget />
    </div>
  )
}

export default UserLayout
