import { useState } from 'react'
import { ChartCard } from '../../shared/charts/ChartCard.jsx'

export function ExerciseChart({ of }) {
  const [days, setDays] = useState(7),
    [type, setType] = useState('All'),
    [unit, setUnit] = useState('km')
  const list = [
    ...of('exercise').map((e) => ({
      ...e.data,
      type: e.data.name === 'Other' ? e.data.other || 'Other' : e.data.name,
    })),
    ...of('trip').map((t) => ({ ...t.data, type: 'Trip' })),
  ]
  const dates = Array.from({ length: days }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (days - 1 - i))
    return d.toLocaleDateString('en-CA')
  })
  const values = dates.map(
    (d) =>
      +list
        .filter((e) => e.date === d && (type === 'All' || e.type === type))
        .reduce((n, e) => n + (e[unit] || 0), 0)
        .toFixed(2),
  )
  const max = Math.max(1, ...values)
  const total = +values.reduce((a, b) => a + b, 0).toFixed(2),
    label = unit === 'km' ? 'km' : 'minutes'
  return (
    <>
      <ChartCard
        wide
        title="Activity"
        action={
          <button className="add" onClick={() => dispatchEvent(new Event('add:exercise'))}>
            + Add
          </button>
        }
        bars={values.map((v, i) => ({ x: dates[i].slice(8), value: v, color: '#2F6FD6' }))}
        legend={[
          {
            color: '#2F6FD6',
            label: (type === 'All' ? 'All activities' : type) + ', total',
            value: total + ' ' + label,
          },
        ]}
      >
        <div className="filters">
          <label>
            Days
            <select value={days} onChange={(e) => setDays(+e.target.value)}>
              <option>7</option>
              <option>14</option>
              <option>30</option>
            </select>
          </label>
          <label>
            Activity
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {['All', ...new Set(list.map((e) => e.type))].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Show
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="km">Distance</option>
              <option value="minutes">Minutes</option>
            </select>
          </label>
        </div>
      </ChartCard>
    </>
  )
}
