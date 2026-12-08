import { useState } from 'react'
import { IconSun, IconMoon } from './Icons.jsx'

function ThemeToggle() {
  const [isLight, setIsLight] = useState(document.body.classList.contains('light-mode'))

  function toggleTheme() {
    const nowLight = !isLight
    setIsLight(nowLight)

    // Turn off every CSS transition for this one switch so the whole page
    // changes theme at the same instant (no element lags behind the others).
    const root = document.documentElement
    root.classList.add('theme-switching')

    if (nowLight) {
      document.body.classList.add('light-mode')
      localStorage.setItem('theme', 'light')
    } else {
      document.body.classList.remove('light-mode')
      localStorage.setItem('theme', 'dark')
    }

    // Force a reflow so the new colours paint with transitions disabled,
    // then re-enable transitions on the next frames.
    void root.offsetHeight
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
  }

  return (
    <button
      onClick={toggleTheme}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700
                 flex items-center justify-center hover:bg-neutral-700 transition text-neutral-300"
    >
      {isLight ? <IconMoon /> : <IconSun />}
    </button>
  )
}

export default ThemeToggle
