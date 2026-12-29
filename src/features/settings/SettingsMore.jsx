import { useState } from 'react'
import { fieldError } from '../../domain/validation.js'
import { db, save } from '../../infrastructure/database.js'

export function SettingsMore({ user, all }) {
  const [city, setCity] = useState(localStorage.city || ''),
    [cur, setCur] = useState(localStorage.currency || '₱')
  const gone = all
    .filter((r) => r.deleted)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 20)
  const bad = fieldError('name', 'City', 'text', city)
  return (
    <>
      <section>
        <h2>Profile details</h2>
        <label>
          City
          <input
            maxLength={60}
            value={city}
            onChange={(e) => {
              setCity(e.target.value)
              if (!fieldError('name', 'City', 'text', e.target.value))
                localStorage.city = e.target.value
            }}
          />
          {bad && <span className="err">{bad}</span>}
        </label>
        <label>
          Currency symbol
          <select
            value={cur}
            onChange={(e) => {
              localStorage.currency = e.target.value
              setCur(e.target.value)
              location.reload()
            }}
          >
            {['₱', '$', '€', '£', '¥'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <small>Changes the symbol only. Amounts are not converted.</small>
      </section>
      <section>
        <h2>Recycle bin</h2>
        {!gone.length && <div className="empty">No data yet.</div>}
        {gone.map((r) => (
          <div key={r.id} className="row">
            <span>
              {r.type}: {r.data.name || r.data.note || r.data.category || r.data.date}
            </span>
            <button
              className="soft"
              onClick={async () => {
                const x = await db.records.get(r.id)
                save(user, x.type, x.data, x.id)
              }}
            >
              Restore
            </button>
          </div>
        ))}
      </section>
      <section>
        <h2>What’s new</h2>
        <p>Performance cards, achievements, recycle bin, habit ideas and more.</p>
        <a href="mailto:?subject=LifeHub%20feedback">Send feedback by email</a>
      </section>
    </>
  )
}
