import { useState, useEffect } from 'react'
import { useNavigate, useLocation, NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ThemeToggle from '../components/ThemeToggle.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import AiChatWidget from '../components/AiChatWidget.jsx'
import { IconHome, IconFolder, IconFileText, IconTrophy, IconAward, IconFlag, IconUser, IconSettings, IconBell, IconLogOut, IconHeadset } from '../components/Icons.jsx'

function UserLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchText, setSearchText] = useState('')

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('name')
    localStorage.removeItem('email')
    navigate('/login')
  }

  function handleSearchKeyDown(event) {
    if (event.key === 'Enter' && searchText.trim() !== '') {
      navigate(`/user/problems?search=${encodeURIComponent(searchText.trim())}`)
    }
  }

  function handleSearchClick() {
    if (searchText.trim() !== '') {
      navigate(`/user/problems?search=${encodeURIComponent(searchText.trim())}`)
    }
  }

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
    { label: t('nav.assessments'), icon: <IconFlag />, path: '/user/rooms' },
    { label: t('nav.contests'), icon: <IconTrophy />, path: '/user/contests' },
    { label: t('nav.certificates'), icon: <IconAward />, path: '/user/certificates' },
    { label: t('nav.supportCenter'), icon: <IconHeadset />, path: '/user/support' },
    { label: t('common.profile'), icon: <IconUser />, path: '/user/profile' },
    { label: t('nav.settings'), icon: <IconSettings />, path: '/user/settings' },
  ]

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

      <header className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 shrink-0 bg-black">
        <button
          onClick={() => navigate('/user')}
          className="flex items-center gap-2.5 font-bold text-lg"
        >
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-lime-300 to-lime-600 text-black flex items-center justify-center text-sm">
            {'</>'}
          </span>
          <span>Codify<span className="gradient-text">.in</span></span>
        </button>

        <div className="hidden sm:flex items-center w-72">
          <input
            type="text"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder={t('common.searchProblems')}
            className="w-full px-4 py-1.5 rounded-l-lg bg-neutral-900 text-sm text-white
                       border border-neutral-800 border-r-0 focus:outline-none focus:border-lime-400"
          />
          <button
            onClick={handleSearchClick}
            className="px-4 py-1.5 rounded-r-lg bg-lime-400 text-black text-sm font-medium hover:bg-lime-300 transition"
          >
            {t('common.search')}
          </button>
        </div>

        <div className="flex items-center gap-4 text-sm text-neutral-300">
          <ThemeToggle />
          <LanguageSwitcher />
          <button className="hover:text-white flex items-center gap-1.5" title={t('nav.notifications')}>
            <IconBell />
          </button>
          <button
            onClick={() => navigate('/user/profile')}
            className="hover:text-white flex items-center gap-1.5"
          >
            <IconUser /> {t('common.profile')}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-900 text-red-400 hover:bg-red-950 transition"
          >
            <IconLogOut /> {t('common.logout')}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">

        <aside className="w-64 border-r border-neutral-800 p-4 shrink-0 h-full overflow-y-auto bg-black">
          <nav className="space-y-1">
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
                          ? 'w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm bg-lime-400 text-black font-semibold'
                          : 'w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm text-neutral-300 hover:bg-neutral-900 hover:text-white'
                      }
                    >
                      <span className="flex items-center gap-2.5">{item.icon} {item.label}</span>
                      <span className="text-xs">{isOpen ? '▾' : '▸'}</span>
                    </button>
                  ) : (
                    <NavLink
                      to={item.path}
                      end={item.path === '/user'}
                      className={({ isActive }) =>
                        isActive
                          ? 'flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm bg-lime-400 text-black font-semibold'
                          : 'flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm text-neutral-300 hover:bg-neutral-900 hover:text-white'
                      }
                    >
                      {item.icon} {item.label}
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
                              ? 'block px-3 py-1.5 rounded-lg text-xs text-lime-400 font-medium'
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
        </aside>

        <main className="flex-1 p-5 overflow-y-auto">
          <Outlet />
        </main>

      </div>

      <AiChatWidget />
    </div>
  )
}

export default UserLayout
