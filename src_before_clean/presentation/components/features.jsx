import { useEffect, useState } from 'react'
import { db, save } from '../../infrastructure/database.js'
import { Snail, TYPES, peso } from './forms.jsx'
import { fieldError } from '../../domain/validation.js'
import { TrailChart } from './insights.jsx'

export const cheer = () => dispatchEvent(new Event('cheer'))
export function Celebrate() {
  const [on, setOn] = useState(false)
  useEffect(() => { let t; const f = () => { setOn(true); clearTimeout(t); t = setTimeout(() => setOn(false), 1600) }; addEventListener('cheer', f); return () => { removeEventListener('cheer', f); clearTimeout(t) } }, [])
  return on ? <div className="cheer" role="status"><Snail w={140} /><strong>Nice work!</strong></div> : null
}
let prompt_
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt_ = e })
const STEPS = [['Welcome to LifeHub', 'Funds, plans, habits and wellness in one calm place.'], ['Add as you go', 'Tap + Add on any list. Everything works offline.'], ['Put it on your home screen', 'iPhone: in Safari tap Share, then Add to Home Screen. Android: tap Install below or use the browser menu.']]
export function Guide() {
  const [i, setI] = useState(localStorage.guided ? -1 : 0)
  if (i < 0) return null
  const done = () => { localStorage.guided = '1'; setI(-1) }
  return <div className="cheer" role="dialog" aria-modal="true" aria-label={STEPS[i][0]}><section><Snail w={120} /><h2>{STEPS[i][0]}</h2><p>{STEPS[i][1]}</p>
    {i === 2 && <button className="add" onClick={() => prompt_?.prompt()}>Install</button>}
    <button autoFocus onClick={() => i < 2 ? setI(i + 1) : done()}>{i < 2 ? 'Next' : 'Start'}</button><button className="soft" onClick={done}>Skip</button></section></div>
}
export function Charts({ tx, accounts }) {
  const months = [5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n); return d.toLocaleDateString('en-CA').slice(0, 7) })
  const open = accounts.reduce((n, a) => n + a.data.opening, 0)
  const worth = m => open + tx.filter(t => t.data.date.slice(0, 7) <= m).reduce((n, t) => n + (t.data.kind === 'income' ? t.data.amount : t.data.kind === 'expense' ? -t.data.amount : 0), 0)
  const cats = {}; tx.filter(t => t.data.kind === 'expense' && t.data.date.startsWith(months[5])).forEach(t => cats[t.data.category] = (cats[t.data.category] || 0) + t.data.amount)
  const total = Object.values(cats).reduce((a, b) => a + b, 0), colors = ['#F28C45', '#8CCB5E', '#2F6B43', '#4F7CAC', '#A0527E', '#D9B23F', '#7A8B80']
  let at = 0
  const stops = Object.values(cats).map((v, i) => `${colors[i % 7]} ${at}% ${at += v / total * 100}%`)
  return <><TrailChart title="Net worth" points={months.map(m => ({ l: m.slice(5), v: Math.max(0, worth(m)), text: peso(worth(m)) }))} />
    <section><h2>Spending by category</h2>{total ? <><div className="donut" aria-hidden="true" style={{ background: `conic-gradient(${stops})` }} />{Object.entries(cats).map(([c, v], i) => <div className="row" key={c}><span><b style={{ color: colors[i % 7] }}>● </b>{c}</span><strong>{peso(v)}</strong></div>)}</> : <small>No spending this month.</small>}</section></>
}
const next = (date, r) => { const [y, m, d] = date.split('-').map(Number); const x = r === 'monthly' ? new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate())) : new Date(y, m - 1, d + (r === 'weekly' ? 7 : 1)); return x.toLocaleDateString('en-CA') }
export function TaskLine({ user, task }) {
  const d = task.data, subs = (d.subtasks || '').split('\n').filter(Boolean), ticked = d.subdone || []
  async function toggle(checked) {
    const spawn = checked && d.repeat && d.repeat !== 'never' && !d.spawned
    await save(user, 'task', { ...d, done: checked ? new Date().toLocaleDateString('en-CA') : '', spawned: d.spawned || spawn }, task.id)
    if (spawn) await save(user, 'task', { ...d, date: next(d.date, d.repeat), done: '', subdone: [], spawned: false })
    if (checked) cheer()
  }
  return <><label className="check"><input type="checkbox" checked={!!d.done} onChange={e => toggle(e.target.checked)} /><span><strong>{d.name}</strong><br /><small>{[d.date, d.priority, d.project, d.repeat !== 'never' && d.repeat].filter(Boolean).join(', ')}</small></span></label>
    {subs.map((s, i) => <label key={i} className="check sub"><input type="checkbox" checked={ticked.includes(s)} onChange={() => save(user, 'task', { ...d, subdone: ticked.includes(s) ? ticked.filter(x => x !== s) : [...ticked, s] }, task.id)} />{s}</label>)}</>
}
export async function restore(user, file) {
  if (!file || file.size > 2e7) throw Error('Choose a backup under 20 MB.')
  const rows = JSON.parse(await file.text())
  if (!Array.isArray(rows)) throw Error('That is not a LifeHub backup.')
  // every value is checked again, since a file can be edited by hand
  const good = rows.filter(r => r && TYPES[r.type] && r.data && typeof r.data === 'object' && TYPES[r.type][1].every(([n, l, t]) => t === 'photo' || t === 'account' || r.data[n] == null || r.data[n] === '' || !fieldError(n, l, t.startsWith('money') ? 'money0' : t, t.startsWith('money') ? r.data[n] / 100 : r.data[n])))
  const ids = {}
  for (const r of good) { const own = typeof r.id === 'string' && (await db.records.get(r.id))?.user_id === user; ids[r.id] = own ? r.id : crypto.randomUUID() }
  for (const r of good) {
    const data = { ...r.data }
    for (const k of ['account', 'to']) if (ids[data[k]]) data[k] = ids[data[k]]
    if (data.photo && !String(data.photo).startsWith('data:image/jpeg;base64,')) delete data.photo
    await save(user, r.type, data, ids[r.id])
  }
  return `${good.length} restored, ${rows.length - good.length} skipped.`
}
