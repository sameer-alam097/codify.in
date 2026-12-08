import { useEffect } from 'react'
import '../styles/appScale.css'

// Call once inside a layout: makes every rem-based size (text, padding, icons)
// on that layout's pages a bit larger, and puts it back when you leave.
export default function useAppScale() {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('app-scale')
    return () => root.classList.remove('app-scale')
  }, [])
}
