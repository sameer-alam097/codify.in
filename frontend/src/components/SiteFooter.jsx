import LogoMark from './LogoMark';
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function SiteFooter() {
  const { t } = useTranslation()
  const cols = [
    { title: t('site.footer.platform'), links: [
      [t('site.nav.practice'), '/user/problems'], [t('nav.contests'), '/user/contests'],
      [t('site.nav.leaderboard'), '/user/leaderboard'], [t('site.nav.rooms'), '/user/rooms'],
      [t('site.nav.certificates'), '/user/certificates'],
    ] },
    { title: t('site.footer.company'), links: [[t('site.nav.support'), '/user/support']] },
  ]
  return (
    <footer className="w-full border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-7xl px-4 pb-[25px] pt-14 sm:px-6 lg:px-8">
        <div className="max-w-xs">
          <Link to="/" className="mb-4 flex items-center gap-2.5">
            <LogoMark />
            <span className="text-xl font-bold leading-none text-foreground" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
              Codify<span className="text-[#60a5fa] dark:text-accent">.in</span>
            </span>
          </Link>
          <p className="text-sm leading-6 text-muted">{t('site.footer.tagline')}</p>
        </div>

        <div className="mt-10 h-px bg-border" />

        <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-4 text-sm font-bold text-foreground" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>{c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map(([label, to]) => (
                  <li key={to}><Link to={to} className="text-sm text-muted hover:text-foreground">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 h-px bg-border" />

        <div className="mt-6 flex flex-col items-center gap-4 text-xs text-muted sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Codify.in. {t('site.footer.rights')}</span>
        </div>
      </div>
    </footer>
  )
}
