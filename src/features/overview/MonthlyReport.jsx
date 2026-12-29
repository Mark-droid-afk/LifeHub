import { today, peso } from '../../domain/format.js'
import { moodBySleep } from '../../domain/insights.js'

export function MonthlyReport({ of }) {
  const month = today().slice(0, 7),
    tx = of('tx').filter((t) => t.data.date.startsWith(month))
  const sum = (k) => tx.filter((t) => t.data.kind === k).reduce((n, t) => n + t.data.amount, 0)
  const limit = of('budget').reduce((n, b) => n + b.data.amount, 0),
    mood = moodBySleep(of('diary'), of('sleep'))
  return (
    <section>
      <h2>Monthly report</h2>
      <div>Saved: {peso(sum('income') - sum('expense'))}</div>
      <div>
        {limit ? `Budget: ${peso(sum('expense'))} of ${peso(limit)} used` : 'No budget set.'}
      </div>
      <div>Workouts: {of('exercise').filter((e) => e.data.date.startsWith(month)).length}</div>
      <div>Tasks finished: {of('task').filter((t) => t.data.done?.startsWith(month)).length}</div>
      {mood.long && mood.short && (
        <small>
          Average mood was {mood.long} of 5 after 7 or more hours of sleep, and {mood.short} after
          less. This is a pattern, not a cause.
        </small>
      )}
    </section>
  )
}
