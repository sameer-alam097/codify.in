import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconClock, IconHome, IconHeadset } from './Icons.jsx'
import usePageSettings from '../hooks/usePageSettings.js'
import { PAGES, PAGE_BY_KEY, DEFAULT_MESSAGE } from '../utils/pageRegistry.js'

const styles = `
@keyframes co-spin { to { transform: rotate(360deg) } }
@keyframes co-shim { 0% { transform: translateX(-100%) } 100% { transform: translateX(250%) } }
.co-g1 { transform-box: fill-box; transform-origin: center; animation: co-spin 10s linear infinite }
.co-g2 { transform-box: fill-box; transform-origin: center; animation: co-spin 7s linear infinite reverse }
.co-shim { animation: co-shim 1.6s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) { .co-g1, .co-g2, .co-shim { animation: none } }
`

function Gears() {
  return (
    <svg viewBox="0 0 170 120" width="210" aria-hidden="true" className="mx-auto">
      <g className="co-g1">
        <circle cx="64" cy="66" r="31" fill="none" strokeWidth="10" strokeDasharray="9.7 9.7" className="stroke-yellow-400" opacity=".9" />
        <circle cx="64" cy="66" r="26" strokeWidth="4" className="fill-neutral-800 stroke-yellow-400" />
        <circle cx="64" cy="66" r="9" className="fill-yellow-400" />
      </g>
      <g className="co-g2">
        <circle cx="123" cy="40" r="19" fill="none" strokeWidth="8" strokeDasharray="6 6" className="stroke-sky-400" opacity=".9" />
        <circle cx="123" cy="40" r="15" strokeWidth="3" className="fill-neutral-800 stroke-sky-400" />
        <circle cx="123" cy="40" r="5" className="fill-sky-400" />
      </g>
    </svg>
  )
}

// preview = true when the admin is only looking at it (buttons do nothing)
export default function PageMaintenance({ pageKey, setting, preview = false }) {
  const { settings, refresh } = usePageSettings()
  const [checking, setChecking] = useState(false)
  const [checkedMessage, setCheckedMessage] = useState('')

  const page = PAGE_BY_KEY[pageKey]
  const name = page?.name || 'This page'
  const message = setting?.message || DEFAULT_MESSAGE
  const eta = setting?.eta
  const etaText = eta && eta !== 'Not sure yet' ? `Back in ${eta.charAt(0).toLowerCase()}${eta.slice(1)}` : 'We will be back soon'

  const others = PAGES.filter((p) => p.key !== pageKey && !p.locked && settings[p.key]?.enabled !== false).slice(0, 5)

  async function checkAgain() {
    if (preview) return
    setChecking(true)
    setCheckedMessage('')
    await refresh()
    setTimeout(() => {
      setChecking(false)
      setCheckedMessage('Still under maintenance. We will be back soon.')
    }, 700)
  }

  const primary = 'inline-flex items-center gap-2 rounded-full bg-blue-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-blue-300'
  const secondary = 'inline-flex items-center gap-2 rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-neutral-200 hover:border-blue-400/60 hover:text-white'

  return (
    <div className="grid min-h-[60vh] place-items-center px-4 py-10 text-center">
      <style>{styles}</style>
      <div>
        <Gears />
        <h2 className="mt-2 font-display text-3xl font-bold">
          <span className="gradient-text">{name} is getting an update</span>
        </h2>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-neutral-400">{message}</p>

        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-yellow-400/10 px-4 py-1.5 text-xs font-semibold text-yellow-400">
          <IconClock className="h-3.5 w-3.5" /> {etaText}
        </span>

        <div className="mx-auto my-6 h-1.5 w-60 overflow-hidden rounded-full bg-neutral-800">
          <i className="co-shim block h-full w-2/5 rounded-full bg-yellow-400" />
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {preview ? (
            <span className={primary}><IconHome className="h-4 w-4" /> Go to dashboard</span>
          ) : (
            <Link to="/user" className={primary}><IconHome className="h-4 w-4" /> Go to dashboard</Link>
          )}
          <button type="button" onClick={checkAgain} disabled={checking} className={secondary}>
            <svg viewBox="0 0 24 24" className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" />
            </svg>
            Check again
          </button>
          {preview ? (
            <span className={secondary}><IconHeadset className="h-4 w-4" /> Contact support</span>
          ) : (
            <Link to="/user/support" className={secondary}><IconHeadset className="h-4 w-4" /> Contact support</Link>
          )}
        </div>

        {checkedMessage && <p role="status" className="mt-4 text-xs text-neutral-500">{checkedMessage}</p>}

        {others.length > 0 && (
          <div className="mt-8 border-t border-neutral-800 pt-5 text-xs text-neutral-500">
            While you wait, try these pages
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {others.map((p) =>
                preview ? (
                  <span key={p.key} className="rounded-full border border-neutral-800 px-3 py-1 text-neutral-400">{p.name}</span>
                ) : (
                  <Link key={p.key} to={p.path} className="rounded-full border border-neutral-800 px-3 py-1 text-neutral-400 hover:border-blue-400/50 hover:text-white">{p.name}</Link>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
