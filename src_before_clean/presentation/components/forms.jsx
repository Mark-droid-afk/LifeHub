import { today, peso } from '../../domain/format.js'
import { TYPES } from '../../domain/recordTypes.js'
export { today, peso, TYPES }
import { sanitize, fieldError } from '../../domain/validation.js'
import { cheer } from './features.jsx'
import { useEffect, useState } from 'react'
import { save, db } from '../../infrastructure/database.js'
export const Snail = ({ w = 90 }) => <svg width={w} height={w * .75} viewBox="0 0 120 90" role="img" aria-label="LifeHub snail" style={{ justifySelf: 'center' }}><g stroke="#1F3D2B" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"><path d="M4 83L30 64H82V46Q82 36 93 36T104 46V70Q104 83 90 83Z" fill="#8CCB5E" /><path d="M89 36L84 14M99 36L108 16" fill="none" /><circle cx="84" cy="10" r="4" fill="#fff" /><circle cx="109" cy="12" r="4" fill="#fff" /><circle cx="50" cy="47" r="34" fill="#F28C45" /><path d="M50 80C28 72 28 28 54 26C76 26 76 62 54 62C40 62 38 42 52 40Q62 40 61 49M92 52Q96 56 100 52" fill="none" /></g></svg>
export const Bar = ({ p }) => { const w = Math.min(100, p || 0); return <div className="track"><span style={{ position: 'absolute', bottom: 2, left: `calc(${w}% - ${w * .32}px)` }}><Snail w={32} /></span><div className="bar"><i style={{ width: w + '%' }} /></div></div> }
import { unlock } from './AI.jsx'
const num = v => Number(String(v).replace(/[,₱\s]/g, ''))
const WORDS = { Food: /lunch|dinner|breakfast|rice|coffee|food|snack/i, Transport: /jeep|bus|taxi|grab|fare|gas|train/i, Bills: /bill|internet|electric|water|rent/i, Health: /medicine|doctor|clinic|pharmacy/i, Shopping: /shirt|shoes|mall|shop/i, Fun: /movie|game|concert/i }
const suggest = note => Object.keys(WORDS).find(k => WORDS[k].test(note || ''))
export function Form({ user, type, item, accounts = [], done }) {
  const [title, fields] = TYPES[type]
  const init = () => Object.fromEntries(fields.map(([n, , t, o]) => {
    const v = item?.data[n]
    return [n, v != null ? (t.startsWith('money') ? v / 100 : v) : t === 'date' ? today() : t === 'select' ? o[0] : '']
  }))
  const [f, setF] = useState(init), [err, setErr] = useState('')
  const [touched, setTouched] = useState({})
  const hidden = n => (n === 'other' && f.category !== 'Others' && f.kind !== 'Others' && f.name !== 'Other') || (type === 'tx' && ((n === 'category' && f.kind !== 'expense') || (n === 'to' && f.kind !== 'transfer')))
  const required = (n, t) => t === 'money' || t === 'date' || (t === 'text' && n === fields[0][0]) || n === 'other' || (f.kind === 'transfer' && (n === 'account' || n === 'to'))
  const errorOf = ([n, label, t]) => {
    if (hidden(n)) return ''
    if (t === 'select' || t === 'account' || t === 'photo') return ''
    if (n === 'other' && !f.other.trim()) return 'Type your category.'
    if (n === fields[0][0] && t === 'text' && !String(f[n]).trim()) return label + ' is required.'
    if (n === 'date' && type === 'diary' && f.date > today()) return 'Future days cannot be written.'
    return fieldError(n, label, t, f[n])
  }
  const transfer = f.kind === 'transfer' && (!f.account || !f.to || f.account === f.to) ? 'Choose two different accounts.' : ''
  const invalid = fields.some(x => errorOf(x)) || !!transfer
  async function submit(e) {
    e.preventDefault()
    if (invalid) return
    const out = { ...item?.data }
    for (const [n, , t] of fields) {
      if (t === 'photo') out[n] = f[n]
      else if (t === 'num') out[n] = num(f[n] || 0)
      else if (t.startsWith('money')) out[n] = Math.round(num(f[n] || 0) * 100)
      else out[n] = sanitize(f[n]).trim()
    }
    if (type === 'tx') {
      if (out.kind !== 'expense') { out.category = out.kind === 'income' ? 'Income' : 'Transfer'; out.other = '' }
      if (out.kind !== 'transfer') out.to = ''
    }
    if (type === 'loan' && out.paid > out.amount) return setErr('Paid cannot be more than the total.')
    // one budget per category: adding it again updates it
    const id = item?.id || (type === 'budget' ? (await db.records.where('user_id').equals(user).filter(r => r.type === 'budget' && !r.deleted && r.data.category === out.category).first())?.id : undefined)
    try { await save(user, type, out, id) } catch { return setErr('Could not save. Check your storage space.') }
    if (type === 'goal' && out.target > 0 && out.done >= out.target) cheer()
    setF(init()); setTouched({}); setErr(''); done?.()
  }
  return <form onSubmit={submit} noValidate><h2>{item ? 'Update' : 'Add'} {title.toLowerCase()}</h2>
    {fields.map(field => { const [n, label, t, o] = field
      if (hidden(n)) return null
      const bad = (touched[n] || f[n] !== init()[n]) ? errorOf(field) : ''
      const p = { value: f[n], 'aria-invalid': !!bad, onBlur: () => setTouched(x => ({ ...x, [n]: true })), onChange: e => setF({ ...f, [n]: sanitize(e.target.value) }) }
      return <label key={n}><span>{label}{required(n, t) && <b className="req"> *</b>}</span>{t === 'select' ? <select {...p}>{o.map(x => <option key={x}>{x}</option>)}</select>
        : t === 'account' ? <select {...p}><option value="">None</option>{accounts.map(a => <option key={a.id} value={a.id}>{a.data.name}</option>)}</select>
        : t === 'area' ? <textarea rows="5" {...p} /> : t === 'photo' ? <input type="file" accept="image/*" onChange={async e => { const file = e.target.files[0]; if (!file || file.size > 1e7) return
          // redrawing shrinks the photo and drops location data
          const img = await createImageBitmap(file), k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); setF(x => ({ ...x, photo: c.toDataURL('image/jpeg', .7) })) }} /> : <input type={t === 'date' ? 'date' : 'text'} inputMode={t.startsWith('money') || t === 'num' ? 'decimal' : undefined} {...p} />}{bad && <span className="err" role="alert">{bad}</span>}</label>
    })}
    {transfer && <div className="err">{transfer}</div>}
    {type === 'tx' && f.kind === 'expense' && suggest(f.note) && suggest(f.note) !== f.category && <button type="button" className="soft" onClick={() => setF({ ...f, category: suggest(f.note) })}>Suggested category: {suggest(f.note)}</button>}
    {err && <div className="err" role="alert">{err}</div>}
    <button className="add" disabled={invalid}>Save</button>
    {done && <button type="button" className="soft" onClick={done}>Cancel</button>}
  </form>
}
export function List({ user, type, items, accounts, line, extra }) {
  const [edit, setEdit] = useState(), [undo, setUndo] = useState()
  useEffect(() => {
    const open = () => { setEdit(null); setTimeout(() => document.getElementById('list-' + type)?.scrollIntoView({ behavior: 'smooth' }), 80) }
    addEventListener('add:' + type, open); return () => removeEventListener('add:' + type, open)
  }, [type])
  if (edit !== undefined) return <div id={'list-' + type}><Form user={user} type={type} item={edit || undefined} accounts={accounts} done={() => setEdit(undefined)} /></div>
  return <section id={'list-' + type}><div className="row"><h2>{TYPES[type][0]}</h2><button className="add" onClick={() => setEdit(null)}>+ Add</button></div>
    {!items.length && <div className="empty"><Snail />Nothing here yet. Tap + Add to start.</div>}
    {items.map(i => <div key={i.id} className="item"><div>{line(i)}</div>{i.data.photo && <img className="photo" src={i.data.photo} alt="Attached" />}<div className="acts">{extra?.(i)}
      <button className="soft" onClick={() => setEdit(i)}>Edit</button>
      <button className="soft" onClick={async () => { if (confirm('Remove this?')) { await save(user, type, i.data, i.id, true); setUndo(i); setTimeout(() => setUndo(), 10000) } }}>Remove</button></div></div>)}
    {undo && <button onClick={() => { save(user, type, undo.data, undo.id); setUndo() }}>Undo remove</button>}
  </section>
}
export function Pin({ name, children }) {
  const [ok, setOk] = useState(false), [pin, setPin] = useState('')
  if (!localStorage[name] || ok) return children
  const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].join('.')
  return <main><Snail /><h2>Enter your PIN</h2>{localStorage.bio && <button onClick={async () => { if (await unlock()) setOk(true) }}>Unlock with face or fingerprint</button>}<input type="password" inputMode="numeric" maxLength={4} value={pin} aria-label="PIN" onChange={async e => {
    const v = e.target.value; setPin(v)
    if (v.length === 4) { if (await hash(v) === localStorage[name]) setOk(true); else { setPin(''); alert('Wrong PIN') } }
  }} /></main>
}
export async function setPin(name) {
  const v = prompt('New 4-digit PIN (leave empty to turn off)')
  if (v === '') delete localStorage[name]
  else if (/^\d{4}$/.test(v || '')) localStorage[name] = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))].join('.')
}
