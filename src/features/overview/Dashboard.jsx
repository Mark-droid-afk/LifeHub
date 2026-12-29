import { useState } from 'react'
import { today, peso } from '../../domain/format.js'
import { unsafe } from '../../domain/validation.js'
import { PALETTE } from '../../domain/colors.js'
import { ChartCard } from '../../shared/charts/ChartCard.jsx'

export const WHERE = {
  tx: 'Funds',
  account: 'Funds',
  budget: 'Funds',
  bill: 'Funds',
  goal: 'Funds',
  loan: 'Funds',
  task: 'Planner',
  note: 'Planner',
  plan: 'Planner',
  habit: 'Habits',
}

export const PAGES = [
  ['Dark mode', 'Settings'],
  ['Export and backup', 'Settings'],
  ['Notifications', 'Settings'],
  ['Profile', 'Settings'],
  ['Map and routes', 'Wellness'],
  ['Crisis hotline', 'Wellness'],
  ['Calendar', 'Planner'],
  ['Budget', 'Funds'],
]

export const plus = (d, n) => {
  const x = new Date(d + 'T00:00')
  x.setDate(x.getDate() + n)
  return x.toLocaleDateString('en-CA')
}

export function Dashboard({ all, of, trail, go }) {
  const [q, setQ] = useState(''),
    [from, setFrom] = useState(today().slice(0, 8) + '01'),
    [to, setTo] = useState(today())
  const end = to && to >= from ? to : from,
    within = (d) => d >= from && d <= end
  const term = q.trim().toLowerCase()
  const hits =
    term && !unsafe(q)
      ? [
          ...all
            .filter((r) => !r.deleted)
            .filter((r) =>
              [
                r.type,
                ...Object.entries(r.data)
                  .filter(([k]) => k !== 'photo')
                  .map(([, v]) => v),
              ]
                .join(' ')
                .toLowerCase()
                .includes(term),
            )
            .map((r) => ({
              key: r.id,
              text: r.data.name || r.data.note || r.data.category || r.type,
              sub: [r.type, r.data.date].filter(Boolean).join(', '),
              tab: WHERE[r.type] || 'Wellness',
            })),
          ...PAGES.filter((p) => p[0].toLowerCase().includes(term)).map(([text, tab]) => ({
            key: text,
            text,
            sub: 'Feature',
            tab,
          })),
        ]
      : []
  const tx = of('tx').filter((t) => within(t.data.date)),
    sum = (k) => tx.filter((t) => t.data.kind === k).reduce((n, t) => n + t.data.amount, 0)
  const cats = {}
  tx.filter((t) => t.data.kind === 'expense').forEach(
    (t) =>
      (cats[t.data.other || t.data.category] =
        (cats[t.data.other || t.data.category] || 0) + t.data.amount),
  )
  const spend = Object.entries(cats).map(([x, value], i) => ({
    x: x.slice(0, 6),
    label: x,
    value,
    text: peso(value),
    color: PALETTE[i % PALETTE.length],
  }))
  const km = of('exercise')
    .filter((e) => within(e.data.date))
    .reduce((n, e) => n + e.data.km, 0)
  const done = of('task').filter((t) => t.data.done && within(t.data.done)).length
  const habits = of('habit').reduce((n, h) => n + (h.data.days || []).filter(within).length, 0)
  const days = []
  for (let d = end; d >= from && days.length < 31; d = plus(d, -1)) days.push(d)
  const log = days.flatMap((d) => trail(d).map((text) => ({ d, text }))).slice(0, 30)
  const soon = [...of('bill'), ...of('task').filter((t) => !t.data.done), ...of('plan')]
    .filter((i) => i.data.date >= today() && i.data.date <= plus(today(), 7))
    .sort((a, b) => a.data.date.localeCompare(b.data.date))
  return (
    <>
      <section className="wide">
        <label>
          Search everything
          <input
            value={q}
            maxLength={100}
            placeholder="Tasks, money, habits, pages…"
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        {unsafe(q) && <span className="err">Code or database commands are not allowed.</span>}
        {term &&
          !unsafe(q) &&
          (hits.length ? (
            hits.slice(0, 20).map((h) => (
              <button key={h.key} className="soft row" onClick={() => go(h.tab)}>
                <span>{h.text}</span>
                <small>{h.sub}</small>
              </button>
            ))
          ) : (
            <small>No results.</small>
          ))}
      </section>
      <section className="wide">
        <div className="stats">
          <label>
            From
            <input
              type="date"
              value={from}
              onChange={(e) => e.target.value && setFrom(e.target.value)}
            />
          </label>
          <label>
            To (optional)
            <input type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
      </section>
      <div className="stats">
        <div>
          Spent<b>{peso(sum('expense'))}</b>
        </div>
        <div>
          Income<b>{peso(sum('income'))}</b>
        </div>
        <div>
          Distance<b>{km.toFixed(1)} km</b>
        </div>
        <div>
          Tasks done<b>{done}</b>
        </div>
        <div>
          Habit check-ins<b>{habits}</b>
        </div>
      </div>
      <ChartCard
        title="Spending by category"
        bars={spend}
        legend={spend.map((s) => ({ label: s.label, color: s.color, value: s.text }))}
      />
      <section>
        <h2>Activity trail</h2>
        {!log.length && <div className="empty">No data yet.</div>}
        {log.map((l, i) => (
          <div key={i} className="dot">
            {l.d.slice(5)}: {l.text}
          </div>
        ))}
      </section>
      <section>
        <h2>Next 7 days</h2>
        {!soon.length && <div className="empty">No data yet.</div>}
        {soon.map((i) => (
          <div key={i.id} className="row">
            <span>{i.data.name}</span>
            <small>{i.data.date}</small>
          </div>
        ))}
      </section>
    </>
  )
}
