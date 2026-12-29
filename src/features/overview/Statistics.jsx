import { useState } from 'react'
import { ChartCard } from '../../shared/charts/ChartCard.jsx'
import { streak } from '../../domain/insights.js'

export const ago = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('en-CA')
}

export function Statistics({ of, go }) {
  const [what, setWhat] = useState('Spending'),
    [pick, setPick] = useState('')
  const value = {
    Spending: (d) =>
      of('tx')
        .filter((t) => t.data.kind === 'expense' && t.data.date === d)
        .reduce((n, t) => n + t.data.amount / 100, 0),
    Distance: (d) =>
      [...of('exercise'), ...of('trip')]
        .filter((e) => e.data.date === d)
        .reduce((n, e) => n + e.data.km, 0),
    'Tasks done': (d) => of('task').filter((t) => t.data.done === d).length,
    'Habit check-ins': (d) => of('habit').filter((h) => h.data.days?.includes(d)).length,
  }[what]
  const days = [6, 5, 4, 3, 2, 1, 0].map(ago),
    values = days.map((d) => +value(d).toFixed(2))
  const items = [...of('goal'), ...of('habit'), ...of('trip')],
    item = items.find((i) => i.id === pick)
  const d = item?.data
  return (
    <>
      <section className="wide">
        <button className="soft" onClick={() => go('Overview')}>
          ← Back
        </button>
        <label>
          Show
          <select value={what} onChange={(e) => setWhat(e.target.value)}>
            {['Spending', 'Distance', 'Tasks done', 'Habit check-ins'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Details of
          <select value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Choose a goal, habit or trip</option>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.type}: {i.data.name}
              </option>
            ))}
          </select>
        </label>
      </section>
      <ChartCard
        wide
        title={`This week: ${what}`}
        bars={days.map((day, i) => ({ x: day.slice(8), value: values[i], color: '#2F6FD6' }))}
        legend={[
          {
            color: '#2F6FD6',
            label: what + ', total',
            value: +values.reduce((a, b) => a + b, 0).toFixed(2),
          },
        ]}
      />
      {item && (
        <div className="cheer" role="dialog" aria-modal="true" aria-label={d.name}>
          <section className="terms">
            <button className="soft" onClick={() => setPick('')}>
              ← Back
            </button>
            <h2>{d.name}</h2>
            {item.type === 'goal' && (
              <p>
                {d.done} of {d.target}, due {d.date}
              </p>
            )}
            {item.type === 'habit' && (
              <>
                <p>
                  Streak {streak(d.days, d.rest)} days, {(d.days || []).length} check-ins in total
                </p>
                <p>
                  {[...(d.days || [])].sort().reverse().slice(0, 14).join(', ') || 'No data yet.'}
                </p>
              </>
            )}
            {item.type === 'trip' && (
              <p>
                {d.km} km, {d.minutes} min, {d.date}
              </p>
            )}
            <button
              onClick={() => {
                setPick('')
                go(item.type === 'goal' ? 'Funds' : item.type === 'habit' ? 'Habits' : 'Wellness')
              }}
            >
              Edit or remove
            </button>
          </section>
        </div>
      )}
    </>
  )
}
