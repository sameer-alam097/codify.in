import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../utils/languages.js'
import { IconFolder, IconTrophy, IconFlag, IconGlobe, IconAward, IconHeadset, IconRocket, IconLogIn } from '../components/Icons.jsx'
import SiteNavbar from '../components/SiteNavbar.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import HeroEditor from '../components/HeroEditor.jsx'
import './landing.css'

const FEATURE_ICONS = {
  auth: <><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4" /><path d="m21 2-9.6 9.6" /><circle cx="7.5" cy="15.5" r="5.5" /></>,
  problemBank: <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
  editor: <><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></>,
  execution: <><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>,
  evaluation: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
  leaderboard: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>,
  editorials: <><path d="M12 7v14" /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /></>,
  apiSecurity: <><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></>,
}
const features = [
  { key: 'auth', status: 'live' }, { key: 'problemBank', status: 'live' }, { key: 'editor', status: 'live' },
  { key: 'execution', status: 'live' }, { key: 'evaluation', status: 'live' }, { key: 'leaderboard', status: 'live' },
  { key: 'editorials', status: 'soon' }, { key: 'apiSecurity', status: 'soon' },
]
const steps = ['pick', 'write', 'run', 'track'].map((key, i) => ({ key, number: `0${i + 1}` }))
const explore = [
  { key: 'practice', to: '/user/problems', icon: <IconFolder className="w-5 h-5" /> },
  { key: 'contests', to: '/user/contests', icon: <IconTrophy className="w-5 h-5" /> },
  { key: 'rooms', to: '/user/rooms', icon: <IconFlag className="w-5 h-5" /> },
  { key: 'leaderboard', to: '/user/leaderboard', icon: <IconGlobe className="w-5 h-5" /> },
  { key: 'certificates', to: '/user/certificates', icon: <IconAward className="w-5 h-5" /> },
  { key: 'support', to: '/user/support', icon: <IconHeadset className="w-5 h-5" /> },
]

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// "10" counts up from 0; any other text (Instant, Live...) is shown as-is
function CountUp({ text }) {
  const target = /^\d+$/.test(text) ? Number(text) : null
  const [val, setVal] = useState(target == null ? text : 0)
  useEffect(() => {
    if (target == null) { setVal(text); return undefined }
    if (reduced()) { setVal(target); return undefined }
    let raf
    const start = setTimeout(() => {
      const t0 = performance.now()
      const f = (t) => {
        const p = Math.min((t - t0) / 1200, 1)
        setVal(Math.round(target * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(f)
      }
      raf = requestAnimationFrame(f)
    }, 900)
    return () => { clearTimeout(start); cancelAnimationFrame(raf) }
  }, [text, target])
  return <>{val}</>
}

const Arrow = () => (
  <span className="arr inline-block">
    <svg className="inline-block h-4 w-4 align-[-3px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
  </span>
)

function LandingPage() {
  const { t } = useTranslation()
  const loggedIn = Boolean(localStorage.getItem('token'))
  const startTo = loggedIn ? (localStorage.getItem('role') === 'ADMIN' ? '/admin/problems' : '/user/problems') : '/signup'

  // scroll progress bar, scroll reveal and card spotlight
  useEffect(() => {
    const bar = document.getElementById('lp-pbar')
    const onScroll = () => {
      const h = document.documentElement
      if (bar) bar.style.width = `${(h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)) * 100}%`
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const els = [...document.querySelectorAll('.lp-root .rv')]
    const timers = []
    let io
    if (reduced()) els.forEach((e) => e.classList.remove('rv'))
    else {
      io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return
        const el = en.target
        el.classList.add('in')
        io.unobserve(el)
        const d = parseInt(el.style.getPropertyValue('--d'), 10) || 0
        // clean up afterwards so normal hover effects work
        timers.push(setTimeout(() => { el.classList.remove('rv', 'in', 'pop'); el.style.removeProperty('--d') }, d + 900))
      }), { threshold: 0.15 })
      els.forEach((e) => io.observe(e))
    }

    const onMove = (e) => {
      const c = e.target.closest && e.target.closest('.spot')
      if (!c) return
      const r = c.getBoundingClientRect()
      c.style.setProperty('--mx', `${e.clientX - r.left}px`)
      c.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('mousemove', onMove)

    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mousemove', onMove)
      if (io) io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex min-h-screen w-full flex-col bg-bg text-foreground">
    <SiteNavbar />
    <main className="lp-root w-full flex-1">
      <div id="lp-pbar" />

      {/* Hero */}
      <section className="relative grid w-full items-start gap-12 overflow-hidden px-8 pb-12 pt-5 sm:px-12 sm:pt-10 lg:grid-cols-2 lg:px-16">
        <div className="blob pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <span style={{ '--d': '100ms' }} className="hrise mb-3.5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-4 py-2 font-mono text-xs uppercase tracking-widest text-blue-600 dark:text-accent lg:text-[13px]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />{t('landing.heroTag')}
          </span>
          <h1 style={{ '--d': '220ms' }} className="hrise mb-4 text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[4.25rem] min-[1600px]:text-[5rem]">
            {t('landing.heroTitleLine1')}<br />
            <span className="text-blue-600 dark:text-accent">{t('landing.heroTitleLine2')}</span>
          </h1>
          <p style={{ '--d': '340ms' }} className="hrise mb-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg lg:text-[22px]">{t('landing.heroDescription')}</p>
          <div style={{ '--d': '460ms' }} className="hrise mb-6 flex flex-wrap gap-4">
            <Link to={startTo} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-8 py-3.5 text-sm font-bold text-black hover:opacity-90 sm:w-auto lg:px-9 lg:text-[17px]"><IconRocket className="h-4 w-4 lg:h-5 lg:w-5" />{t('landing.getStarted')}</Link>
            {!loggedIn && <Link to="/login" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-8 py-3.5 text-sm font-semibold hover:bg-surface-2 sm:w-auto lg:px-9 lg:text-[17px]"><IconLogIn className="h-4 w-4 lg:h-5 lg:w-5" />{t('common.logIn')}</Link>}
          </div>
          <div style={{ '--d': '580ms' }} className="hrise flex flex-wrap gap-x-14 gap-y-5">
            {['Languages', 'AutoGrading', 'Leaderboard'].map((k) => (
              <div key={k}>
                <p className="font-display mb-2 text-xl font-bold leading-[1.2] lg:mb-2.5 lg:text-[2rem]"><CountUp text={t(`landing.stat${k}Label`)} /></p>
                <p className="font-mono text-xs uppercase leading-none tracking-wide text-muted lg:text-[13px]">{t(`landing.stat${k}`)}</p>
              </div>
            ))}
          </div>
        </div>
        <div style={{ '--d': '300ms' }} className="hrise relative hidden lg:block lg:self-center">
          <div className="mock"><HeroEditor /></div>
        </div>
      </section>

      {/* Languages strip */}
      <section className="w-full border-y border-border bg-surface px-8 py-6 sm:px-12 lg:px-16">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span className="rv mr-2 font-mono text-xs uppercase tracking-widest text-muted">{t('site.landing.languages')}</span>
          {LANGUAGES.map((l, i) => (
            <span key={l} style={{ '--d': `${i * 45}ms` }} className="rv pop chip rounded-full border border-border bg-bg px-3 py-1 font-mono text-xs">{l}</span>
          ))}
        </div>
      </section>

      {/* Explore every page */}
      <section className="w-full px-8 pb-20 pt-4 sm:px-12 lg:px-16">
        <h2 className="rv mb-2 text-2xl font-bold sm:text-3xl">{t('site.landing.exploreTitle')}</h2>
        <p style={{ '--d': '80ms' }} className="rv mb-10 text-muted">{t('site.landing.exploreSubtitle')}</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {explore.map((c, i) => (
            <Link key={c.key} to={c.to} style={{ '--d': `${(i % 3) * 90 + Math.floor(i / 3) * 60}ms` }} className="rv spot group rounded-2xl border border-border bg-surface p-6 hover:border-accent/50">
              <span className="ico mb-4 grid size-11 place-items-center rounded-xl bg-accent/15 text-blue-600 dark:text-accent">{c.icon}</span>
              <h3 className="mb-1.5 font-semibold">{t(`site.landing.cards.${c.key}.title`)}</h3>
              <p className="text-sm leading-relaxed text-muted">{t(`site.landing.cards.${c.key}.desc`)}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-blue-600 dark:text-accent">{t('site.landing.open')} <Arrow /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="w-full border-t border-border bg-surface px-8 pb-20 pt-4 sm:px-12 lg:px-16">
        <h2 className="rv mb-2 text-2xl font-bold sm:text-3xl">{t('landing.featuresTitle')}</h2>
        <p style={{ '--d': '80ms' }} className="rv mb-10 text-muted">{t('landing.featuresSubtitle')}</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div key={f.key} style={{ '--d': `${(i % 4) * 80 + Math.floor(i / 4) * 70}ms` }} className="rv spot rounded-2xl border border-border bg-bg p-6 hover:border-accent/40">
              <div className="mb-4 flex items-start justify-between">
                <span className="emo grid size-11 place-items-center rounded-xl bg-accent/10 text-blue-600 dark:text-accent">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{FEATURE_ICONS[f.key]}</svg>
                </span>
                {f.status === 'soon' && (
                  <span className="soon rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase text-muted">{t('landing.comingSoon')}</span>
                )}
              </div>
              <h3 className="mb-1.5 font-semibold">{t(`landing.features.${f.key}.title`)}</h3>
              <p className="text-sm leading-relaxed text-muted">{t(`landing.features.${f.key}.description`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="w-full border-t border-border px-8 pb-20 pt-4 sm:px-12 lg:px-16">
        <h2 className="rv mb-2 text-2xl font-bold sm:text-3xl">{t('landing.howItWorksTitle')}</h2>
        <p style={{ '--d': '80ms' }} className="rv mb-10 text-muted">{t('landing.howItWorksSubtitle')}</p>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.key} style={{ '--d': `${i * 120}ms` }} className="rv">
              <div className="stepn mb-4 grid size-10 place-items-center rounded-full border border-accent/40 bg-accent/10 font-mono text-sm font-bold text-blue-600 dark:text-accent">{s.number}</div>
              <h3 className="mb-2 font-semibold">{t(`landing.steps.${s.key}.title`)}</h3>
              <p className="text-sm leading-relaxed text-muted">{t(`landing.steps.${s.key}.description`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="w-full px-8 pb-20 sm:px-12 lg:px-16">
        <div className="rv ctabox w-full rounded-3xl border border-accent/25 bg-gradient-to-b from-blue-400/10 to-transparent px-6 py-16 text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">{t('landing.ctaTitle')}</h2>
          <p className="mx-auto mb-8 max-w-2xl text-muted">{t('landing.ctaDescription')}</p>
          <Link to={startTo} className="shine inline-block rounded-full bg-accent px-8 py-3 text-sm font-bold text-black hover:opacity-90">{t('landing.getStarted')}</Link>
        </div>
      </section>
    </main>
    <SiteFooter />
    </div>
  )
}

export default LandingPage
