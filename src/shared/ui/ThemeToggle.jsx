import { useState, useEffect } from 'react'

export const SUN =
  'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19'

export const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.500 4A8.500 8.500 0 1 0 20 14.500z'

export function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  useEffect(() => {
    const f = () => setTheme(document.documentElement.dataset.theme)
    addEventListener('theme', f)
    return () => removeEventListener('theme', f)
  }, [])
  function toggle() {
    const apply = () => {
      document.documentElement.dataset.theme = localStorage.theme =
        theme === 'dark' ? 'light' : 'dark'
      dispatchEvent(new Event('theme'))
    }
    document.startViewTransition ? document.startViewTransition(apply) : apply()
  }
  return (
    <button
      type="button"
      className="soft icon"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Use light mode' : 'Use dark mode'}
    >
      <svg key={theme} className="spin" viewBox="0 0 24 24" aria-hidden="true">
        <path d={theme === 'dark' ? SUN : MOON} />
      </svg>
    </button>
  )
}
