import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Phone: the sidebar is hidden and a small floating button opens it.
// It closes by itself after you pick an option, tap outside, or press Esc.
// Tablet and desktop: the normal sidebar, nothing changes.
function SidebarShell({ className = '', children }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Hide again after every page change (also when only the ?filter changes)
  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="md:hidden fixed bottom-6 left-4 z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900/95 text-white shadow-lg active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {open && (
        <div className="md:hidden fixed inset-0 z-[60] bg-black/60" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      <aside
        onClick={(e) => { if (e.target.closest('a')) setOpen(false) }}
        className={`${className} max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[70] max-md:w-64 max-md:max-w-[85vw] max-md:shadow-2xl max-md:transition-transform max-md:duration-200 ${
          open ? 'max-md:visible max-md:translate-x-0' : 'max-md:invisible max-md:-translate-x-full'
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="md:hidden mb-2 ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-300 hover:bg-neutral-800 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        {children}
      </aside>
    </>
  )
}

export default SidebarShell
