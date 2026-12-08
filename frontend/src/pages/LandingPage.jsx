import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ThemeToggle from '../components/ThemeToggle.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'

const features = [
  { icon: '🔐', key: 'auth', status: 'live' },
  { icon: '📁', key: 'problemBank', status: 'live' },
  { icon: '🖥️', key: 'editor', status: 'live' },
  { icon: '⚙️', key: 'execution', status: 'live' },
  { icon: '✅', key: 'evaluation', status: 'live' },
  { icon: '🏆', key: 'leaderboard', status: 'live' },
  { icon: '📖', key: 'editorials', status: 'soon' },
  { icon: '🔒', key: 'apiSecurity', status: 'soon' },
]

const steps = [
  { number: '01', key: 'pick' },
  { number: '02', key: 'write' },
  { number: '03', key: 'run' },
  { number: '04', key: 'track' },
]

function CodeMockup() {
  return (
    <div className="code-mockup rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-lime-400/5 overflow-hidden">

      {/* Editor tab bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-neutral-800 bg-neutral-900">
        <span className="w-3 h-3 rounded-full bg-red-500/70" />
        <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <span className="w-3 h-3 rounded-full bg-lime-400/70" />
        <span className="ml-3 text-xs font-mono text-neutral-500">AddTwoNumbers.java</span>
      </div>

      {/* Code */}
      <div className="px-5 py-4 font-mono text-[13px] leading-relaxed overflow-x-auto">
        <div><span className="text-blue-400">public class</span> <span className="text-neutral-100">AddTwoNumbers</span> <span className="text-neutral-500">{'{'}</span></div>
        <div className="pl-4"><span className="text-blue-400">public static void</span> <span className="text-amber-300">main</span><span className="text-neutral-400">(String[] args) {'{'}</span></div>
        <div className="pl-8"><span className="text-blue-400">Scanner</span> <span className="text-neutral-100">sc</span> <span className="text-neutral-500">=</span> <span className="text-blue-400">new</span> <span className="text-blue-400">Scanner</span><span className="text-neutral-400">(System.in);</span></div>
        <div className="pl-8"><span className="text-blue-400">int</span> <span className="text-neutral-100">a</span> <span className="text-neutral-500">=</span> <span className="text-neutral-100">sc</span><span className="text-neutral-400">.nextInt();</span></div>
        <div className="pl-8"><span className="text-blue-400">int</span> <span className="text-neutral-100">b</span> <span className="text-neutral-500">=</span> <span className="text-neutral-100">sc</span><span className="text-neutral-400">.nextInt();</span></div>
        <div className="pl-8"><span className="text-neutral-100">System.out</span><span className="text-neutral-400">.println(a + b);</span></div>
        <div className="pl-4"><span className="text-neutral-500">{'}'}</span></div>
        <div><span className="text-neutral-500">{'}'}</span></div>
      </div>

      {/* Terminal / test results */}
      <div className="border-t border-neutral-800 bg-black px-5 py-4 font-mono text-[12px]">
        <p className="text-neutral-500 mb-2">// Test Cases</p>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-neutral-300">Case 1 <span className="text-lime-400">✓ Accepted</span></span>
            <span className="text-neutral-600">12 ms</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-300">Case 2 <span className="text-lime-400">✓ Accepted</span></span>
            <span className="text-neutral-600">9 ms</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-300">Case 3 <span className="text-lime-400">✓ Accepted</span></span>
            <span className="text-neutral-600">11 ms</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function LandingPage() {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen bg-black text-white">

      {/* ============ Header ============ */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 border-b border-neutral-800 bg-black/70 backdrop-blur-md">
        <span className="font-display font-bold text-lg flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-lime-300 to-lime-600 text-black flex items-center justify-center text-sm font-mono">
            {'</>'}
          </span>
          <span>Codify<span className="gradient-text">.in</span></span>
        </span>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <LanguageSwitcher />
          <Link
            to="/login"
            className="px-4 py-1.5 rounded-lg text-sm text-neutral-300 hover:text-white"
          >
            {t('common.logIn')}
          </Link>
          <Link
            to="/signup"
            className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-lime-400 text-black hover:bg-lime-300 transition"
          >
            {t('common.signUp')}
          </Link>
        </div>
      </header>

      {/* ============ Hero ============ */}
      <section className="relative w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8 grid lg:grid-cols-2 gap-8 items-center overflow-hidden">

        <div className="relative">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-lime-400 mb-3 border border-lime-400/30 bg-lime-400/5 rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
            {t('landing.heroTag')}
          </span>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] mb-4">
            {t('landing.heroTitleLine1')}<br />
            <span className="gradient-text">{t('landing.heroTitleLine2')}</span>
          </h1>

          <p className="text-neutral-400 text-base sm:text-lg mb-6 max-w-xl leading-relaxed">
            {t('landing.heroDescription')}
          </p>

          <div className="flex flex-wrap gap-3 mb-6">
            <Link
              to="/signup"
              className="px-6 py-3 rounded-lg text-sm font-semibold bg-lime-400 text-black hover:bg-lime-300 transition"
            >
              {t('landing.getStarted')}
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-lg text-sm font-semibold border border-neutral-700 text-neutral-200 hover:border-neutral-500 transition"
            >
              {t('common.logIn')}
            </Link>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <p className="font-display text-xl font-bold text-white">{t('landing.statLanguagesLabel')}</p>
              <p className="text-[11px] text-neutral-500 font-mono uppercase tracking-wide">{t('landing.statLanguages')}</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-white">{t('landing.statAutoGradingLabel')}</p>
              <p className="text-[11px] text-neutral-500 font-mono uppercase tracking-wide">{t('landing.statAutoGrading')}</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-white">{t('landing.statLeaderboardLabel')}</p>
              <p className="text-[11px] text-neutral-500 font-mono uppercase tracking-wide">{t('landing.statLeaderboard')}</p>
            </div>
          </div>
        </div>

        <div className="hidden lg:block relative">
          <CodeMockup />
        </div>

      </section>

      {/* ============ Features ============ */}
      <section className="px-4 sm:px-6 lg:px-8 py-10 border-t border-neutral-800">
        <div className="w-full">
          <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">{t('landing.featuresTitle')}</h2>
          <p className="text-neutral-500 mb-12">{t('landing.featuresSubtitle')}</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => (
              <div
                key={feature.key}
                className="group bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-lime-400/40 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="w-11 h-11 rounded-xl bg-lime-400/10 border border-lime-400/20 flex items-center justify-center text-xl group-hover:bg-lime-400/20 transition">
                    {feature.icon}
                  </span>
                  {feature.status === 'soon' && (
                    <span className="text-[10px] font-mono uppercase tracking-wide text-neutral-500 border border-neutral-700 rounded-full px-2 py-0.5">
                      {t('landing.comingSoon')}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-white mb-1.5">{t(`landing.features.${feature.key}.title`)}</h3>
                <p className="text-neutral-400 text-sm leading-relaxed">{t(`landing.features.${feature.key}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ How it works ============ */}
      <section className="px-4 sm:px-6 lg:px-8 py-10 border-t border-neutral-800 bg-neutral-950">
        <div className="w-full">
          <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">{t('landing.howItWorksTitle')}</h2>
          <p className="text-neutral-500 mb-12">{t('landing.howItWorksSubtitle')}</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-5 left-[calc(50%+28px)] w-[calc(100%-28px)] h-px bg-gradient-to-r from-neutral-800 to-transparent" />
                )}
                <div className="w-10 h-10 rounded-full bg-lime-400/10 border border-lime-400/30 text-lime-400 font-mono text-sm font-bold flex items-center justify-center mb-4 relative z-10">
                  {step.number}
                </div>
                <h3 className="font-display font-semibold text-white mb-2">{t(`landing.steps.${step.key}.title`)}</h3>
                <p className="text-neutral-400 text-sm leading-relaxed">{t(`landing.steps.${step.key}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Final CTA ============ */}
      <section className="px-4 sm:px-6 lg:px-8 py-10 border-t border-neutral-800">
        <div className="max-w-4xl mx-auto text-center relative overflow-hidden rounded-3xl border border-lime-400/20 bg-gradient-to-b from-lime-400/[0.07] to-transparent px-6 py-16">
          <h2 className="relative font-display text-3xl sm:text-4xl font-bold mb-4">
            {t('landing.ctaTitle')}
          </h2>
          <p className="relative text-neutral-400 mb-8">
            {t('landing.ctaDescription')}
          </p>
          <Link
            to="/signup"
            className="relative inline-block px-8 py-3 rounded-lg text-sm font-semibold bg-lime-400 text-black hover:bg-lime-300 transition"
          >
            {t('landing.getStarted')}
          </Link>
        </div>
      </section>

      {/* ============ Footer ============ */}
      <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-neutral-800">
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-display font-semibold text-sm flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-lime-400 text-black flex items-center justify-center text-[10px] font-mono">
              {'</>'}
            </span>
            Codify.in
          </span>
          <p className="text-neutral-600 text-xs text-center">
            {t('landing.footerTagline')}
          </p>
        </div>
      </footer>

    </div>
  )
}

export default LandingPage
