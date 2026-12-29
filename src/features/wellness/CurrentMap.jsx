import { useState, useEffect } from 'react'
import { here } from './geolocation.js'
import { Frame } from './MapFrame.jsx'

export function CurrentMap() {
  const [at, setAt] = useState(),
    [msg, setMsg] = useState('Finding you…')
  const find = () =>
    here()
      .then((p) => {
        setAt(p)
        setMsg('')
      })
      .catch((e) => setMsg(e.message))
  useEffect(() => {
    find()
  }, [])
  return (
    <section className="wide">
      <div className="row">
        <h2>Where you are</h2>
        <button className="soft" onClick={find}>
          Refresh
        </button>
      </div>
      {!navigator.onLine ? (
        <small>The map needs an internet connection.</small>
      ) : at ? (
        <Frame
          title="Your current location"
          src={`https://www.google.com/maps?q=${at[0]},${at[1]}&z=16&output=embed`}
        />
      ) : (
        <small>{msg}</small>
      )}
    </section>
  )
}
