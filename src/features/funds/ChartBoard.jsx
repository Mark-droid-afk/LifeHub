import { useState } from 'react'
import { PALETTE } from '../../domain/colors.js'
import { ChartCard } from '../../shared/charts/ChartCard.jsx'
import { peso } from '../../domain/format.js'
import { TrailChart } from '../../shared/charts/TrailChart.jsx'

export const monthKey = (back) => {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() - back)
  return d.toLocaleDateString('en-CA').slice(0, 7)
}

export function ChartBoard({ tx, accounts }) {
  const [span, setSpan] = useState(3),
    [kind, setKind] = useState('expense'),
    [cat, setCat] = useState('All')
  const months = Array.from({ length: span }, (_, i) => monthKey(span - 1 - i))
  const name = (d) => d.other || d.category
  const rows = tx
    .map((t) => t.data)
    .filter((d) => d.kind === kind && months.includes(d.date.slice(0, 7)))
  const names = [...new Set(rows.map(name))],
    shown = rows.filter((d) => cat === 'All' || name(d) === cat)
  const total = (list) => list.reduce((n, d) => n + d.amount, 0),
    tone = kind === 'income' ? '#3E9B5F' : '#F28C45'
  const open = accounts.reduce((n, a) => n + a.data.opening, 0)
  const worth = (m) =>
    open +
    tx.reduce(
      (n, { data: d }) =>
        n +
        (d.date.slice(0, 7) > m
          ? 0
          : d.kind === 'income'
            ? d.amount
            : d.kind === 'expense'
              ? -d.amount
              : 0),
      0,
    )
  const byCat = names
    .filter((n) => cat === 'All' || n === cat)
    .map((n) => ({
      x: n.slice(0, 6),
      label: n,
      value: total(shown.filter((d) => name(d) === n)),
      color: PALETTE[names.indexOf(n) % PALETTE.length],
    }))
  return (
    <>
      <section className="wide">
        <div className="filters">
          <label>
            Period
            <select value={span} onChange={(e) => setSpan(+e.target.value)}>
              <option value="1">This month</option>
              <option value="3">3 months</option>
              <option value="6">6 months</option>
              <option value="12">12 months</option>
            </select>
          </label>
          <label>
            Type
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value)
                setCat('All')
              }}
            >
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </select>
          </label>
          <label>
            Category
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              {['All', ...names].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <ChartCard
        title="By month"
        bars={months.map((m) => {
          const v = total(shown.filter((d) => d.date.startsWith(m)))
          return { x: m.slice(5), value: v / 100, text: peso(v), color: tone }
        })}
        legend={[
          {
            color: tone,
            label: kind === 'income' ? 'Income' : 'Expenses',
            value: peso(total(shown)),
          },
        ]}
      />
      <ChartCard
        title="By category"
        bars={byCat.map((b) => ({ ...b, text: peso(b.value) }))}
        legend={byCat.map((b) => ({ color: b.color, label: b.label, value: peso(b.value) }))}
      />
      <TrailChart
        title="Net worth"
        points={months
          .slice(-6)
          .map((m) => ({
            l: m.slice(5),
            v: Math.max(0, worth(m)),
            text: (worth(m) < 0 ? ': ' : '') + peso(Math.abs(worth(m))),
          }))}
      />
    </>
  )
}
