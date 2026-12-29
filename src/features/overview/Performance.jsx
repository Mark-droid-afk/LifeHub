import { today, peso } from '../../domain/format.js'
import { streak } from '../../domain/insights.js'
import { Icon } from '../../shared/ui/Icon.jsx'

export const ago = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('en-CA')
}

export const sum = (list, f) => list.reduce((n, x) => n + f(x.data), 0)

export function Performance({ of }) {
  const month = today().slice(0, 7),
    days = +today().slice(8)
  const spent = sum(
    of('tx').filter((t) => t.data.kind === 'expense' && t.data.date.startsWith(month)),
    (d) => d.amount,
  )
  const moves = [...of('exercise'), ...of('trip')],
    km = sum(moves, (d) => d.km),
    monthKm = sum(
      moves.filter((e) => e.data.date.startsWith(month)),
      (d) => d.km,
    )
  const habits = of('habit'),
    rate = habits.length
      ? Math.round(
          (sum(habits, (d) => (d.days || []).filter((x) => x > ago(7)).length) /
            (habits.length * 7)) *
            100,
        )
      : 0
  const best = Math.max(0, ...habits.map((h) => streak(h.data.days, h.data.rest))),
    done = of('task').filter((t) => t.data.done).length
  const badges = [
    ['7-day streak', best >= 7],
    ['First goal reached', of('goal').some((g) => g.data.target && g.data.done >= g.data.target)],
    ['50 km moved', km >= 50],
    ['10 tasks done', done >= 10],
  ]
  const week = sum(
    of('tx').filter((t) => t.data.kind === 'expense' && t.data.date > ago(7)),
    (d) => d.amount,
  )
  const cat = (m) =>
    sum(
      of('tx').filter((t) => t.data.kind === 'expense' && t.data.date.startsWith(m)),
      (d) => d.amount,
    )
  const d = new Date()
  d.setDate(0)
  const before = cat(d.toLocaleDateString('en-CA').slice(0, 7))
  const soon = [...of('med'), ...of('birthday')].filter(
    (x) => x.data.date?.slice(5) === today().slice(5) || x.data.date === today(),
  )
  return (
    <>
      <section>
        <h2>My performance</h2>
        {[
          ['money', 'Average spent a day', peso(Math.round(spent / days))],
          ['move', 'Average km a day', (monthKm / days).toFixed(2)],
          ['check', 'Habit rate, 7 days', rate + '%'],
          ['tasks', 'Tasks finished', done],
          ['flame', 'Best streak', best + (best === 1 ? ' day' : ' days')],
        ].map(([i, l, v]) => (
          <div key={l} className="row tile">
            <span className="with-icon">
              <Icon name={i} />
              {l}
            </span>
            <strong>{v}</strong>
          </div>
        ))}
      </section>
      <section>
        <h2>Achievements</h2>
        {badges.map(([b, got]) => (
          <div key={b} className={'row tile' + (got ? '' : ' locked')}>
            <span className="with-icon">
              <Icon name={got ? 'medal' : 'lock'} />
              {b}
            </span>
            <small>{got ? 'Earned' : 'Not yet'}</small>
          </div>
        ))}
      </section>
      <section>
        <h2>This week in words</h2>
        <p>
          You spent {peso(week)}, finished {of('task').filter((t) => t.data.done > ago(7)).length}{' '}
          tasks and kept a {rate}% habit rate.
        </p>
        {before > 0 && spent > before && (
          <p className="err">Spending this month is already higher than all of last month.</p>
        )}
        {soon.map((x) => (
          <p key={x.id}>Reminder today: {x.data.name}</p>
        ))}
      </section>
    </>
  )
}
