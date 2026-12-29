import ChartCard from './ChartCard.jsx'
import { useEffect, useState } from 'react'
import { save } from '../../infrastructure/database.js'
import { today } from '../../domain/format.js'
import { tripStats, duration } from '../../domain/route.js'
import { fieldError } from '../../domain/validation.js'

const here = () => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(p => ok([p.coords.latitude, p.coords.longitude]), () => no(Error('Allow location access to use your position.')), { enableHighAccuracy: true, timeout: 10000 }))
const Frame = ({ title, src }) => <iframe className="map" title={title} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />

export function CurrentMap() {
  const [at, setAt] = useState(), [msg, setMsg] = useState('Finding you…')
  const find = () => here().then(p => { setAt(p); setMsg('') }).catch(e => setMsg(e.message))
  useEffect(() => { find() }, [])
  return <section className="wide"><div className="row"><h2>Where you are</h2><button className="soft" onClick={find}>Refresh</button></div>
    {!navigator.onLine ? <small>The map needs an internet connection.</small> : at ? <Frame title="Your current location" src={`https://www.google.com/maps?q=${at[0]},${at[1]}&z=16&output=embed`} /> : <small>{msg}</small>}</section>
}
const OSM = 'https://nominatim.openstreetmap.org/'
async function search(query) {
  const [hit] = await (await fetch(OSM + 'search?format=json&limit=1&' + query)).json()
  return hit && { at: [+hit.lat, +hit.lon], label: hit.display_name.split(',').slice(0, 2).join(',') }
}
async function locate(text) {
  const hit = await search('countrycodes=ph&q=' + encodeURIComponent(text))
  if (!hit) throw Error(`Could not find "${text}". Add the city name.`)
  return hit
}
async function nearest(kind, [lat, lon]) {
  const hit = await search(`q=${kind}&bounded=1&viewbox=${lon - .03},${lat + .03},${lon + .03},${lat - .03}`)
  if (!hit) throw Error(`No ${kind} found near you.`)
  return hit
}
const NEAR = ['park', 'mall', 'hospital', 'school', 'gym']
export function PlaceRoute({ user, of }) {
  const [from, setFrom] = useState('me'), [to, setTo] = useState(''), [fromText, setFromText] = useState(''), [toText, setToText] = useState('')
  const [me, setMe] = useState(), [where, setWhere] = useState('Detecting your location…'), [mode, setMode] = useState('walk')
  const [trip, setTrip] = useState(), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const saved = [...new Set(of('trip').flatMap(t => t.data.name.split(' to ')))].filter(p => p !== 'My location').slice(0, 10)
  async function detect() {
    try {
      const p = await here(); setMe(p); setWhere('My location')
      const r = await (await fetch(`${OSM}reverse?format=json&zoom=16&lat=${p[0]}&lon=${p[1]}`)).json()
      if (r.display_name) setWhere(r.display_name.split(',').slice(0, 2).join(','))
    } catch (e) { setWhere(e.message === 'Failed to fetch' ? 'My location' : 'Location not allowed') }
  }
  useEffect(() => { detect() }, [])
  const bad = v => v && fieldError('name', 'Place', 'text', v)
  const invalid = !to || (from === 'others' && (!fromText.trim() || bad(fromText))) || (to === 'others' && (!toText.trim() || bad(toText)))
  async function find(e) {
    e.preventDefault()
    if (invalid) return
    setBusy(true); setMsg(''); setTrip()
    try {
      const mine = from === 'me' || to.startsWith('near:') ? me || await here() : null
      const a = from === 'me' ? { at: mine, label: 'My location' } : await locate(from === 'others' ? fromText : from)
      const b = to.startsWith('near:') ? await nearest(to.slice(5), a.at) : await locate(to === 'others' ? toText : to)
      const r = await fetch(`https://routing.openstreetmap.de/routed-${mode === 'cycle' ? 'bike' : 'foot'}/route/v1/driving/${a.at[1]},${a.at[0]};${b.at[1]},${b.at[0]}?overview=false`)
      const route = (await r.json()).routes?.[0]
      if (!route) throw Error('No route found between these places.')
      setTrip({ a: a.at, b: b.at, mode, name: `${a.label} to ${b.label}`.slice(0, 100), ...tripStats(route.distance, mode) })
    } catch (x) { setMsg(x.message === 'Failed to fetch' ? 'You need internet to find a route.' : x.message) }
    setBusy(false)
  }
  const { a, b, mode: m, ...data } = trip || {}
  const other = (label, value, set) => <label><span>{label} <b className="req">*</b></span><input maxLength={100} placeholder="Place and city" value={value} onChange={e => set(e.target.value)} />{bad(value) && <span className="err">{bad(value)}</span>}</label>
  const places = saved.map(p => <option key={p} value={p}>{p}</option>)
  return <>
    <form id="place-form" onSubmit={find}><h2>Place to place</h2>
      <div className="row"><small>You are at: {where}</small><button type="button" className="soft" onClick={detect}>Detect</button></div>
      <label>From<select value={from} onChange={e => setFrom(e.target.value)}><option value="me">My current location</option>{places}<option value="others">Others</option></select></label>
      {from === 'others' && other('Type the starting place', fromText, setFromText)}
      <label><span>To <b className="req">*</b></span><select value={to} onChange={e => setTo(e.target.value)}><option value="">Choose a place</option>{NEAR.map(k => <option key={k} value={'near:' + k}>Nearest {k}</option>)}{places}<option value="others">Others</option></select></label>
      {to === 'others' && other('Type the destination', toText, setToText)}
      <label>How<select value={mode} onChange={e => setMode(e.target.value)}><option value="walk">Walk</option><option value="run">Run</option><option value="cycle">Cycle</option></select></label>
      {msg && <div className="err" role="alert">{msg}</div>}
      <button className="add" disabled={busy || invalid}>{busy ? 'Finding…' : 'Calculate'}</button></form>
    {trip && <section><div className="stats"><div>Distance<b>{trip.km} km</b></div><div>Time<b>{duration(trip.minutes)}</b></div>{m !== 'cycle' && <div>Steps<b>{trip.steps.toLocaleString()}</b></div>}</div>
      <Frame title="Route" src={`https://www.google.com/maps?saddr=${a}&daddr=${b}&dirflg=w&output=embed`} />
      <small>{data.name}. Estimates from average speed and stride.</small>
      <button onClick={async () => { await save(user, 'trip', { ...data, date: today() }); setTrip() }}>Save trip</button></section>}
    <section><div className="row"><h2>Saved trips</h2><button className="add" onClick={() => document.getElementById('place-form').scrollIntoView({ behavior: 'smooth' })}>+ Add</button></div>{!of('trip').length && <div className="empty">No data yet.</div>}
      {of('trip').map(t => <div key={t.id} className="row item"><span><strong>{t.data.name}</strong><br /><small>{t.data.km} km, {duration(t.data.minutes)}, {t.data.date}</small></span>
        <button className="soft" onClick={() => confirm('Remove this trip?') && save(user, 'trip', t.data, t.id, true)}>Remove</button></div>)}</section>
  </>
}
export function ExerciseChart({ of }) {
  const [days, setDays] = useState(7), [type, setType] = useState('All'), [unit, setUnit] = useState('km')
  const list = [...of('exercise').map(e => ({ ...e.data, type: e.data.name === 'Other' ? e.data.other || 'Other' : e.data.name })), ...of('trip').map(t => ({ ...t.data, type: 'Trip' }))]
  const dates = Array.from({ length: days }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (days - 1 - i)); return d.toLocaleDateString('en-CA') })
  const values = dates.map(d => +list.filter(e => e.date === d && (type === 'All' || e.type === type)).reduce((n, e) => n + (e[unit] || 0), 0).toFixed(2))
  const max = Math.max(1, ...values)
  const total = +values.reduce((a, b) => a + b, 0).toFixed(2), label = unit === 'km' ? 'km' : 'minutes'
  return <>
    <ChartCard wide title="Activity" action={<button className="add" onClick={() => dispatchEvent(new Event('add:exercise'))}>+ Add</button>}
      bars={values.map((v, i) => ({ x: dates[i].slice(8), value: v, color: '#2F6FD6' }))} legend={[{ color: '#2F6FD6', label: (type === 'All' ? 'All activities' : type) + ', total', value: total + ' ' + label }]}>
      <div className="filters">
      <label>Days<select value={days} onChange={e => setDays(+e.target.value)}><option>7</option><option>14</option><option>30</option></select></label>
      <label>Activity<select value={type} onChange={e => setType(e.target.value)}>{['All', ...new Set(list.map(e => e.type))].map(t => <option key={t}>{t}</option>)}</select></label>
      <label>Show<select value={unit} onChange={e => setUnit(e.target.value)}><option value="km">Distance</option><option value="minutes">Minutes</option></select></label></div>
    </ChartCard>
  </>
}
