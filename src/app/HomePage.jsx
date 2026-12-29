import { useLiveQuery } from 'dexie-react-hooks'
import {
  db,
  pending,
  sync,
  save,
  supabase,
  wipe,
  recoveryKey,
  setRecoveryKey,
} from '../infrastructure/database.js'
import { useState, useEffect, useRef } from 'react'
import { today, peso } from '../domain/format.js'
import { List } from '../shared/ui/List.jsx'
import { unsafe, fieldError } from '../domain/validation.js'
import { Guide } from '../shared/ui/Guide.jsx'
import { Celebrate } from '../shared/ui/Celebrate.jsx'
import { ProfileSync } from '../features/settings/ProfileSync.jsx'
import { ThemeToggle } from '../shared/ui/ThemeToggle.jsx'
import { Avatar } from '../shared/ui/Avatar.jsx'
import { Dashboard } from '../features/overview/Dashboard.jsx'
import { Statistics } from '../features/overview/Statistics.jsx'
import { Assistant } from '../features/overview/Assistant.jsx'
import { Predictions } from '../features/overview/Predictions.jsx'
import { Performance } from '../features/overview/Performance.jsx'
import { Insights } from '../features/overview/Insights.jsx'
import { MonthlyReport } from '../features/overview/MonthlyReport.jsx'
import { ChartBoard } from '../features/funds/ChartBoard.jsx'
import { ReceiptScan } from '../features/funds/ReceiptScan.jsx'
import { Bar } from '../shared/ui/Bar.jsx'
import { MoneyMore } from '../features/funds/MoneyMore.jsx'
import { Payday } from '../features/funds/Payday.jsx'
import { GoalTip } from '../features/funds/GoalTip.jsx'
import { PlannerBoard } from '../features/planner/PlannerBoard.jsx'
import { PlanMore } from '../features/planner/PlanMore.jsx'
import { HabitBoard } from '../features/habits/HabitBoard.jsx'
import { HabitIdeas } from '../features/habits/HabitIdeas.jsx'
import { Snail } from '../shared/ui/Snail.jsx'
import { CurrentMap } from '../features/wellness/CurrentMap.jsx'
import { PlaceRoute } from '../features/wellness/PlaceRoute.jsx'
import { ExerciseChart } from '../features/wellness/ExerciseChart.jsx'
import { Run } from '../features/wellness/Run.jsx'
import { Steps } from '../features/wellness/Steps.jsx'
import { OfflineMap } from '../features/wellness/OfflineMap.jsx'
import { HealthMore } from '../features/wellness/HealthMore.jsx'
import { ContactLine } from '../features/settings/ContactLine.jsx'
import { ProfileCard } from '../features/settings/ProfileCard.jsx'
import { SettingsMore } from '../features/settings/SettingsMore.jsx'
import { Reminders } from '../features/settings/Reminders.jsx'
import { Language } from '../features/settings/Language.jsx'
import { SmartSettings } from '../features/settings/SmartSettings.jsx'
import { FitImport } from '../features/wellness/FitImport.jsx'
import { Preferences } from '../features/settings/Preferences.jsx'
import { Importer } from '../features/settings/Importer.jsx'
import { nextMonth } from '../domain/insights.js'
import { TYPES } from '../domain/recordTypes.js'

export const ABOUT = {
  Overview: 'Your day at a glance.',
  Funds: 'Track money in and out.',
  Planner: 'Plan your days ahead.',
  Habits: 'Small steps, every day.',
  Wellness: 'Move and look after yourself.',
  Settings: 'Your profile and preferences.',
  Statistics: 'See how your week went.',
  Insights: 'Patterns from your data.',
}

export const ICONS = {
  Overview: 'M3 11l9-8 9 8M5 10v10h14V10',
  Funds: 'M3 7h18v12H3zM3 11h18M16 15h2',
  Planner: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  Habits: 'M4 12l5 5L20 6',
  Wellness: 'M12 20C5 15 3 11 4 8c2-4 6-3 8 0 2-3 6-4 8 0 1 3-1 7-8 12z',
}

export function Home({ user, signIn }) {
  const all = useLiveQuery(() => db.records.where('user_id').equals(user).toArray(), [user]) || []
  const logs = useLiveQuery(() => db.logs.where('user_id').equals(user).toArray(), [user]) || []
  const waiting = useLiveQuery(() => pending(user), [user]) || 0
  const [tab, setTab] = useState(
      { funds: 'Funds', task: 'Planner' }[new URLSearchParams(location.search).get('go')] ||
        'Overview',
    ),
    [err, setErr] = useState(''),
    [day, setDay] = useState(today()),
    [q, setQ] = useState(''),
    [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const [hidden, setHidden] = useState(() => JSON.parse(localStorage.hidden || '[]'))
  const [picked, setSub] = useState({})
  let view
  const seg = (names) => {
    view = names.includes(picked[tab]) ? picked[tab] : names[0]
    return (
      <div className="seg">
        {names.map((n) => (
          <button
            key={n}
            aria-pressed={view === n}
            className={view === n ? 'on' : ''}
            onClick={() => setSub({ ...picked, [tab]: n })}
          >
            {n}
          </button>
        ))}
      </div>
    )
  }
  useEffect(() => {
    scrollTo(0, 0)
  }, [tab])
  useEffect(() => {
    const f = () => setTheme(document.documentElement.dataset.theme)
    addEventListener('theme', f)
    return () => removeEventListener('theme', f)
  }, [])
  const go = () =>
    sync(user)
      .then(() => setErr(''))
      .catch((e) => setErr(e.message))
  useEffect(() => {
    go()
  }, [user, waiting])
  useEffect(() => {
    addEventListener('online', go)
    return () => removeEventListener('online', go)
  }, [user])
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.theme = theme
  }, [theme])
  const [off, setOff] = useState(() => JSON.parse(localStorage.autoOff || '{}'))
  const SOURCES = ['exercise', 'meal', 'tx', 'task', 'habit', 'sleep']
  const of = (t) =>
    all
      .filter((r) => r.type === t && !r.deleted)
      .sort((a, b) => String(b.data.date || '').localeCompare(String(a.data.date || '')))
  const tx = of('tx'),
    month = today().slice(0, 7),
    accounts = of('account')
  const spent = (c) =>
    tx
      .filter(
        (t) =>
          t.data.kind === 'expense' &&
          t.data.date.startsWith(month) &&
          (!c || t.data.category === c),
      )
      .reduce((n, t) => n + t.data.amount, 0)
  const limit = of('budget').reduce((n, b) => n + b.data.amount, 0)
  const balance =
    accounts.reduce((n, a) => n + a.data.opening, 0) +
    tx.reduce(
      (n, t) =>
        n +
        (t.data.kind === 'income' ? t.data.amount : t.data.kind === 'expense' ? -t.data.amount : 0),
      0,
    )
  const accountBalance = (id) =>
    tx.reduce(
      (n, { data: d }) =>
        n +
        (d.account === id
          ? d.kind === 'income'
            ? d.amount
            : -d.amount
          : d.kind === 'transfer' && d.to === id
            ? d.amount
            : 0),
      accounts.find((a) => a.id === id).data.opening,
    )
  const km = of('exercise')
    .filter((e) => new Date(today()) - new Date(e.data.date) < 7 * 864e5)
    .reduce((n, e) => n + e.data.km, 0)
  const due = [...of('bill'), ...of('task').filter((t) => !t.data.done)].filter(
    (x) => x.data.date <= today(),
  )
  const trail = (d) => [
    ...(off.exercise
      ? []
      : of('exercise')
          .filter((x) => x.data.date === d)
          .map((x) => `${x.data.name}, ${x.data.km} km, ${x.data.minutes} min`)),
    ...(off.meal
      ? []
      : of('meal')
          .filter((x) => x.data.date === d)
          .map((x) => `Ate ${x.data.name}`)),
    ...(off.tx
      ? []
      : tx
          .filter((x) => x.data.date === d && x.data.kind === 'expense')
          .map((x) => `Spent ${peso(x.data.amount)} on ${x.data.other || x.data.category}`)),
    ...(off.task
      ? []
      : of('task')
          .filter((x) => x.data.done === d)
          .map((x) => `Finished ${x.data.name}`)),
    ...(off.habit
      ? []
      : of('habit')
          .filter((x) => x.data.days?.includes(d))
          .map((x) => `Habit done: ${x.data.name}`)),
    ...(off.sleep
      ? []
      : of('sleep')
          .filter((x) => x.data.date === d)
          .map((x) => `Slept ${x.data.hours} hours`)),
  ]
  const L = (type, line, props) => (
    <List user={user} type={type} items={of(type)} accounts={accounts} line={line} {...props} />
  )
  const named = (i) => (
    <>
      <strong>{i.data.name}</strong> {i.data.date}
    </>
  )
  async function payBill(b) {
    await save(user, 'tx', {
      kind: 'expense',
      amount: b.data.amount,
      category: 'Bills',
      note: b.data.name,
      date: today(),
      account: '',
    })
    if (b.data.repeat !== 'monthly') return save(user, 'bill', b.data, b.id, true)
    const [y, m, d] = b.data.date.split('-').map(Number),
      last = new Date(y, m + 1, 0).getDate()
    save(
      user,
      'bill',
      { ...b.data, date: new Date(y, m, Math.min(d, last)).toLocaleDateString('en-CA') },
      b.id,
    )
  }
  function download(name, text) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text]))
    a.download = name
    a.click()
  }
  async function signOut() {
    await go()
    if (
      (await pending(user)) &&
      !confirm('Some changes are not synced and will be lost. Continue?')
    )
      return
    if (
      !confirm(
        'Did you save your recovery key? You need it to read private entries on another device.',
      )
    )
      return
    if (
      localStorage.anon &&
      !confirm('This is a guest account. Signing out loses its data for good. Continue?')
    )
      return
    delete localStorage.anon
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (!error) {
      delete localStorage.avatar
      delete localStorage.profileName
      await wipe(user)
    }
  }
  const hits =
    q &&
    !unsafe(q) &&
    all.filter(
      (r) =>
        !r.deleted &&
        r.type !== 'diary' &&
        Object.values(r.data).join(' ').toLowerCase().includes(q.toLowerCase()),
    )
  return (
    <>
      <Guide />
      <Celebrate />
      <Automations user={user} of={of} />
      <ProfileSync user={user} of={of} />
      <main key={tab}>
        <div className="row">
          <div>
            <h1 className="page">{tab}</h1>
            <p className="tagline">{ABOUT[tab]}</p>
          </div>
          <div className="headbtns">
            <ThemeToggle />
            <button
              className="who"
              aria-label="Profile and settings"
              onClick={() => setTab('Settings')}
            >
              <Avatar />
            </button>
          </div>
        </div>
        <small role="status">
          {user === 'local'
            ? 'Saved on this phone'
            : err || (waiting ? `${waiting} waiting to sync` : 'Synced')}
        </small>
        {tab === 'Overview' && <Assistant user={user} of={of} />}
        {tab === 'Overview' && <Dashboard all={all} of={of} trail={trail} go={setTab} />}
        {tab === 'Overview' && (
          <button className="wide" onClick={() => setTab('Statistics')}>
            Open statistics and details
          </button>
        )}
        {tab === 'Statistics' && <Statistics of={of} go={setTab} />}
        {tab === 'Overview' && <Predictions of={of} />}
        {tab === 'Overview' && <Performance of={of} />}
        {tab === 'Overview' && <Insights of={of} />}
        {tab === 'Overview' && <MonthlyReport of={of} />}

        {tab === 'Funds' && (
          <>
            <section className="hero">
              <div>Total balance{balance < 0 ? ' (overspent)' : ''}</div>
              <strong>
                {balance < 0 ? ': ' : ''}
                {peso(Math.abs(balance))}
              </strong>
              <div>Spent this month: {peso(spent())}</div>
            </section>
            {seg(['Entries', 'Accounts', 'Plans'])}
            {view === 'Entries' && <ChartBoard tx={tx} accounts={accounts} />}

            {view === 'Entries' && <ReceiptScan user={user} />}
            {view === 'Entries' &&
              L('tx', (i) => (
                <div className="row">
                  <span>
                    <strong>{i.data.other || i.data.category}</strong>
                    <br />
                    <small>
                      {i.data.kind}, {i.data.date}
                    </small>
                  </span>
                  <strong>{peso(i.data.amount)}</strong>
                </div>
              ))}
            {view === 'Accounts' && (
              <>
                {L('account', (i) => (
                  <div className="row">
                    <span>
                      <strong>{i.data.name}</strong>
                      <br />
                      <small>{i.data.kind === 'Others' ? i.data.other : i.data.kind}</small>
                    </span>
                    <span>
                      {accountBalance(i.id) < 0 ? ': ' : ''}
                      {peso(Math.abs(accountBalance(i.id)))}
                    </span>
                  </div>
                ))}
                {L('loan', (i) => (
                  <>
                    <strong>{i.data.name}</strong> {i.data.kind},{' '}
                    {peso(i.data.amount - i.data.paid)} left
                    <Bar p={(i.data.paid / i.data.amount) * 100} />
                  </>
                ))}
              </>
            )}
            {view === 'Plans' && (
              <>
                <MoneyMore user={user} of={of} />
                <Payday of={of} />
                {L('budget', (i) => (
                  <>
                    {i.data.category}: {peso(spent(i.data.category))} of {peso(i.data.amount)}
                    <Bar p={(spent(i.data.category) / i.data.amount) * 100} />
                    {spent(i.data.category) >= 0.8 * i.data.amount && (
                      <span className="err">Over 80% used</span>
                    )}
                  </>
                ))}
                {L(
                  'bill',
                  (i) => (
                    <>
                      {named(i)}, {peso(i.data.amount)}
                    </>
                  ),
                  {
                    extra: (i) => (
                      <button onClick={() => confirm('Record payment?') && payBill(i)}>Paid</button>
                    ),
                  },
                )}
                {L('goal', (i) => (
                  <>
                    {named(i)}: {i.data.done} of {i.data.target}
                    <Bar p={(i.data.done / i.data.target) * 100} />
                    <GoalTip d={i.data} />
                  </>
                ))}
              </>
            )}
          </>
        )}
        {tab === 'Planner' && <PlannerBoard user={user} of={of} />}
        {tab === 'Planner' && <PlanMore user={user} of={of} />}
        {tab === 'Habits' && <HabitBoard user={user} of={of} />}
        {tab === 'Habits' && <HabitIdeas user={user} of={of} />}
        {tab === 'Wellness' && (
          <>
            <section className="hero">
              <div className="breathe">
                <Snail />
              </div>
              <div>Breathe in for 4, out for 6.</div>
            </section>
            {seg(['Exercise', 'Health'])}
            {view === 'Exercise' && (
              <>
                <CurrentMap />
                <PlaceRoute user={user} of={of} />
                <ExerciseChart of={of} />
                <Run user={user} />
                {!localStorage.stepsOff && <Steps user={user} />}
                {L('exercise', (i) => (
                  <>
                    {i.data.name === 'Other' ? i.data.other : i.data.name}, {i.data.km} km,{' '}
                    {i.data.minutes} min, {i.data.date}
                  </>
                ))}
                <OfflineMap route={of('exercise').find((e) => e.data.route)?.data.route} />
              </>
            )}
            {view === 'Health' && (
              <>
                <HealthMore user={user} of={of} />
                {L('sleep', (i) => (
                  <>
                    {i.data.hours} hours, {i.data.date}
                  </>
                ))}
                {L('water', (i) => (
                  <>
                    {i.data.glasses} glasses, {i.data.date}
                  </>
                ))}
                {L('meal', named)}
                {L('med', named)}
                {L('birthday', named)}
                {L('contact', (i) => (
                  <ContactLine item={i} />
                ))}
                <section>
                  <h2>Need to talk?</h2>
                  <div>
                    In immediate danger, call <a href="tel:911">911</a>. NCMH Crisis Hotline:
                  </div>
                  {[
                    '1553',
                    '1800-1888-1553',
                    '0917-899-8727',
                    '0966-351-4518',
                    '0919-057-1553',
                  ].map((n) => (
                    <a key={n} href={'tel:' + n.replaceAll('-', '')}>
                      {n}
                    </a>
                  ))}
                </section>
              </>
            )}
          </>
        )}
        {tab === 'Settings' && (
          <>
            <ProfileCard user={user} of={of} />
            <SettingsMore user={user} all={all} />
            <Reminders user={user} of={of} />
            <Language />
            <SmartSettings user={user} />
            <FitImport user={user} />
            <section>
              <h2>Shown in today’s trail</h2>
              {SOURCES.map((k) => (
                <label key={k} className="check">
                  <input
                    type="checkbox"
                    checked={!off[k]}
                    onChange={() => {
                      const n = { ...off, [k]: !off[k] }
                      setOff(n)
                      localStorage.autoOff = JSON.stringify(n)
                    }}
                  />
                  {k === 'tx' ? 'Purchases' : k[0].toUpperCase() + k.slice(1)}
                </label>
              ))}
              {user !== 'local' && (
                <button onClick={() => enablePush(user)}>Turn on notifications</button>
              )}
            </section>
            <Preferences of={of} hidden={hidden} setHidden={setHidden} />
            <Importer user={user} />
            <section>
              <h2>Restore a backup</h2>
              <label>
                LifeHub export file
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    try {
                      alert(await restore(user, e.target.files[0]))
                    } catch (x) {
                      alert(x.message)
                    }
                  }}
                />
              </label>
            </section>
            {user !== 'local' && (
              <section>
                <h2>Passkey</h2>
                <small>Sign in with your fingerprint or face next time.</small>
                <button
                  onClick={async () => {
                    const { error } = await supabase.auth.registerPasskey()
                    alert(error ? error.message : 'Passkey added.')
                  }}
                >
                  Add a passkey
                </button>
              </section>
            )}
            <section>
              <h2>Account and security</h2>
              <button
                className="soft"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              >
                Use {theme === 'light' ? 'dark' : 'light'} mode
              </button>
              <button className="soft" onClick={() => setPin('pin')}>
                Set app lock PIN
              </button>
              <button
                className="soft"
                onClick={() =>
                  download(
                    'lifehub.json',
                    JSON.stringify(
                      all.filter((r) => !r.deleted),
                      null,
                      2,
                    ),
                  )
                }
              >
                Export my data
              </button>
              {user === 'local' ? (
                <button onClick={signIn}>Sign in to sync</button>
              ) : (
                <>
                  <button
                    className="soft"
                    onClick={() =>
                      prompt('Copy your recovery key and keep it safe', recoveryKey(user))
                    }
                  >
                    Show recovery key
                  </button>
                  <button
                    className="soft"
                    onClick={() => {
                      const v = prompt('Paste your recovery key')
                      if (v)
                        try {
                          setRecoveryKey(user, v)
                          go()
                        } catch {
                          alert('That key is not valid.')
                        }
                    }}
                  >
                    Enter recovery key
                  </button>
                  <button onClick={signOut}>Sign out</button>
                  <button
                    className="soft"
                    onClick={async () => {
                      if (prompt('Type DELETE to remove your account and all data') !== 'DELETE')
                        return
                      const { error } = await supabase.rpc('delete_me')
                      if (error) return alert(error.message)
                      await wipe(user)
                      delete localStorage.uid
                      await supabase.auth.signOut({ scope: 'local' })
                    }}
                  >
                    Delete account
                  </button>
                </>
              )}
            </section>
            <section>
              <h2>Activity log</h2>
              {!logs.length && <div className="empty">No data yet.</div>}
              {[...logs]
                .sort((a, b) => b.at.localeCompare(a.at))
                .slice(0, 30)
                .map((l) => (
                  <div key={l.id}>
                    {l.detail}, {new Date(l.at).toLocaleString()}
                  </div>
                ))}
            </section>
          </>
        )}
      </main>
      <nav aria-label="Main">
        {Object.entries(ICONS)
          .filter(([t]) => !hidden.includes(t))
          .map(([t, d]) => (
            <button
              key={t}
              aria-current={tab === t ? 'page' : undefined}
              className={tab === t ? 'on' : ''}
              onClick={() => setTab(t)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={d} />
              </svg>
              {t}
            </button>
          ))}
      </nav>
    </>
  )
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
        if (!(await db.records.get(id))) await save(user, 'tx', { ...t.data, date }, id)
        await save(user, 'tx', { ...t.data, spawned: true }, t.id)
      }
      for (const m of of('meal')) {
        if (!m.data.cost) continue
        const id = await idFor('meal' + m.id)
        if (!(await db.records.get(id)))
          await save(
            user,
            'tx',
            {
              kind: 'expense',
              amount: m.data.cost,
              category: 'Food',
              note: m.data.name,
              date: m.data.date,
              account: '',
            },
            id,
          )
      }
    })().finally(() => {
      busy.current = false
    })
  })
  return null
}

export async function enablePush(user) {
  const key = import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!key || !('PushManager' in window))
    return alert('Push needs a VAPID key, and on iPhone the app must be on the Home Screen.')
  if ((await Notification.requestPermission()) !== 'granted') return
  const sub = await (
    await navigator.serviceWorker.ready
  ).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
  const { error } = await supabase
    .from('push_subs')
    .upsert({ endpoint: sub.endpoint, user_id: user, sub: sub.toJSON() })
  alert(error ? error.message : 'Notifications are on.')
}

export async function restore(user, file) {
  if (!file || file.size > 2e7) throw Error('Choose a backup under 20 MB.')
  const rows = JSON.parse(await file.text())
  if (!Array.isArray(rows)) throw Error('That is not a LifeHub backup.')
  // every value is checked again, since a file can be edited by hand
  const good = rows.filter(
    (r) =>
      r &&
      TYPES[r.type] &&
      r.data &&
      typeof r.data === 'object' &&
      TYPES[r.type][1].every(
        ([n, l, t]) =>
          t === 'photo' ||
          t === 'account' ||
          r.data[n] == null ||
          r.data[n] === '' ||
          !fieldError(
            n,
            l,
            t.startsWith('money') ? 'money0' : t,
            t.startsWith('money') ? r.data[n] / 100 : r.data[n],
          ),
      ),
  )
  const ids = {}
  for (const r of good) {
    const own = typeof r.id === 'string' && (await db.records.get(r.id))?.user_id === user
    ids[r.id] = own ? r.id : crypto.randomUUID()
  }
  for (const r of good) {
    const data = { ...r.data }
    for (const k of ['account', 'to']) if (ids[data[k]]) data[k] = ids[data[k]]
    if (data.photo && !String(data.photo).startsWith('data:image/jpeg;base64,')) delete data.photo
    await save(user, r.type, data, ids[r.id])
  }
  return `${good.length} restored, ${rows.length - good.length} skipped.`
}

export async function setPin(name) {
  const v = prompt('New 4-digit PIN (leave empty to turn off)')
  if (v === '') delete localStorage[name]
  else if (/^\d{4}$/.test(v || ''))
    localStorage[name] = [
      ...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))),
    ].join('.')
}

export async function idFor(text) {
  const h = [
    ...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))),
  ]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`
}
