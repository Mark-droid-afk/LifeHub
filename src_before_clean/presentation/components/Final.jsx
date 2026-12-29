import { useEffect, useState } from 'react'
import { save } from '../../infrastructure/database.js'
import { peso, today } from '../../domain/format.js'
import { streak } from '../../domain/insights.js'
import { askAI } from './AI.jsx'
import { unsafe } from '../../domain/validation.js'
import { List } from './forms.jsx'
import ChartCard from './ChartCard.jsx'
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA') }

export function Statistics({ of, go }) {
  const [what, setWhat] = useState('Spending'), [pick, setPick] = useState('')
  const value = {
    Spending: d => of('tx').filter(t => t.data.kind === 'expense' && t.data.date === d).reduce((n, t) => n + t.data.amount / 100, 0),
    Distance: d => [...of('exercise'), ...of('trip')].filter(e => e.data.date === d).reduce((n, e) => n + e.data.km, 0),
    'Tasks done': d => of('task').filter(t => t.data.done === d).length,
    'Habit check-ins': d => of('habit').filter(h => h.data.days?.includes(d)).length
  }[what]
  const days = [6, 5, 4, 3, 2, 1, 0].map(ago), values = days.map(d => +value(d).toFixed(2))
  const items = [...of('goal'), ...of('habit'), ...of('trip')], item = items.find(i => i.id === pick)
  const d = item?.data
  return <>
    <section className="wide"><button className="soft" onClick={() => go('Overview')}>← Back</button>
      <label>Show<select value={what} onChange={e => setWhat(e.target.value)}>{['Spending', 'Distance', 'Tasks done', 'Habit check-ins'].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Details of<select value={pick} onChange={e => setPick(e.target.value)}><option value="">Choose a goal, habit or trip</option>{items.map(i => <option key={i.id} value={i.id}>{i.type}: {i.data.name}</option>)}</select></label></section>
    <ChartCard wide title={`This week: ${what}`} bars={days.map((day, i) => ({ x: day.slice(8), value: values[i], color: '#2F6FD6' }))} legend={[{ color: '#2F6FD6', label: what + ', total', value: +values.reduce((a, b) => a + b, 0).toFixed(2) }]} />
    {item && <div className="cheer" role="dialog" aria-modal="true" aria-label={d.name}><section className="terms"><button className="soft" onClick={() => setPick('')}>← Back</button><h2>{d.name}</h2>
      {item.type === 'goal' && <p>{d.done} of {d.target}, due {d.date}</p>}
      {item.type === 'habit' && <><p>Streak {streak(d.days, d.rest)} days, {(d.days || []).length} check-ins in total</p><p>{[...(d.days || [])].sort().reverse().slice(0, 14).join(', ') || 'No data yet.'}</p></>}
      {item.type === 'trip' && <p>{d.km} km, {d.minutes} min, {d.date}</p>}
      <button onClick={() => { setPick(''); go(item.type === 'goal' ? 'Funds' : item.type === 'habit' ? 'Habits' : 'Wellness') }}>Edit or remove</button></section></div>}
  </>
}
export function Payday({ of }) {
  const now = today(), first = +now.slice(8) <= 15, start = now.slice(0, 8) + (first ? '01' : '16'), end = now.slice(0, 8) + (first ? '15' : '31')
  return <section><h2>This pay period ({first ? '1–15' : '16–end'})</h2>{!of('budget').length && <div className="empty">No data yet.</div>}
    {of('budget').map(b => { const spent = of('tx').filter(t => t.data.kind === 'expense' && t.data.category === b.data.category && t.data.date >= start && t.data.date <= end).reduce((n, t) => n + t.data.amount, 0), limit = b.data.amount / 2
      return <div key={b.id}>{b.data.category}: {peso(spent)} of {peso(limit)}<div className="bar"><i style={{ width: Math.min(100, spent / limit * 100) + '%' }} /></div></div> })}</section>
}
export function Reminders({ user, of }) {
  return <List user={user} type="prefs" items={of('prefs')} line={i => <>Quiet {i.data.quietFrom}:00 to {i.data.quietTo}:00, water {i.data.water ? `every ${i.data.water} h` : 'off'}</>} />
}
// keeps the profile photo the same on every signed-in device
export function ProfileSync({ user, of }) {
  const record = of('profile')[0], photo = record?.data.photo
  useEffect(() => {
    const upload = () => user !== 'local' && save(user, 'profile', { photo: localStorage.avatar }, user)
    addEventListener('avatar-picked', upload); return () => removeEventListener('avatar-picked', upload)
  }, [user])
  useEffect(() => { if (photo?.startsWith('data:image/jpeg;base64,') && photo !== localStorage.avatar) { localStorage.avatar = photo; dispatchEvent(new Event('avatar')) } }, [photo])
  return null
}
export function ReceiptScan({ user }) {
  const [amount, setAmount] = useState(''), [msg, setMsg] = useState('')
  const [cat, setCat] = useState('Shopping'), [store, setStore] = useState('')
  async function scan(e) {
    const file = e.target.files[0]
    if (!file || file.size > 1e7) return
    setMsg('Reading… the first time needs internet.')
    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker('eng'), { data } = await worker.recognize(file)
      await worker.terminate()
      const lines = data.text.split('\n'), totals = lines.filter(l => /total|amount due/i.test(l) && !/sub/i.test(l))
      const found = ((totals.length ? totals : lines).join(' ').match(/\d[\d,]*\.\d{2}/g) || []).map(x => +x.replaceAll(',', ''))
      if (localStorage.aiOn && user !== 'local') try {
        const r = await askAI('receipt', data.text)
        if (+r.total > 0) { setAmount(String(+r.total)); setCat(['Food', 'Transport', 'Bills', 'Health', 'Shopping', 'Fun', 'Others'].includes(r.category) ? r.category : 'Shopping'); setStore(unsafe(String(r.store)) ? '' : String(r.store || '').slice(0, 80)); return setMsg(`AI read ${String(r.category)}. Check before saving.`) }
      } catch { /* fall back to the plain reading below */ }
      if (found.length) { setAmount(String(Math.max(...found))); setMsg('Check the amount before saving.') } else setMsg('No amount found. Type it instead.')
    } catch { setMsg('Could not read the receipt. Check your connection.') }
  }
  const valid = /^\d{1,9}(\.\d{1,2})?$/.test(amount) && +amount > 0
  return <section><h2>Scan a receipt</h2><label>Photo<input type="file" accept="image/*" capture="environment" onChange={scan} /></label><small role="status">{msg}</small>
    {msg && <><label>Amount<input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} /></label>
      <button className="add" disabled={!valid} onClick={async () => { await save(user, 'tx', { kind: 'expense', amount: Math.round(+amount * 100), category: cat, note: store || 'Scanned receipt', date: today(), account: '' }); setAmount(''); setMsg('') }}>Save expense</button></>}</section>
}
const TL = { Overview: 'Buod', Funds: 'Pondo', Planner: 'Plano', Habits: 'Gawi', Wellness: 'Kalusugan', Settings: 'Mga setting', Save: 'I-save', Cancel: 'Kanselahin', Remove: 'Alisin', Edit: 'Baguhin', '+ Add': '+ Dagdag', Add: 'Idagdag', Start: 'Simulan', Restore: 'Ibalik', Calculate: 'Kalkulahin', Statistics: 'Estadistika', Achievements: 'Mga tagumpay', 'My performance': 'Aking pagganap', 'Recycle bin': 'Basurahan', 'Activity log': 'Talaan ng gawain', 'Move a plan': 'Ilipat ang plano', 'Sign out': 'Mag-sign out', Entries: 'Mga tala', Accounts: 'Mga account', Plans: 'Mga plano', Exercise: 'Ehersisyo', Health: 'Kalusugan' }
function translate() {
  for (const el of document.querySelectorAll('h1,h2,button'))
    for (const n of el.childNodes) if (n.nodeType === 3 && TL[n.nodeValue.trim()]) n.nodeValue = TL[n.nodeValue.trim()]
}
export function Language() {
  const [lang, setLang] = useState(localStorage.lang || 'en')
  return <section><h2>Language</h2><label>Menus and buttons<select value={lang} onChange={e => { localStorage.lang = e.target.value; setLang(e.target.value); location.reload() }}><option value="en">English</option><option value="tl">Filipino</option></select></label></section>
}
export function startLanguage() {
  if (localStorage.lang !== 'tl') return
  new MutationObserver(translate).observe(document.body, { childList: true, subtree: true, characterData: true })
}
