import { useState, useEffect } from 'react'

export function Focus() {
  const [left, setLeft] = useState(1500),
    [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    const end = Date.now() + left * 1000
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000))
      setLeft(s)
      if (!s) setOn(false)
    }, 500)
    return () => clearInterval(t)
  }, [on])
  return (
    <section>
      <h2>Focus timer</h2>
      <strong className="big">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </strong>
      <button onClick={() => setOn(!on)}>{on ? 'Pause' : 'Start'}</button>
      <button
        className="soft"
        onClick={() => {
          setOn(false)
          setLeft(1500)
        }}
      >
        Reset
      </button>
    </section>
  )
}
