import { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import usePageSettings from '../hooks/usePageSettings.js'
import PageMaintenance from './PageMaintenance.jsx'
import { pageKeyForPath } from '../utils/pageRegistry.js'

// Wrap an <Outlet /> with this. If the admin turned the current page off,
// users see the maintenance screen instead of the page.
export default function PageGuard({ children }) {
  const { pathname } = useLocation()
  const { settings, loaded } = usePageSettings()
  const decided = useRef({})

  const key = pageKeyForPath(pathname)
  if (!key) return children

  // Exam screens decide once when opened, so a live exam is never cut off halfway
  const isExam = /\/exam\/?$/.test(pathname)
  if (isExam && loaded && decided.current[pathname] === undefined) {
    decided.current[pathname] = settings[key]?.enabled === false
  }

  if (!loaded) {
    return <div className="py-24 text-center text-sm text-neutral-500">Loading…</div>
  }

  const blocked = isExam ? decided.current[pathname] === true : settings[key]?.enabled === false
  if (blocked) return <PageMaintenance pageKey={key} setting={settings[key]} />

  return children
}
