import { useState } from 'react'
import { IconSun, IconMoon } from './Icons.jsx'

function ThemeToggle() {
  const [isLight, setIsLight] = useState(document.body.classList.contains('light-mode'))

  function toggleTheme() {
    const nowLight = !isLight
    setIsLight(nowLight)

    if (nowLight) {
      document.body.classList.add('light-mode')
      localStorage.setItem('theme', 'light')
    } else {
      document.body.classList.remove('light-mode')
      localStorage.setItem('theme', 'dark')
    }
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
