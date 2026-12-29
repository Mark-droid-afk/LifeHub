import { useState } from 'react'
import { db, save } from '../../infrastructure/database.js'
import { peso, today } from '../../domain/format.js'
import { streak } from '../../domain/insights.js'
import { fieldError } from '../../domain/validation.js'
import { List } from './forms.jsx'
import { Focus } from './insights.jsx'
import Icon from './Icon.jsx'
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA') }
const sum = (list, f) => list.reduce((n, x) => n + f(x.data), 0)
const L = ({ user, of, type, line }) => <List user={user} type={type} items={of(type)} line={line} />

export function Performance({ of }) {
  const month = today().slice(0, 7), days = +today().slice(8)
  const spent = sum(of('tx').filter(t => t.data.kind === 'expense' && t.data.date.startsWith(month)), d => d.amount)
  const moves = [...of('exercise'), ...of('trip')], km = sum(moves, d => d.km), monthKm = sum(moves.filter(e => e.data.date.startsWith(month)), d => d.km)
  const habits = of('habit'), rate = habits.length ? Math.round(sum(habits, d => (d.days || []).filter(x => x > ago(7)).length) / (habits.length * 7) * 100) : 0
  const best = Math.max(0, ...habits.map(h => streak(h.data.days, h.data.rest))), done = of('task').filter(t => t.data.done).length
  const badges = [['7-day streak', best >= 7], ['First goal reached', of('goal').some(g => g.data.target && g.data.done >= g.data.target)], ['50 km moved', km >= 50], ['10 tasks done', done >= 10]]
  const week = sum(of('tx').filter(t => t.data.kind === 'expense' && t.data.date > ago(7)), d => d.amount)
  const cat = m => sum(of('tx').filter(t => t.data.kind === 'expense' && t.data.date.startsWith(m)), d => d.amount)
  const d = new Date(); d.setDate(0); const before = cat(d.toLocaleDateString('en-CA').slice(0, 7))
  const soon = [...of('med'), ...of('birthday')].filter(x => x.data.date?.slice(5) === today().slice(5) || x.data.date === today())
  return <>
    <section><h2>My performance</h2>{[['money', 'Average spent a day', peso(Math.round(spent / days))], ['move', 'Average km a day', (monthKm / days).toFixed(2)], ['check', 'Habit rate, 7 days', rate + '%'], ['tasks', 'Tasks finished', done], ['flame', 'Best streak', best + (best === 1 ? ' day' : ' days')]].map(([i, l, v]) => <div key={l} className="row tile"><span className="with-icon"><Icon name={i} />{l}</span><strong>{v}</strong></div>)}</section>
    <section><h2>Achievements</h2>{badges.map(([b, got]) => <div key={b} className={'row tile' + (got ? '' : ' locked')}><span className="with-icon"><Icon name={got ? 'medal' : 'lock'} />{b}</span><small>{got ? 'Earned' : 'Not yet'}</small></div>)}</section>
    <section><h2>This week in words</h2><p>You spent {peso(week)}, finished {of('task').filter(t => t.data.done > ago(7)).length} tasks and kept a {rate}% habit rate.</p>
      {before > 0 && spent > before && <p className="err">Spending this month is already higher than all of last month.</p>}
      {soon.map(x => <p key={x.id}>Reminder today: {x.data.name}</p>)}</section>
  </>
}
export function MoneyMore({ user, of }) {
  const loans = of('loan').filter(l => l.data.kind === 'I owe' && l.data.amount > l.data.paid).sort((a, b) => (a.data.amount - a.data.paid) - (b.data.amount - b.data.paid))
  return <>
    <section><h2>Loan payoff order</h2>{!loans.length && <div className="empty">No data yet.</div>}{loans.map((l, i) => <div key={l.id} className="row"><span>{i + 1}. {l.data.name}</span><strong>{peso(l.data.amount - l.data.paid)}</strong></div>)}<small>Smallest balance first.</small></section>
    <L user={user} of={of} type="split" line={i => <>{i.data.name}: {peso(Math.round(i.data.amount / Math.max(1, i.data.people)))} each, {i.data.paid} of {i.data.people} paid</>} />
    <L user={user} of={of} type="challenge" line={i => <>{i.data.name}: saved {peso(i.data.amount * i.data.done)} of {peso(i.data.amount * i.data.weeks)}<div className="bar"><i style={{ width: Math.min(100, i.data.done / i.data.weeks * 100) + '%' }} /></div></>} />
  </>
}
export function HealthMore({ user, of }) {
  const [body, setBody] = useState(!!localStorage.body)
  return <>
    <L user={user} of={of} type="mood" line={i => <>{i.data.mood}, {i.data.date}</>} />
    <L user={user} of={of} type="workout" line={i => <>{i.data.name}: {i.data.sets} × {i.data.reps}, {i.data.weight} kg, {i.data.date}</>} />
    <section><label className="check"><input type="checkbox" checked={body} onChange={e => { if (e.target.checked) localStorage.body = '1'; else delete localStorage.body; setBody(e.target.checked) }} />Track body measurements</label></section>
    {body && <L user={user} of={of} type="body" line={i => <>{i.data.weight} kg, waist {i.data.waist} cm, {i.data.date}</>} />}
  </>
}
const IDEAS = [['Drink water', 'Health'], ['Walk 20 minutes', 'Fitness'], ['Meditate', 'Mind'], ['Read 10 pages', 'Study'], ['Log spending', 'Money'], ['Tidy for 10 minutes', 'Home']]
export function HabitIdeas({ user, of }) {
  const have = of('habit').map(h => h.data.name)
  return <section><h2>Quick habits</h2><div className="acts">{IDEAS.filter(i => !have.includes(i[0])).map(([name, category]) => <button key={name} className="soft" onClick={() => save(user, 'habit', { name, category, rest: 'none', days: [] })}>+ {name}</button>)}</div></section>
}
export function PlanMore({ user, of }) {
  const items = [...of('task'), ...of('note'), ...of('plan')].filter(i => i.data.date >= today())
  const [id, setId] = useState(''), [date, setDate] = useState(today()), [timer, setTimer] = useState(false)
  const pick = items.find(i => i.id === id)
  function ics() {
    const clean = s => s.replace(/[\\;,]/g, ' ').replace(/\r?\n/g, ' ')
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:LifeHub', ...items.flatMap(i => ['BEGIN:VEVENT', 'UID:' + i.id, 'DTSTAMP:' + today().replaceAll('-', '') + 'T000000Z', 'DTSTART;VALUE=DATE:' + i.data.date.replaceAll('-', ''), 'SUMMARY:' + clean(i.data.name), 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'lifehub.ics'; a.click()
  }
  return <>
    <section><h2>Move a plan</h2><label>Plan<select value={id} onChange={e => setId(e.target.value)}><option value="">Choose</option>{items.map(i => <option key={i.id} value={i.id}>{i.data.name} ({i.data.date})</option>)}</select></label>
      <label>New date<input type="date" min={today()} value={date} onChange={e => setDate(e.target.value)} /></label>
      <button disabled={!pick || date < today()} onClick={() => { save(user, pick.type, { ...pick.data, date }, pick.id); setId('') }}>Move to date</button>
      <button className="soft" disabled={!items.length} onClick={ics}>Export to calendar file</button>
      <button className="soft" onClick={() => setTimer(!timer)}>{timer ? 'Hide' : 'Show'} focus timer</button></section>
    {timer && <Focus />}
  </>
}
export function SettingsMore({ user, all }) {
  const [city, setCity] = useState(localStorage.city || ''), [cur, setCur] = useState(localStorage.currency || '₱')
  const gone = all.filter(r => r.deleted).sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 20)
  const bad = fieldError('name', 'City', 'text', city)
  return <>
    <section><h2>Profile details</h2><label>City<input maxLength={60} value={city} onChange={e => { setCity(e.target.value); if (!fieldError('name', 'City', 'text', e.target.value)) localStorage.city = e.target.value }} />{bad && <span className="err">{bad}</span>}</label>
      <label>Currency symbol<select value={cur} onChange={e => { localStorage.currency = e.target.value; setCur(e.target.value); location.reload() }}>{['₱', '$', '€', '£', '¥'].map(c => <option key={c}>{c}</option>)}</select></label>
      <small>Changes the symbol only. Amounts are not converted.</small></section>
    <section><h2>Recycle bin</h2>{!gone.length && <div className="empty">No data yet.</div>}{gone.map(r => <div key={r.id} className="row"><span>{r.type}: {r.data.name || r.data.note || r.data.category || r.data.date}</span><button className="soft" onClick={async () => { const x = await db.records.get(r.id); save(user, x.type, x.data, x.id) }}>Restore</button></div>)}</section>
    <section><h2>What’s new</h2><p>Performance cards, achievements, recycle bin, habit ideas and more.</p><a href="mailto:?subject=LifeHub%20feedback">Send feedback by email</a></section>
  </>
}
