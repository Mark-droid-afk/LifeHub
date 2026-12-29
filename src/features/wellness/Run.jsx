import { useState, useRef, useEffect } from 'react'
import { save } from '../../infrastructure/database.js'
import { today } from '../../domain/format.js'

export const dist = (a, b) => {
  const r = (x) => (x * Math.PI) / 180,
    h =
      Math.sin(r(b.latitude - a.latitude) / 2) ** 2 +
      Math.cos(r(a.latitude)) *
        Math.cos(r(b.latitude)) *
        Math.sin(r(b.longitude - a.longitude) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export function Run({ user }) {
  const [on, setOn] = useState(false),
    [km, setKm] = useState(0),
    [sec, setSec] = useState(0),
    [msg, setMsg] = useState('')
  const last = useRef(),
    path = useRef([])
  useEffect(() => {
    if (!on) return
    let lock
    navigator.wakeLock
      ?.request('screen')
      .then((l) => (lock = l))
      .catch(() => {})
    const timer = setInterval(() => setSec((s) => s + 1), 1000)
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (coords.accuracy > 30) return
        if (!last.current) last.current = coords
        else {
          const d = dist(last.current, coords)
          if (d > 0.005) {
            setKm((k) => k + d)
            last.current = coords
            path.current.push([coords.longitude, coords.latitude])
          }
        }
      },
      (e) => setMsg(e.message),
      { enableHighAccuracy: true },
    )
    return () => {
      clearInterval(timer)
      navigator.geolocation.clearWatch(watch)
      lock?.release()
      last.current = null
    }
  }, [on])
  async function finish() {
    setOn(false)
    if (sec)
      await save(user, 'exercise', {
        name: 'Run',
        km: +km.toFixed(2),
        minutes: Math.round(sec / 60),
        date: today(),
        route: path.current,
      })
    path.current = []
    setKm(0)
    setSec(0)
  }
  return (
    <section>
      <h2>Run tracker</h2>
      <strong className="big">{km.toFixed(2)} km</strong>
      <div>
        Time: {Math.floor(sec / 3600)}h {Math.floor((sec % 3600) / 60)}m {sec % 60}s. Keep the
        screen on while running.
      </div>
      {msg && <div className="err">{msg}</div>}
      <button className="add" onClick={() => setOn(!on)}>
        {on ? 'Pause' : sec ? 'Resume' : 'Start'}
      </button>
      {!!sec && <button onClick={finish}>Finish and save</button>}
    </section>
  )
}
