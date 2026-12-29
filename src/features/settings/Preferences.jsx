import { useState } from 'react'
import { toCSV } from '../../domain/insights.js'

export function applyTextSize() {
  document.documentElement.style.zoom = localStorage.zoom || 1
}

export function Preferences({ of, hidden, setHidden }) {
  const [size, setSize] = useState(localStorage.zoom || '1')
  function exportCSV() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toCSV(of('tx'))], { type: 'text/csv' }))
    a.download = 'lifehub-funds.csv'
    a.click()
  }
  return (
    <section>
      <h2>Preferences</h2>
      <label>
        Text size
        <select
          value={size}
          onChange={(e) => {
            localStorage.zoom = e.target.value
            setSize(e.target.value)
            applyTextSize()
          }}
        >
          <option value="0.9">Small</option>
          <option value="1">Medium</option>
          <option value="1.15">Large</option>
        </select>
      </label>
      {['Funds', 'Planner', 'Habits', 'Wellness'].map((t) => (
        <label key={t} className="check">
          <input
            type="checkbox"
            checked={!hidden.includes(t)}
            onChange={() => {
              const n = hidden.includes(t) ? hidden.filter((x) => x !== t) : [...hidden, t]
              localStorage.hidden = JSON.stringify(n)
              setHidden(n)
            }}
          />
          Show {t}
        </label>
      ))}
      <button className="soft" onClick={exportCSV}>
        Export funds as CSV
      </button>
    </section>
  )
}
