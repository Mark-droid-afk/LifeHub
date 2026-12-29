import { useState } from 'react'

export const TERMS = [
  [
    'Using LifeHub',
    'LifeHub is a personal tool for tracking funds, plans, habits and wellness. Keep your password, PIN and recovery key safe.',
  ],
  [
    'Your data',
    'What you enter stays yours. It is saved on your device and, if you sign in, synced to our database. You can export it or delete your account at any time.',
  ],
  [
    'Location and maps',
    'Location is read only when you use a map or tracker. Places you search are sent to map services (Google Maps and OpenStreetMap) to show results.',
  ],
  [
    'No professional advice',
    'LifeHub does not give financial or medical advice. Distances, steps and times are estimates.',
  ],
  ['Fair use', 'Do not use the app to break the law or to harm the service or other people.'],
  [
    'Changes',
    'The app is provided as is and may change. These terms may be updated, and you will be told of important changes.',
  ],
]

export function Agree({ value, set }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="row agree">
        <label className="check">
          <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />
          <span>
            I agree <b className="req">*</b>
          </span>
        </label>
        <button type="button" className="link" onClick={() => setOpen(true)}>
          Terms of Service
        </button>
      </div>
      {open && (
        <div className="cheer" role="dialog" aria-modal="true" aria-label="Terms of Service">
          <section className="terms">
            <h2>Terms of Service</h2>
            {TERMS.map(([h, t]) => (
              <div key={h}>
                <strong>{h}</strong>
                <p>{t}</p>
              </div>
            ))}
            <button
              type="button"
              className="add"
              onClick={() => {
                set(true)
                setOpen(false)
              }}
            >
              I agree
            </button>
            <button type="button" className="soft" onClick={() => setOpen(false)}>
              Close
            </button>
          </section>
        </div>
      )}
    </>
  )
}
