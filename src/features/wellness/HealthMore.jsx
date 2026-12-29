import { useState } from 'react'
import { L } from '../../shared/ui/RecordList.jsx'

export function HealthMore({ user, of }) {
  const [body, setBody] = useState(!!localStorage.body)
  return (
    <>
      <L
        user={user}
        of={of}
        type="mood"
        line={(i) => (
          <>
            {i.data.mood}, {i.data.date}
          </>
        )}
      />
      <L
        user={user}
        of={of}
        type="workout"
        line={(i) => (
          <>
            {i.data.name}: {i.data.sets} × {i.data.reps}, {i.data.weight} kg, {i.data.date}
          </>
        )}
      />
      <section>
        <label className="check">
          <input
            type="checkbox"
            checked={body}
            onChange={(e) => {
              if (e.target.checked) localStorage.body = '1'
              else delete localStorage.body
              setBody(e.target.checked)
            }}
          />
          Track body measurements
        </label>
      </section>
      {body && (
        <L
          user={user}
          of={of}
          type="body"
          line={(i) => (
            <>
              {i.data.weight} kg, waist {i.data.waist} cm, {i.data.date}
            </>
          )}
        />
      )}
    </>
  )
}
