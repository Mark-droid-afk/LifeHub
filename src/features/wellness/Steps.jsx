import { useState, useRef, useEffect } from 'react'
import { stepDetector } from '../../domain/predict.js'
import { save } from '../../infrastructure/database.js'
import { today } from '../../domain/format.js'

export function Steps({ user }) {
  const [on, setOn] = useState(false),
    [n, setN] = useState(0),
    [msg, setMsg] = useState(''),
    detect = useRef()
  useEffect(() => {
    if (!on) return
    let seen = false
    detect.current = stepDetector()
    const move = (e) => {
      const a = e.accelerationIncludingGravity
      if (a?.x == null) return
      seen = true
      if (detect.current(a.x, a.y, a.z, e.timeStamp)) setN((c) => c + 1)
    }
    addEventListener('devicemotion', move)
    const check = setTimeout(
      () => !seen && setMsg('No motion sensor found. Try this on your phone.'),
      2000,
    )
    return () => {
      removeEventListener('devicemotion', move)
      clearTimeout(check)
    }
  }, [on])
  async function start() {
    setMsg('')
    if (
      typeof DeviceMotionEvent?.requestPermission === 'function' &&
      (await DeviceMotionEvent.requestPermission()) !== 'granted'
    )
      return setMsg('Motion access was not allowed.')
    setOn(true)
  }
  async function finish() {
    setOn(false)
    if (n)
      await save(user, 'exercise', {
        name: 'Walk',
        other: '',
        km: +(n * 0.00075).toFixed(2),
        minutes: 0,
        date: today(),
      })
    setN(0)
  }
  return (
    <section>
      <h2>Step counter</h2>
      <strong className="big">{n} steps</strong>
      <small>About {(n * 0.00075).toFixed(2)} km. Keep the app open. This is an estimate.</small>
      {msg && <small className="err">{msg}</small>}
      <button className="add" onClick={() => (on ? setOn(false) : start())}>
        {on ? 'Pause' : 'Start counting'}
      </button>
      {n > 0 && <button onClick={finish}>Save as walk</button>}
    </section>
  )
}
