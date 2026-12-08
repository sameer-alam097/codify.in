import { useEffect, useState } from 'react'

// Tracks whether "light-mode" class is on <body>, and stays in sync
// even when ThemeToggle changes it elsewhere on the page.
export function useTheme() {
  const [isLight, setIsLight] = useState(document.body.classList.contains('light-mode'))

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLight(document.body.classList.contains('light-mode'))
    })

    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })

    return () => observer.disconnect()
  }, [])

  return isLight
}
