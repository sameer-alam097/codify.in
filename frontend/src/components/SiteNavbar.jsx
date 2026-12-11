import LogoMark from './LogoMark';
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ThemeToggle from './ThemeToggle.jsx'
import { SHOW_TRANSLATION } from '../config/features.js'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import {
  IconHome, IconFolder, IconTrophy, IconFlag, IconAward, IconFileText, IconUser,
  IconSettings, IconLogOut, IconHeadset, IconShield, IconGrid, IconGlobe,
  IconPlus, IconUsers, IconListChecks,
} from './Icons.jsx'

const Chevron = ({ open }) => (
  <svg className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
)

function readAuth() {
  return {
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
    name: localStorage.getItem('name') || '',
    email: localStorage.getItem('email') || '',
  }
}

// Reusable dropdown (desktop)
function Dropdown({ label, icon, items, isOpen, setOpen, onPick }) {
  const ref = useRef(null)
  useEffect(() => {
    function outside(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [setOpen])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!isOpen)}
        className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-surface-2"
      >
        {icon}{label}<Chevron open={isOpen} />
      </button>
      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+10px)] z-50 min-w-[250px] rounded-2xl border border-border bg-surface p-2 shadow-xl flex flex-col gap-2">
          <span className="absolute -top-[7px] left-6 h-3.5 w-3.5 rotate-45 border-l border-t border-border bg-surface" />
          {items.map(({ label: l, desc, to, icon: ic, color }) => (
            <Link
              key={to}
              to={to}
              onClick={() => { setOpen(false); onPick?.() }}
              className="flex items-center gap-3 rounded-xl border border-black/55 dark:border-white/40 px-3 py-2.5 transition-[background-color] hover:bg-surface-2"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg dark:brightness-125 dark:saturate-150" style={{ background: `${color}22`, color }}>{ic}</span>
              <span>
                <span className="block text-sm font-semibold text-foreground">{l}</span>
                <span className="block whitespace-nowrap text-xs text-muted">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SiteNavbar({ menuLinks: pageMenuLinks = [] }) {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [auth, setAuth] = useState(readAuth)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [learnOpen, setLearnOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [sideMenuOpen, setSideMenuOpen] = useState(false)
  const userRef = useRef(null)
  const headerRef = useRef(null)
  const [menuTop, setMenuTop] = useState(64)

  const loggedIn = Boolean(auth.token)
  const isAdmin = auth.role === 'ADMIN'
  const base = isAdmin ? '/admin' : '/user'

  // refresh auth state + close menus on every navigation
  useEffect(() => {
    setAuth(readAuth())
    setMobileOpen(false); setLearnOpen(false); setMoreOpen(false); setUserOpen(false); setSideMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function outside(e) { if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false) }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])

  // Mobile menu is rendered in a portal (backdrop-filter on the header would
  // otherwise trap `position: fixed`), so measure where the header ends.
  useEffect(() => {
    if (!mobileOpen && !sideMenuOpen) return
    const measure = () => {
      if (headerRef.current) setMenuTop(Math.round(headerRef.current.getBoundingClientRect().bottom))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [mobileOpen, sideMenuOpen])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    document.body.classList.toggle('nav-open', mobileOpen)
    return () => { document.body.style.overflow = ''; document.body.classList.remove('nav-open') }
  }, [mobileOpen])

  function logout() {
    ['token', 'role', 'name', 'email'].forEach((k) => localStorage.removeItem(k))
    setAuth(readAuth())
    navigate('/login')
  }

  // Dashboard links for the mobile "Menu" button. Admin/User layouts pass their
  // own list; on other pages (Home etc.) a logged-in user gets this default.
  const defaultMenuLinks = !loggedIn ? [] : isAdmin ? [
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
  ] : [
    { to: '/user', label: t('nav.dashboard'), end: true, icon: <IconHome /> },
    { to: '/user/problems', label: t('nav.problems'), icon: <IconFolder /> },
    { to: '/user/submissions', label: t('nav.mySubmissions'), icon: <IconFileText /> },
    { to: '/user/leaderboard', label: t('nav.leaderboard'), icon: <IconTrophy /> },
    { to: '/user/rooms', label: t('nav.rooms'), icon: <IconFlag /> },
    { to: '/user/contests', label: t('nav.contests'), icon: <IconTrophy /> },
    { to: '/user/certificates', label: t('nav.certificates'), icon: <IconAward /> },
    { to: '/user/support', label: t('nav.supportCenter'), icon: <IconHeadset /> },
    { to: '/user/profile', label: t('common.profile'), icon: <IconUser /> },
    { to: '/user/settings', label: t('nav.settings'), icon: <IconSettings /> },
  ]
  const menuLinks = pageMenuLinks.length > 0 ? pageMenuLinks : defaultMenuLinks

  const mainLinks = [
    { label: t('site.nav.home'), to: '/', end: true, icon: <IconHome className="w-4 h-4" /> },
    { label: t('site.nav.practice'), to: `${base}/problems`, icon: <IconFolder className="w-4 h-4" /> },
    { label: t('nav.contests'), to: `${base}/contests`, icon: <IconTrophy className="w-4 h-4" /> },
    { label: t('site.nav.leaderboard'), to: `${base}/leaderboard`, icon: <IconGlobe className="w-4 h-4" /> },
  ]
  const learnItems = [
    { label: t('site.nav.rooms'), desc: t('site.desc.rooms'), to: `${base}/rooms`, icon: <IconFlag />, color: '#60a5fa' },
    { label: t('site.nav.certificates'), desc: t('site.desc.certificates'), to: `${base}/certificates`, icon: <IconAward />, color: '#eab308' },
    { label: t('site.nav.submissions'), desc: t('site.desc.submissions'), to: `${base}/submissions`, icon: <IconFileText />, color: '#a78bfa' },
  ]
  const moreItems = [
    { label: t('site.nav.support'), desc: t('site.desc.support'), to: `${base}/support`, icon: <IconHeadset />, color: '#06b6d4' },
  ]
  // Admins only get the practice-side links that exist for them
  // Admin pill = Home, Problems, Contests, Leaderboard, Submissions + More.
  // These admin pages exist: /admin/problems, /admin/contests, /admin/leaderboard, /admin/submissions.
  const adminLinks = [
    ...mainLinks.map((l) => (
      l.to === `${base}/problems` ? { ...l, label: t('nav.problems') } : l
    )),
    { label: t('nav.submissions'), to: `${base}/submissions`, icon: <IconFileText className="w-4 h-4" /> },
  ]
  const visibleMain = isAdmin ? adminLinks : mainLinks
  const visibleLearn = isAdmin ? [] : learnItems
  const dashPath = isAdmin ? '/admin' : '/user'
  const dashLabel = isAdmin ? t('site.nav.adminPanel') : t('site.nav.dashboard')
  const initial = (auth.name || 'U').trim().charAt(0).toUpperCase()

  return (
    <header
      ref={headerRef}
      className={`site-navbar sticky top-0 z-50 w-full border-b transition-colors ${
        scrolled ? 'border-border bg-surface/90 backdrop-blur-xl shadow-lg' : 'border-border bg-bg/70 backdrop-blur-md'
      }`}
    >
      <div className="drop flex lg:grid lg:grid-cols-[1fr_auto_1fr] h-16 w-full items-center gap-6 px-3 sm:px-4 lg:px-5">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5 justify-self-start">
          <LogoMark />
          <span className="text-xl font-bold leading-none text-foreground" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            Codify<span className="text-[#60a5fa] dark:text-accent">.in</span>
          </span>
        </Link>

        {/* Desktop nav pill */}
        <nav className="hidden lg:flex justify-self-center items-center gap-1 rounded-full border border-border bg-surface/60 px-2 py-1.5 backdrop-blur-md">
          {visibleMain.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                  isActive && (l.end ? location.pathname === '/' : true)
                    ? 'bg-accent text-black' : 'text-foreground hover:bg-surface-2'
                }`
              }
            >
              {l.icon}{l.label}
            </NavLink>
          ))}
          {visibleLearn.length > 0 && (
            <Dropdown label={t('site.nav.learn')} icon={<IconAward className="w-4 h-4" />} items={visibleLearn} isOpen={learnOpen}
              setOpen={(v) => { setLearnOpen(v); if (v) setMoreOpen(false) }} />
          )}
          <Dropdown label={t('site.nav.more')} icon={null} items={moreItems} isOpen={moreOpen}
            setOpen={(v) => { setMoreOpen(v); if (v) setLearnOpen(false) }} />
        </nav>

        {/* Right side */}
        <div className="hidden lg:flex ml-auto justify-self-end items-center gap-3">
          <ThemeToggle />
          {SHOW_TRANSLATION && <LanguageSwitcher />}
          {loggedIn ? (
            <>
              <Link to={dashPath} className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-accent px-4 py-2 text-sm font-bold text-black hover:opacity-90">
                <IconGrid className="w-4 h-4" />{dashLabel}
              </Link>
              <div className="relative" ref={userRef}>
                <button
                  type="button"
                  onClick={() => setUserOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 transition-[border-color] hover:border-accent/50"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-accent text-xs font-bold text-black">{initial}</span>
                  <span className="text-sm font-medium text-foreground">{auth.name.split(' ')[0]}</span>
                  <Chevron open={userOpen} />
                </button>
                {userOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-60">
                    <span className="absolute -top-[7px] right-6 h-3.5 w-3.5 rotate-45 border-l border-t border-border bg-surface" />
                    <div className="relative overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
                      <div className="border-b border-border px-3 py-2.5">
                        <p className="truncate text-sm font-semibold text-foreground">{auth.name}</p>
                        {auth.email && <p className="truncate text-xs text-muted">{auth.email}</p>}
                      </div>
                      <div className="flex flex-col gap-1.5 p-1.5">
                        <Link to={dashPath} className="flex items-center gap-3 rounded-lg border border-black/55 dark:border-white/40 px-3 py-2.5 text-sm font-medium text-foreground transition-[background-color] hover:bg-surface-2">
                          <IconGrid className="w-4 h-4" />
                          <span className="flex flex-col leading-tight">
                            <span className="font-semibold">{dashLabel}</span>
                            <span className="mt-0.5 text-xs font-normal text-muted">{t('site.desc.dashboard', 'Track your progress')}</span>
                          </span>
                        </Link>
                        {!isAdmin && (
                          <>
                            <Link to="/user/profile" className="flex items-center gap-3 rounded-lg border border-black/55 dark:border-white/40 px-3 py-2.5 text-sm font-medium text-foreground transition-[background-color] hover:bg-surface-2">
                              <IconUser className="w-4 h-4" />
                              <span className="flex flex-col leading-tight">
                                <span className="font-semibold">{t('site.nav.profile')}</span>
                                <span className="mt-0.5 text-xs font-normal text-muted">{t('site.desc.profile', 'View your profile')}</span>
                              </span>
                            </Link>
                            <Link to="/user/settings" className="flex items-center gap-3 rounded-lg border border-black/55 dark:border-white/40 px-3 py-2.5 text-sm font-medium text-foreground transition-[background-color] hover:bg-surface-2">
                              <IconSettings className="w-4 h-4" />
                              <span className="flex flex-col leading-tight">
                                <span className="font-semibold">{t('site.nav.settings')}</span>
                                <span className="mt-0.5 text-xs font-normal text-muted">{t('site.desc.settings', 'Manage your account')}</span>
                              </span>
                            </Link>
                          </>
                        )}
                        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-lg border border-black/55 dark:border-white/40 px-3 py-2.5 text-left text-sm font-medium text-red-500 transition-[background-color] hover:bg-red-500/10">
                          <IconLogOut className="w-4 h-4" />
                          <span className="flex flex-col leading-tight">
                            <span className="font-semibold">{t('common.logout')}</span>
                            <span className="mt-0.5 text-xs font-normal text-muted">{t('site.desc.logout', 'Sign out of your account')}</span>
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-2">{t('common.logIn')}</Link>
              <Link to="/signup" className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-black hover:opacity-90">{t('common.signUp')}</Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex lg:hidden ml-auto items-center gap-2">
          {menuLinks.length > 0 && (
            <button
              type="button"
              aria-expanded={sideMenuOpen}
              onClick={() => { setMobileOpen(false); setSideMenuOpen((v) => !v) }}
              className={`flex h-9 items-center gap-1 rounded-full border px-3 text-sm font-semibold ${
                sideMenuOpen ? 'border-accent bg-accent text-black' : 'border-border bg-surface text-foreground'
              }`}
            >
              Menu <Chevron open={sideMenuOpen} />
            </button>
          )}
          {SHOW_TRANSLATION && <LanguageSwitcher />}
          <ThemeToggle />
          <button aria-label="Menu" onClick={() => { setSideMenuOpen(false); setMobileOpen((v) => !v) }} className="grid size-9 place-items-center rounded-full border border-border bg-surface text-foreground">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {mobileOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Dashboard links (admin / user) — "Menu" button in the mobile navbar */}
      {sideMenuOpen && createPortal(
        <div className="lg:hidden">
          <div className="fixed inset-0 z-40" onClick={() => setSideMenuOpen(false)} />
          <div className="fixed inset-x-3 z-50 flex max-h-[70vh] flex-col gap-0.5 overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-xl" style={{ top: menuTop + 6 }}>
            {menuLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={() => setSideMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                    isActive ? 'bg-accent font-semibold text-black' : 'font-medium text-foreground hover:bg-surface-2'
                  }`
                }
              >
                <span className="grid size-6 place-items-center [&>svg]:h-4 [&>svg]:w-4">{l.icon}</span>
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>,
        document.body
      )}

      {/* Mobile menu */}
      {mobileOpen && createPortal(
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-bg px-8 py-5 border-t border-border" style={{ top: menuTop }}>
          <div className="flex flex-col gap-3">
            {[...visibleMain, ...visibleLearn, ...moreItems].map((l) => (
              <Link key={l.to} to={l.to} className="flex items-center gap-3 rounded-xl border border-accent/40 px-3 py-2 text-sm font-semibold text-foreground hover:bg-surface-2">
                <span className="grid size-8 place-items-center rounded-lg bg-accent/15 text-blue-600 dark:text-accent">{l.icon}</span>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5">
            {loggedIn ? (
              <>
                <Link to={dashPath} className="rounded-xl bg-accent py-3 text-center text-sm font-bold text-black">{dashLabel}</Link>
                <button onClick={logout} className="rounded-xl border border-red-500/40 py-3 text-sm font-semibold text-red-400">{t('common.logout')}</button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-xl border border-border py-3 text-center text-sm font-semibold text-foreground">{t('common.logIn')}</Link>
                <Link to="/signup" className="rounded-xl bg-accent py-3 text-center text-sm font-bold text-black">{t('common.signUp')}</Link>
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </header>
  )
}
