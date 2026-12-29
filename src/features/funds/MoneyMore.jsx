import { peso } from '../../domain/format.js'
import { L } from '../../shared/ui/RecordList.jsx'

export function MoneyMore({ user, of }) {
  const loans = of('loan')
    .filter((l) => l.data.kind === 'I owe' && l.data.amount > l.data.paid)
    .sort((a, b) => a.data.amount - a.data.paid - (b.data.amount - b.data.paid))
  return (
    <>
      <section>
        <h2>Loan payoff order</h2>
        {!loans.length && <div className="empty">No data yet.</div>}
        {loans.map((l, i) => (
          <div key={l.id} className="row">
            <span>
              {i + 1}. {l.data.name}
            </span>
            <strong>{peso(l.data.amount - l.data.paid)}</strong>
          </div>
        ))}
        <small>Smallest balance first.</small>
      </section>
      <L
        user={user}
        of={of}
        type="split"
        line={(i) => (
          <>
            {i.data.name}: {peso(Math.round(i.data.amount / Math.max(1, i.data.people)))} each,{' '}
            {i.data.paid} of {i.data.people} paid
          </>
        )}
      />
      <L
        user={user}
        of={of}
        type="challenge"
        line={(i) => (
          <>
            {i.data.name}: saved {peso(i.data.amount * i.data.done)} of{' '}
            {peso(i.data.amount * i.data.weeks)}
            <div className="bar">
              <i style={{ width: Math.min(100, (i.data.done / i.data.weeks) * 100) + '%' }} />
            </div>
          </>
        )}
      />
    </>
  )
}
