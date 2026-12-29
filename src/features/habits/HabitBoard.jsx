import { useState } from 'react'
import { KIND } from '../../domain/colors.js'
import { today } from '../../domain/format.js'
import { streak } from '../../domain/insights.js'
import { ChartCard } from '../../shared/charts/ChartCard.jsx'
import { List } from '../../shared/ui/List.jsx'
import { cheer } from '../../shared/ui/cheer.js'
import { save } from '../../infrastructure/database.js'

export const back = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('en-CA')
}

export function HabitBoard({ user, of }) {
  const [kind, setKind] = useState('All'),
    [range, setRange] = useState(7)
  const all = of('habit'),
    cat = (h) => h.data.category || 'Health',
    items = all.filter((h) => kind === 'All' || cat(h) === kind)
  const span = Array.from({ length: range }, (_, i) => back(range - 1 - i)),
    week = Array.from({ length: 7 }, (_, i) => back(6 - i))
  const count = (list, d) => list.filter((h) => h.data.days?.includes(d)).length
  const kinds = Object.entries(KIND).map(([x, color]) => ({
    x: x.slice(0, 5),
    label: x,
    color,
    value: all
      .filter((h) => cat(h) === x)
      .reduce((n, h) => n + span.filter((d) => h.data.days?.includes(d)).length, 0),
  }))
  return (
    <>
      <section className="wide">
        <div className="filters">
          <label>
            Kind
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              {['All', ...Object.keys(KIND)].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Range
            <select value={range} onChange={(e) => setRange(+e.target.value)}>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
            </select>
          </label>
        </div>
      </section>
      <div className="stats">
        <div>
          Done today
          <b>
            {count(items, today())} of {items.length}
          </b>
        </div>
        <div>
          Best streak
          <b>
            {((n) => n + (n === 1 ? ' day' : ' days'))(
              Math.max(0, ...items.map((h) => streak(h.data.days, h.data.rest))),
            )}
          </b>
        </div>
      </div>
      <ChartCard
        title="Days done"
        bars={span.map((d) => ({
          x: d.slice(8),
          value: count(items, d),
          color: KIND[kind] || '#3E9B5F',
        }))}
        legend={[
          {
            label: kind === 'All' ? 'All habits done each day' : kind + ' habits done each day',
            color: KIND[kind] || '#3E9B5F',
          },
        ]}
      />
      <ChartCard
        title="Check-ins by kind"
        bars={kinds}
        legend={kinds
          .filter((k) => k.value)
          .map((k) => ({ label: k.label, color: k.color, value: k.value }))}
      />
      <List
        user={user}
        type="habit"
        items={items}
        line={(i) => {
          const days = i.data.days || [],
            on = days.includes(today())
          return (
            <>
              <label className="check">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => {
                    if (!on) cheer()
                    save(
                      user,
                      'habit',
                      {
                        ...i.data,
                        days: on ? days.filter((d) => d !== today()) : [...days, today()],
                      },
                      i.id,
                    )
                  }}
                />
                <span>
                  <strong style={{ color: KIND[cat(i)] }}>● </strong>
                  <strong>{i.data.name}</strong>
                  <br />
                  <small>
                    {i.data.category === 'Others' ? i.data.other : cat(i)}, streak{' '}
                    {streak(days, i.data.rest)}
                  </small>
                </span>
              </label>
              <div className="dots">
                {week.map((d) => (
                  <span key={d} className={days.includes(d) ? 'on' : ''} title={d} />
                ))}
              </div>
            </>
          )
        }}
      />
    </>
  )
}
