import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, supabase, save, sync, pending, wipe, recoveryKey, setRecoveryKey } from './data.js'
import { List, Pin, setPin, Bar, Snail, today, peso } from './ui.jsx'
import Run from './Run.jsx'
import { Guide, Celebrate, Charts, TaskLine, restore, cheer } from './more.jsx'
import { unsafe } from './validate.js'
import { Month, Insights, Moods, Focus, Importer, OfflineMap, enablePush } from './extras.jsx'
const ICONS = { Overview: 'M3 11l9-8 9 8M5 10v10h14V10', Funds: 'M3 7h18v12H3zM3 11h18M16 15h2', Planner: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', Habits: 'M4 12l5 5L20 6', Wellness: 'M12 20C5 15 3 11 4 8c2-4 6-3 8 0 2-3 6-4 8 0 1 3-1 7-8 12z' }
export default function Home({ user, signIn }) {
  const all = useLiveQuery(() => db.records.where('user_id').equals(user).toArray(), [user]) || []
  const logs = useLiveQuery(() => db.logs.where('user_id').equals(user).toArray(), [user]) || []
  const waiting = useLiveQuery(() => pending(user), [user]) || 0
  const [tab, setTab] = useState('Overview'), [err, setErr] = useState(''), [day, setDay] = useState(today()), [q, setQ] = useState(''), [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const [picked, setSub] = useState({})
  let view
  const seg = names => { view = names.includes(picked[tab]) ? picked[tab] : names[0]; return <div className="seg">{names.map(n => <button key={n} aria-pressed={view === n} className={view === n ? 'on' : ''} onClick={() => setSub({ ...picked, [tab]: n })}>{n}</button>)}</div> }
  useEffect(() => { scrollTo(0, 0) }, [tab])
  const go = () => sync(user).then(() => setErr('')).catch(e => setErr(e.message))
  useEffect(() => { go() }, [user, waiting])
  useEffect(() => { addEventListener('online', go); return () => removeEventListener('online', go) }, [user])
  useEffect(() => { document.documentElement.dataset.theme = localStorage.theme = theme }, [theme])
  const [off, setOff] = useState(() => JSON.parse(localStorage.autoOff || '{}'))
  const SOURCES = ['exercise', 'meal', 'tx', 'task', 'habit', 'sleep']
  const of = t => all.filter(r => r.type === t && !r.deleted).sort((a, b) => String(b.data.date || '').localeCompare(String(a.data.date || '')))
  const tx = of('tx'), month = today().slice(0, 7), accounts = of('account')
  const spent = c => tx.filter(t => t.data.kind === 'expense' && t.data.date.startsWith(month) && (!c || t.data.category === c)).reduce((n, t) => n + t.data.amount, 0)
  const limit = of('budget').reduce((n, b) => n + b.data.amount, 0)
  const balance = accounts.reduce((n, a) => n + a.data.opening, 0) + tx.reduce((n, t) => n + (t.data.kind === 'income' ? t.data.amount : t.data.kind === 'expense' ? -t.data.amount : 0), 0)
  const accountBalance = id => tx.reduce((n, { data: d }) => n + (d.account === id ? (d.kind === 'income' ? d.amount : -d.amount) : d.kind === 'transfer' && d.to === id ? d.amount : 0), accounts.find(a => a.id === id).data.opening)
  const km = of('exercise').filter(e => (new Date(today()) - new Date(e.data.date)) < 7 * 864e5).reduce((n, e) => n + e.data.km, 0)
  const due = [...of('bill'), ...of('task').filter(t => !t.data.done)].filter(x => x.data.date <= today())
  const trail = d => [
    ...(off.exercise ? [] : of('exercise').filter(x => x.data.date === d).map(x => `${x.data.name}, ${x.data.km} km, ${x.data.minutes} min`)),
    ...(off.meal ? [] : of('meal').filter(x => x.data.date === d).map(x => `Ate ${x.data.name}`)),
    ...(off.tx ? [] : tx.filter(x => x.data.date === d && x.data.kind === 'expense').map(x => `Spent ${peso(x.data.amount)} on ${x.data.other || x.data.category}`)),
    ...(off.task ? [] : of('task').filter(x => x.data.done === d).map(x => `Finished ${x.data.name}`)),
    ...(off.habit ? [] : of('habit').filter(x => x.data.days?.includes(d)).map(x => `Habit done: ${x.data.name}`)),
    ...(off.sleep ? [] : of('sleep').filter(x => x.data.date === d).map(x => `Slept ${x.data.hours} hours`)),
  ]
  const L = (type, line, props) => <List user={user} type={type} items={of(type)} accounts={accounts} line={line} {...props} />
  const named = i => <><strong>{i.data.name}</strong> {i.data.date}</>
  async function payBill(b) {
    await save(user, 'tx', { kind: 'expense', amount: b.data.amount, category: 'Bills', note: b.data.name, date: today(), account: '' })
    if (b.data.repeat !== 'monthly') return save(user, 'bill', b.data, b.id, true)
    const [y, m, d] = b.data.date.split('-').map(Number), last = new Date(y, m + 1, 0).getDate()
    save(user, 'bill', { ...b.data, date: new Date(y, m, Math.min(d, last)).toLocaleDateString('en-CA') }, b.id)
  }
  function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click() }
  async function signOut() {
    await go()
    if ((await pending(user)) && !confirm('Some changes are not synced and will be lost. Continue?')) return
    if (!confirm('Did you save your recovery key? You need it to read private entries on another device.')) return
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (!error) await wipe(user)
  }
  const hits = q && !unsafe(q) && all.filter(r => !r.deleted && r.type !== 'diary' && Object.values(r.data).join(' ').toLowerCase().includes(q.toLowerCase()))
  return <><Guide /><Celebrate /><main>
    <div className="row"><h1>{tab}</h1><span><button className="soft" aria-label="Switch light or dark mode" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? 'Dark' : 'Light'}</button> <button className="soft" onClick={() => setTab('Settings')}>Settings</button></span></div>
    <small role="status">{user === 'local' ? 'Saved on this phone' : err || (waiting ? `${waiting} waiting to sync` : 'Synced')}</small>
    {tab === 'Overview' && <>
      <section className="hero"><div>{limit ? 'Available budget' : 'Spent this month'}</div><strong>{peso(limit ? limit - spent() : spent())}</strong>{limit ? <><Bar p={spent() / limit * 100} /><div>{peso(spent())} of {peso(limit)} used</div></> : <div>Add a budget in Funds, under Plans.</div>}</section>
      <div className="stats"><div>Distance, 7 days<b>{km.toFixed(1)} km</b></div><div>Due now<b>{due.length}</b></div><div>Habits today<b>{of('habit').filter(x => x.data.days?.includes(today())).length} of {of('habit').length}</b></div><div>Open tasks<b>{of('task').filter(x => !x.data.done).length}</b></div></div>
      <div className="actions"><button className="add" onClick={() => setTab('Funds')}>Add money</button><button onClick={() => setTab('Planner')}>Add task</button><button onClick={() => setTab('Insights')}>Insights</button></div>
      <section><h2>Due now</h2>{due.length ? due.map(x => <div key={x.id}>{named(x)}</div>) : <small>Nothing due. You are on track.</small>}</section>
      <section><h2>Today’s trail</h2>{trail(today()).map((x, i) => <div key={i} className="dot">{x}</div>)}{!trail(today()).length && <div className="empty"><Snail />What you log today shows up here.</div>}</section>
      <section><label>Search<input value={q} placeholder="Bill, task or note" maxLength={100} onChange={e => setQ(e.target.value)} />{unsafe(q) && <span className="err">Code or database commands are not allowed.</span>}</label>{hits && hits.map(x => <div key={x.id}>{x.type}: {x.data.name || x.data.note || x.data.category}</div>)}{hits && !hits.length && <small>No matches.</small>}</section></>}
    {tab === 'Insights' && <Insights of={of} />}
    {tab === 'Overview' && <button className="soft" onClick={() => setTab('Insights')}>Insights and weekly review</button>}
    {tab === 'Funds' && <>
      <section className="hero"><div>Total balance</div><strong>{peso(balance)}</strong><div>Spent this month: {peso(spent())}</div></section>
      {seg(['Entries', 'Accounts', 'Plans', 'Charts'])}
      {view === 'Charts' && <Charts tx={tx} accounts={accounts} />}
      {view === 'Entries' && L('tx', i => <div className="row"><span><strong>{i.data.other || i.data.category}</strong><br /><small>{i.data.kind}, {i.data.date}</small></span><strong>{peso(i.data.amount)}</strong></div>)}
      {view === 'Accounts' && <>{L('account', i => <div className="row"><strong>{i.data.name}</strong><span>{peso(accountBalance(i.id))}</span></div>)}
        {L('loan', i => <><strong>{i.data.name}</strong> {i.data.kind}, {peso(i.data.amount - i.data.paid)} left<Bar p={i.data.paid / i.data.amount * 100} /></>)}</>}
      {view === 'Plans' && <>{L('budget', i => <>{i.data.category}: {peso(spent(i.data.category))} of {peso(i.data.amount)}<Bar p={spent(i.data.category) / i.data.amount * 100} />{spent(i.data.category) >= .8 * i.data.amount && <span className="err">Over 80% used</span>}</>)}
        {L('bill', i => <>{named(i)}, {peso(i.data.amount)}</>, { extra: i => <button onClick={() => confirm('Record payment?') && payBill(i)}>Paid</button> })}
        {L('goal', i => <>{named(i)}: {i.data.done} of {i.data.target}<Bar p={i.data.done / i.data.target * 100} /></>)}</>}</>}
    {tab === 'Planner' && <>
      <Month value={day} pick={setDay} marks={new Set([...of('task'), ...of('bill')].map(x => x.data.date))} />
      <section>{[...of('task'), ...of('bill')].filter(x => x.data.date === day).map(x => <div key={x.id}>{x.data.name}</div>)}</section>
      <Focus />
      {L('task', i => <TaskLine user={user} task={i} />)}
      {L('note', i => <><strong>{i.data.name}</strong><p>{i.data.text}</p></>)}</>}
    {tab === 'Habits' && <div className="stats"><div>Done today<b>{of('habit').filter(x => x.data.days?.includes(today())).length}</b></div><div>Habits<b>{of('habit').length}</b></div></div>}
    {tab === 'Habits' && L('habit', i => { const days = i.data.days || [], on = days.includes(today())
      return <label className="check"><input type="checkbox" checked={on} onChange={() => { if (!on) cheer(); save(user, 'habit', { ...i.data, days: on ? days.filter(d => d !== today()) : [...days, today()] }, i.id) }} />{i.data.name}: done {days.filter(d => d.startsWith(month)).length} days this month</label> })}
    {tab === 'Wellness' && <>
      <section className="hero"><div className="breathe"><Snail /></div><div>Breathe in for 4, out for 6.</div><button className="add" onClick={() => setTab('Diary')}>Open diary</button></section>
      {seg(['Today', 'Exercise', 'Health'])}
      {view === 'Today' && <>{L('meal', named)}{L('sleep', i => <>{i.data.hours} hours, {i.data.date}</>)}{L('water', i => <>{i.data.glasses} glasses, {i.data.date}</>)}<Moods items={of('diary')} /></>}
      {view === 'Exercise' && <><Run user={user} />{L('exercise', i => <>{i.data.name}, {i.data.km} km, {i.data.minutes} min, {i.data.date}</>)}<OfflineMap route={of('exercise').find(e => e.data.route)?.data.route} /></>}
      {view === 'Health' && <>{L('med', named)}{L('birthday', named)}
        <section><h2>Need to talk?</h2><div>In immediate danger, call <a href="tel:911">911</a>. NCMH Crisis Hotline:</div>
          {['1553', '1800-1888-1553', '0917-899-8727', '0966-351-4518', '0919-057-1553'].map(n => <a key={n} href={'tel:' + n.replaceAll('-', '')}>{n}</a>)}</section></>}</>}
    {tab === 'Diary' && <Pin name="diaryPin"><>
      <Month value={day} pick={d => d <= today() && setDay(d)} marks={new Set(of('diary').map(x => x.data.date))} />
      <section><h2>{day}</h2>{trail(day).map((x, i) => <div key={i} className="dot">{x}</div>)}</section>
      {L('diary', i => <><strong>{i.data.date}, {i.data.mood}</strong><p>{i.data.good}</p><p>{i.data.text}</p></>)}</></Pin>}
    {tab === 'Settings' && <>
      <section><h2>Added to diary automatically</h2>{SOURCES.map(k => <label key={k} className="check"><input type="checkbox" checked={!off[k]} onChange={() => { const n = { ...off, [k]: !off[k] }; setOff(n); localStorage.autoOff = JSON.stringify(n) }} />{k === 'tx' ? 'purchases' : k}</label>)}
        {user !== 'local' && <button onClick={() => enablePush(user)}>Turn on notifications</button>}</section>
      <Importer user={user} />
      <section><h2>Restore a backup</h2><label>LifeHub export file<input type="file" accept=".json" onChange={async e => { try { alert(await restore(user, e.target.files[0])) } catch (x) { alert(x.message) } }} /></label></section>
      {user !== 'local' && <section><h2>Passkey</h2><small>Sign in with your fingerprint or face next time.</small><button onClick={async () => { const { error } = await supabase.auth.registerPasskey(); alert(error ? error.message : 'Passkey added.') }}>Add a passkey</button></section>}
      <section><button className="soft" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>Use {theme === 'light' ? 'dark' : 'light'} mode</button>
        <button className="soft" onClick={() => setPin('pin')}>Set app lock PIN</button><button className="soft" onClick={() => setPin('diaryPin')}>Set diary PIN</button>
        <button className="soft" onClick={() => download('lifehub.json', JSON.stringify(all.filter(r => !r.deleted), null, 2))}>Export my data</button>
        {user === 'local' ? <button onClick={signIn}>Sign in to sync</button> : <>
          <button className="soft" onClick={() => prompt('Copy your recovery key and keep it safe', recoveryKey(user))}>Show recovery key</button>
          <button className="soft" onClick={() => { const v = prompt('Paste your recovery key'); if (v) try { setRecoveryKey(user, v); go() } catch { alert('That key is not valid.') } }}>Enter recovery key</button>
          <button onClick={signOut}>Sign out</button>
          <button className="soft" onClick={async () => { if (prompt('Type DELETE to remove your account and all data') !== 'DELETE') return
            const { error } = await supabase.rpc('delete_me'); if (error) return alert(error.message)
            await wipe(user); delete localStorage.uid; await supabase.auth.signOut({ scope: 'local' }) }}>Delete account</button></>}</section>
      <section><h2>Activity log</h2>{[...logs].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30).map(l => <div key={l.id}>{l.detail}, {new Date(l.at).toLocaleString()}</div>)}</section></>}
  </main>
  <nav aria-label="Main">{Object.entries(ICONS).map(([t, d]) => <button key={t} aria-current={tab === t ? 'page' : undefined} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{t}</button>)}</nav></>
}
