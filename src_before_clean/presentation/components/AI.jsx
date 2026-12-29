import { useEffect, useRef, useState } from 'react'
import { supabase, save } from '../../infrastructure/database.js'
import { peso, today } from '../../domain/format.js'
import { fieldError, unsafe, sanitize } from '../../domain/validation.js'
import { forecast, unusual, missedDay, freeDay, quickParse, stepDetector } from '../../domain/predict.js'

const CATS = ['Food', 'Transport', 'Bills', 'Health', 'Shopping', 'Fun', 'Others', 'Income']
export async function askAI(task, input) {
  if (!supabase) throw Error('Sign in to use AI.')
  const { data, error } = await supabase.functions.invoke('ai', { body: { task, input: String(input).slice(0, 1500), today: today() } })
  if (error) throw Error(error.context?.status === 429 ? 'Free AI limit reached. Try again later.' : 'AI is not available. Check that you are online and signed in.')
  return data.result
}
// totals only: no notes, names of people or health records
const summary = of => {
  const month = {}; for (const t of of('tx')) { const k = `${t.data.date.slice(0, 7)} ${t.data.kind} ${t.data.category}`; month[k] = (month[k] || 0) + t.data.amount / 100 }
  return JSON.stringify({ totals: month, openTasks: of('task').filter(t => !t.data.done).length, habits: of('habit').map(h => ({ kind: h.data.category, last7: (h.data.days || []).slice(-7).length })) })
}
export function Assistant({ user, of }) {
  const [text, setText] = useState(''), [draft, setDraft] = useState(), [reply, setReply] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const ai = !!localStorage.aiOn && user !== 'local'
  const bad = text && unsafe(text)
  function listen() {
    const r = new Speech(); r.lang = 'en-PH'; setMsg('Listening…')
    r.onresult = e => { setText(e.results[0][0].transcript); setMsg('Check the words, then press Prepare.') }
    r.onerror = () => setMsg('Could not hear you. Allow the microphone or type instead.'); r.start()
  }
  async function run(job) {
    setBusy(true); setMsg(''); setReply(''); setDraft()
    try {
      if (job === 'parse') {
        const d = ai ? await askAI('parse', text) : quickParse(text)
        const title = sanitize(d.title || text).slice(0, 100), date = /^\d{4}-\d\d-\d\d$/.test(d.date) ? d.date : today()
        if (!['expense', 'income', 'task'].includes(d.kind) || fieldError('name', 'Title', 'text', title) || (d.kind !== 'task' && !(+d.amount > 0 && +d.amount < 1e9))) throw Error('I could not read that. Try “lunch 120”.')
        setDraft({ kind: d.kind, title, date, amount: +d.amount || 0, category: d.kind === 'income' ? 'Income' : CATS.includes(d.category) ? d.category : 'Shopping' })
      } else setReply(sanitize(String(await askAI(job, job === 'ask' ? `Question: ${text}\nData: ${summary(of)}` : summary(of)))))
    } catch (e) { setMsg(e.message) }
    setBusy(false)
  }
  async function confirmDraft() {
    const d = draft
    if (d.kind === 'task') await save(user, 'task', { name: d.title, date: d.date, time: '', priority: 'normal', repeat: 'never', done: '' })
    else await save(user, 'tx', { kind: d.kind, amount: Math.round(d.amount * 100), category: d.category, note: d.title, date: d.date, account: '' })
    setDraft(); setText(''); setMsg('Saved.')
  }
  return <section className="wide"><h2>{ai ? 'AI assistant' : 'Quick assistant'}</h2>
    <label>Type or say it<input maxLength={300} value={text} placeholder="lunch 120, or dentist tomorrow" onChange={e => setText(e.target.value)} />{bad && <span className="err">Code or database commands are not allowed.</span>}</label>
    <div className="acts">{Speech && <button className="soft" onClick={listen}>Speak</button>}<button disabled={busy || !text.trim() || bad} onClick={() => run('parse')}>Prepare</button>
      {ai && <><button className="soft" disabled={busy || !text.trim() || bad} onClick={() => run('ask')}>Ask my data</button><button className="soft" disabled={busy} onClick={() => run('coach')}>Weekly coach</button></>}</div>
    {draft && <div className="tile"><strong>{draft.kind === 'task' ? 'Task' : draft.kind}: {draft.title}</strong><div>{draft.kind !== 'task' && `${peso(draft.amount * 100)}, ${draft.category}, `}{draft.date}</div><div className="acts"><button className="add" onClick={confirmDraft}>Save</button><button className="soft" onClick={() => setDraft()}>Discard</button></div></div>}
    {reply && <p>{reply}<br /><small>AI generated. Check before acting.</small></p>}
    <small role="status">{busy ? 'Thinking…' : msg || (ai ? '' : 'Turn on AI in Settings for better understanding.')}</small></section>
}
export function Predictions({ of }) {
  if (localStorage.predictOff) return null
  const tx = of('tx').map(t => t.data), f = forecast(tx), odd = unusual(tx), miss = missedDay(of('habit').map(h => h.data))
  const next = freeDay([...of('task'), ...of('plan')].map(x => x.data))
  return <section><h2>Smart hints</h2>
    <p>{f ? `At this pace you may spend ${peso(f)} this month.` : 'A forecast appears after the 5th, once you log spending.'}</p>
    {odd.map((t, i) => <p key={i} className="err">Unusual: {peso(t.amount)} on {t.category}, {t.date}.</p>)}
    {miss && <p>You miss habits most on {miss}s.</p>}
    <p>Lightest day this week to plan something: {next}.</p><small>Estimates from your own entries.</small></section>
}
export function Steps({ user }) {
  const [on, setOn] = useState(false), [n, setN] = useState(0), [msg, setMsg] = useState(''), detect = useRef()
  useEffect(() => {
    if (!on) return
    let seen = false
    detect.current = stepDetector()
    const move = e => { const a = e.accelerationIncludingGravity; if (a?.x == null) return; seen = true; if (detect.current(a.x, a.y, a.z, e.timeStamp)) setN(c => c + 1) }
    addEventListener('devicemotion', move)
    const check = setTimeout(() => !seen && setMsg('No motion sensor found. Try this on your phone.'), 2000)
    return () => { removeEventListener('devicemotion', move); clearTimeout(check) }
  }, [on])
  async function start() {
    setMsg('')
    if (typeof DeviceMotionEvent?.requestPermission === 'function' && await DeviceMotionEvent.requestPermission() !== 'granted') return setMsg('Motion access was not allowed.')
    setOn(true)
  }
  async function finish() {
    setOn(false)
    if (n) await save(user, 'exercise', { name: 'Walk', other: '', km: +(n * .00075).toFixed(2), minutes: 0, date: today() })
    setN(0)
  }
  return <section><h2>Step counter</h2><strong className="big">{n} steps</strong><small>About {(n * .00075).toFixed(2)} km. Keep the app open. This is an estimate.</small>
    {msg && <small className="err">{msg}</small>}<button className="add" onClick={() => on ? setOn(false) : start()}>{on ? 'Pause' : 'Start counting'}</button>{n > 0 && <button onClick={finish}>Save as walk</button>}</section>
}
export function FitImport({ user }) {
  const [msg, setMsg] = useState('')
  async function read(e) {
    const file = e.target.files[0]
    if (!file || file.size > 1e6) return setMsg('Choose a CSV under 1 MB.')
    let ok = 0, bad = 0
    for (const line of (await file.text()).split(/\r?\n/).slice(1).filter(Boolean)) {
      const [date, name, km, minutes] = line.split(',').map(x => x.replaceAll('"', '').trim())
      if (/^\d{4}-\d\d-\d\d$/.test(date) && name && !unsafe(name) && +km >= 0 && +km <= 1000 && +minutes >= 0 && +minutes <= 1440) { await save(user, 'exercise', { name: 'Other', other: name.slice(0, 100), km: +km, minutes: +minutes, date }); ok++ } else bad++
    }
    setMsg(`${ok} imported, ${bad} skipped.`)
  }
  return <section><h2>Watch or fitness app data</h2><label>CSV: date, activity, km, minutes<input type="file" accept=".csv" onChange={read} /></label><small role="status">{msg || 'GPX tracks go in Import above.'}</small></section>
}
export function SmartSettings({ user }) {
  const [, refresh] = useState(0), [msg, setMsg] = useState('')
  const flip = k => { if (localStorage[k]) delete localStorage[k]; else localStorage[k] = '1'; refresh(x => x + 1) }
  async function biometric() {
    if (localStorage.bio) return flip('bio')
    if (!localStorage.pin) return setMsg('Set an app lock PIN first, as a backup.')
    try {
      const c = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'LifeHub' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'lifehub', displayName: 'LifeHub' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' } } })
      localStorage.bio = btoa(String.fromCharCode(...new Uint8Array(c.rawId))); setMsg('Face or fingerprint unlock is on.'); refresh(x => x + 1)
    } catch { setMsg('This device could not set it up.') }
  }
  return <section><h2>Smart features</h2>
    <label className="check"><input type="checkbox" checked={!!localStorage.aiOn} disabled={user === 'local'} onChange={() => flip('aiOn')} />Use AI (sends what you type and money totals to an AI service)</label>
    <label className="check"><input type="checkbox" checked={!localStorage.predictOff} onChange={() => flip('predictOff')} />Show smart hints</label>
    <label className="check"><input type="checkbox" checked={!localStorage.stepsOff} onChange={() => flip('stepsOff')} />Show step counter</label>
    <button className="soft" onClick={biometric}>{localStorage.bio ? 'Turn off' : 'Turn on'} face or fingerprint unlock</button><small role="status">{msg}</small></section>
}
export async function unlock() {
  try { return !!await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: Uint8Array.from(atob(localStorage.bio), c => c.charCodeAt(0)) }], userVerification: 'required' } }) } catch { return false }
}
