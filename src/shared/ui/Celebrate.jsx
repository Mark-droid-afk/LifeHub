import { useState, useEffect } from 'react'
import { Snail } from './Snail.jsx'

export function Celebrate() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let t
    const f = () => {
      setOn(true)
      clearTimeout(t)
      t = setTimeout(() => setOn(false), 1600)
    }
    addEventListener('cheer', f)
    return () => {
      removeEventListener('cheer', f)
      clearTimeout(t)
    }
  }, [])
  return on ? (
    <div className="cheer" role="status">
      <Snail w={140} />
      <strong>Nice work!</strong>
    </div>
  ) : null
}
