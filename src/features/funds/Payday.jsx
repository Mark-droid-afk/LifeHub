import { today, peso } from '../../domain/format.js'

export function Payday({ of }) {
  const now = today(),
    first = +now.slice(8) <= 15,
    start = now.slice(0, 8) + (first ? '01' : '16'),
    end = now.slice(0, 8) + (first ? '15' : '31')
  return (
    <section>
      <h2>This pay period ({first ? '1–15' : '16–end'})</h2>
      {!of('budget').length && <div className="empty">No data yet.</div>}
      {of('budget').map((b) => {
        const spent = of('tx')
            .filter(
              (t) =>
                t.data.kind === 'expense' &&
                t.data.category === b.data.category &&
                t.data.date >= start &&
                t.data.date <= end,
            )
            .reduce((n, t) => n + t.data.amount, 0),
          limit = b.data.amount / 2
        return (
          <div key={b.id}>
            {b.data.category}: {peso(spent)} of {peso(limit)}
            <div className="bar">
              <i style={{ width: Math.min(100, (spent / limit) * 100) + '%' }} />
            </div>
          </div>
        )
      })}
    </section>
  )
}
