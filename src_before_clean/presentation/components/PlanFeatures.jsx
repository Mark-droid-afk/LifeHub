import { useEffect, useRef, useState } from 'react'
import { db, save } from '../../infrastructure/database.js'
import { nextMonth, monthlyNeed, moodBySleep, toCSV } from '../../domain/insights.js'
import { peso, today } from '../../domain/format.js'

// the same source always gives the same id, so two devices cannot create duplicates
async function idFor(text) {
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`
}
export function Automations({ user, of }) {
  const busy = useRef(false)
  useEffect(() => {
    if (busy.current) return
    busy.current = true
    ;(async () => {
      for (const t of of('tx')) {
        if (t.data.repeat !== 'monthly' || t.data.spawned) continue
        const date = nextMonth(t.data.date)
        if (date > today()) continue
        const id = await idFor('repeat' + t.id + date)
        if (!await db.records.get(id)) await save(user, 'tx', { ...t.data, date }, id)
        await save(user, 'tx', { ...t.data, spawned: true }, t.id)
      }
      for (const m of of('meal')) {
        if (!m.data.cost) continue
        const id = await idFor('meal' + m.id)
        if (!await db.records.get(id)) await save(user, 'tx', { kind: 'expense', amount: m.data.cost, category: 'Food', note: m.data.name, date: m.data.date, account: '' }, id)
      }
    })().finally(() => { busy.current = false })
  })
  return null
}
export const GoalTip = ({ d }) => d.date > today() && d.done < d.target
  ? <small>Add about {monthlyNeed(d).toLocaleString()} a month to finish on time.</small> : null

export function NoteList({ user, note }) {
  const d = note.data, ticked = d.checked || []
  return <><strong>{d.name}</strong>{(d.text || '').split('\n').filter(Boolean).map((line, i) =>
    <label key={i} className="check"><input type="checkbox" checked={ticked.includes(line)} onChange={() => save(user, 'note', { ...d, checked: ticked.includes(line) ? ticked.filter(x => x !== line) : [...ticked, line] }, note.id)} />{line}</label>)}</>
}
export function RoutineLine({ user, item }) {
  const d = item.data, days = d.days || [], on = days.includes(today())
  return <label className="check"><input type="checkbox" checked={on} onChange={() => save(user, 'routine', { ...d, days: on ? days.filter(x => x !== today()) : [...days, today()] }, item.id)} />{d.name} ({d.time})</label>
}
export const ContactLine = ({ item }) => <><strong>{item.data.name}</strong> <a href={'tel:' + item.data.phone.replace(/[^\d+]/g, '')}>{item.data.phone}</a></>

export function MonthlyReport({ of }) {
  const month = today().slice(0, 7), tx = of('tx').filter(t => t.data.date.startsWith(month))
  const sum = k => tx.filter(t => t.data.kind === k).reduce((n, t) => n + t.data.amount, 0)
  const limit = of('budget').reduce((n, b) => n + b.data.amount, 0), mood = moodBySleep(of('diary'), of('sleep'))
  return <section><h2>Monthly report</h2>
    <div>Saved: {peso(sum('income') - sum('expense'))}</div>
    <div>{limit ? `Budget: ${peso(sum('expense'))} of ${peso(limit)} used` : 'No budget set.'}</div>
    <div>Workouts: {of('exercise').filter(e => e.data.date.startsWith(month)).length}</div>
    <div>Tasks finished: {of('task').filter(t => t.data.done?.startsWith(month)).length}</div>
    {mood.long && mood.short && <small>Average mood was {mood.long} of 5 after 7 or more hours of sleep, and {mood.short} after less. This is a pattern, not a cause.</small>}</section>
}
export function applyTextSize() { document.documentElement.style.zoom = localStorage.zoom || 1 }

export function Preferences({ of, hidden, setHidden }) {
  const [size, setSize] = useState(localStorage.zoom || '1')
  function exportCSV() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toCSV(of('tx'))], { type: 'text/csv' }))
    a.download = 'lifehub-funds.csv'; a.click()
  }
  return <section><h2>Preferences</h2>
    <label>Text size<select value={size} onChange={e => { localStorage.zoom = e.target.value; setSize(e.target.value); applyTextSize() }}><option value="0.9">Small</option><option value="1">Medium</option><option value="1.15">Large</option></select></label>
    {['Funds', 'Planner', 'Habits', 'Wellness'].map(t => <label key={t} className="check"><input type="checkbox" checked={!hidden.includes(t)} onChange={() => { const n = hidden.includes(t) ? hidden.filter(x => x !== t) : [...hidden, t]; localStorage.hidden = JSON.stringify(n); setHidden(n) }} />Show {t}</label>)}
    <button className="soft" onClick={exportCSV}>Export funds as CSV</button></section>
}