import { iso } from '../../domain/dates.js'
import { TrailChart } from '../../shared/charts/TrailChart.jsx'
import { peso } from '../../domain/format.js'

export const back = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return iso(d)
}

export function Insights({ of }) {
  const tx = of('tx'),
    months = [5, 4, 3, 2, 1, 0].map((n) => {
      const d = new Date()
      d.setDate(1)
      d.setMonth(d.getMonth() - n)
      return iso(d).slice(0, 7)
    })
  const sum = (m, k) =>
    tx
      .filter((t) => t.data.kind === k && t.data.date.startsWith(m))
      .reduce((a, t) => a + t.data.amount, 0)
  const now = months[5],
    cats = {}
  tx.filter((t) => t.data.kind === 'expense' && t.data.date.startsWith(now)).forEach(
    (t) => (cats[t.data.category] = (cats[t.data.category] || 0) + t.data.amount),
  )
  const week = of('exercise').filter((e) => e.data.date > back(7)),
    checks = of('habit')
      .flatMap((h) => h.data.days || [])
      .filter((d) => d > back(7)).length
  const habits = of('habit').length,
    moods = of('diary')
      .filter((d) => d.data.date > back(7))
      .map((d) => d.data.mood)
  return (
    <>
      <TrailChart
        title="Spending, last 6 months"
        points={months.map((m) => ({
          l: m.slice(5),
          v: sum(m, 'expense'),
          text: peso(sum(m, 'expense')),
        }))}
      />
      <section>
        <h2>This month</h2>
        <div>Income {peso(sum(now, 'income'))}</div>
        <div>Expenses {peso(sum(now, 'expense'))}</div>
        <div>Net {peso(sum(now, 'income') - sum(now, 'expense'))}</div>
        {Object.entries(cats).map(([c, v]) => (
          <div key={c}>
            {c} {peso(v)}
            <div className="bar">
              <i style={{ width: (v / sum(now, 'expense')) * 100 + '%' }} />
            </div>
          </div>
        ))}
      </section>
      <section className="hero">
        <h2>Your week</h2>
        <div>{week.reduce((a, e) => a + e.data.km, 0).toFixed(1)} km</div>
        <div>{habits ? Math.round((checks / (habits * 7)) * 100) : 0}% habit consistency</div>
        <strong>
          Focus:{' '}
          {!habits
            ? 'add one small habit'
            : checks < habits * 4
              ? 'one habit, three days'
              : 'keep your pace'}
        </strong>
      </section>
    </>
  )
}
