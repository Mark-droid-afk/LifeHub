import { today } from '../../domain/format.js'
import { useState } from 'react'
import { save } from '../../infrastructure/database.js'
import { Focus } from './Focus.jsx'

export function PlanMore({ user, of }) {
  const items = [...of('task'), ...of('note'), ...of('plan')].filter((i) => i.data.date >= today())
  const [id, setId] = useState(''),
    [date, setDate] = useState(today()),
    [timer, setTimer] = useState(false)
  const pick = items.find((i) => i.id === id)
  function ics() {
    const clean = (s) => s.replace(/[\\;,]/g, ' ').replace(/\r?\n/g, ' ')
    const text = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:LifeHub',
      ...items.flatMap((i) => [
        'BEGIN:VEVENT',
        'UID:' + i.id,
        'DTSTAMP:' + today().replaceAll('-', '') + 'T000000Z',
        'DTSTART;VALUE=DATE:' + i.data.date.replaceAll('-', ''),
        'SUMMARY:' + clean(i.data.name),
        'END:VEVENT',
      ]),
      'END:VCALENDAR',
    ].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }))
    a.download = 'lifehub.ics'
    a.click()
  }
  return (
    <>
      <section>
        <h2>Move a plan</h2>
        <label>
          Plan
          <select value={id} onChange={(e) => setId(e.target.value)}>
            <option value="">Choose</option>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.data.name} ({i.data.date})
              </option>
            ))}
          </select>
        </label>
        <label>
          New date
          <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button
          disabled={!pick || date < today()}
          onClick={() => {
            save(user, pick.type, { ...pick.data, date }, pick.id)
            setId('')
          }}
        >
          Move to date
        </button>
        <button className="soft" disabled={!items.length} onClick={ics}>
          Export to calendar file
        </button>
        <button className="soft" onClick={() => setTimer(!timer)}>
          {timer ? 'Hide' : 'Show'} focus timer
        </button>
      </section>
      {timer && <Focus />}
    </>
  )
}
