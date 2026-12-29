import { forecast, unusual, missedDay, freeDay } from '../../domain/predict.js'
import { peso } from '../../domain/format.js'

export function Predictions({ of }) {
  if (localStorage.predictOff) return null
  const tx = of('tx').map((t) => t.data),
    f = forecast(tx),
    odd = unusual(tx),
    miss = missedDay(of('habit').map((h) => h.data))
  const next = freeDay([...of('task'), ...of('plan')].map((x) => x.data))
  return (
    <section>
      <h2>Smart hints</h2>
      <p>
        {f
          ? `At this pace you may spend ${peso(f)} this month.`
          : 'A forecast appears after the 5th, once you log spending.'}
      </p>
      {odd.map((t, i) => (
        <p key={i} className="err">
          Unusual: {peso(t.amount)} on {t.category}, {t.date}.
        </p>
      ))}
      {miss && <p>You miss habits most on {miss}s.</p>}
      <p>Lightest day this week to plan something: {next}.</p>
      <small>Estimates from your own entries.</small>
    </section>
  )
}
