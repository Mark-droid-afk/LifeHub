import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { PMTiles, Protocol, FileSource } from 'pmtiles'
import Dexie from 'dexie'
import { save, supabase } from '../../infrastructure/database.js'
import { unsafe } from '../../domain/validation.js'
import { today, peso, Snail } from './forms.jsx'

const iso = d => d.toLocaleDateString('en-CA')
export const back = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }
export function Month({ marks, value, pick }) {
  const [y, m] = value.split('-').map(Number), first = (new Date(y, m - 1, 1).getDay() + 6) % 7
  const go = n => pick(iso(new Date(y, m - 1 + n, 1)))
  return <section><div className="row"><button className="soft" aria-label="Previous month" onClick={() => go(-1)}>‹</button><h2>{new Date(y, m - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2><button className="soft" aria-label="Next month" onClick={() => go(1)}>›</button></div>
    <div className="month">{[...'MTWTFSS'].map((d, i) => <b key={i}>{d}</b>)}{Array.from({ length: first }, (_, i) => <span key={'x' + i} />)}
      {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => { const d = `${value.slice(0, 7)}-${String(i + 1).padStart(2, '0')}`
        return <button key={d} aria-label={d + (marks.has(d) ? ', has items' : '')} className={(d === value ? 'on ' : '') + (marks.has(d) ? 'mark' : '')} onClick={() => pick(d)}>{i + 1}</button> })}</div></section>
}
export function TrailChart({ title, points }) {
  if (!points.some(p => p.v)) return <section><h2>{title}</h2><div className="empty">No data yet.</div></section>
  const max = Math.max(1, ...points.map(p => p.v)), step = 280 / Math.max(1, points.length - 1)
  const xy = points.map((p, i) => [20 + i * step, 120 - p.v / max * 80]), line = xy.map(p => p.join(',')).join(' ')
  const [x, y] = xy.at(-1)
  return <section><h2>{title}</h2><svg className="cc-line" viewBox="0 0 340 145" role="img" aria-label={`${title}. ${points.map(p => `${p.l}: ${p.text}`).join(', ')}`}>
    {[40, 80, 120].map(g => <line key={g} x1="12" x2="328" y1={g} y2={g} />)}
    <polygon points={`20,120 ${line} ${x},120`} />
    <polyline points={line} />
    {xy.map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r="4" /><text x={a} y="140" textAnchor="middle">{points[i].l}</text></g>)}
    <g transform={`translate(${x - 14} ${y - 32})`}><Snail w={36} /></g></svg>
    <ul className="legend"><li><span style={{ background: '#3E9B5F' }} />{title}</li><li>Latest: <strong>{points.at(-1).text}</strong></li></ul></section>
}
export function Insights({ of }) {
  const tx = of('tx'), months = [5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n); return iso(d).slice(0, 7) })
  const sum = (m, k) => tx.filter(t => t.data.kind === k && t.data.date.startsWith(m)).reduce((a, t) => a + t.data.amount, 0)
  const now = months[5], cats = {}
  tx.filter(t => t.data.kind === 'expense' && t.data.date.startsWith(now)).forEach(t => cats[t.data.category] = (cats[t.data.category] || 0) + t.data.amount)
  const week = of('exercise').filter(e => e.data.date > back(7)), checks = of('habit').flatMap(h => h.data.days || []).filter(d => d > back(7)).length
  const habits = of('habit').length, moods = of('diary').filter(d => d.data.date > back(7)).map(d => d.data.mood)
  return <>
    <TrailChart title="Spending, last 6 months" points={months.map(m => ({ l: m.slice(5), v: sum(m, 'expense'), text: peso(sum(m, 'expense')) }))} />
    <section><h2>This month</h2><div>Income {peso(sum(now, 'income'))}</div><div>Expenses {peso(sum(now, 'expense'))}</div><div>Net {peso(sum(now, 'income') - sum(now, 'expense'))}</div>
      {Object.entries(cats).map(([c, v]) => <div key={c}>{c} {peso(v)}<div className="bar"><i style={{ width: v / sum(now, 'expense') * 100 + '%' }} /></div></div>)}</section>
    <section className="hero"><h2>Your week</h2><div>{week.reduce((a, e) => a + e.data.km, 0).toFixed(1)} km</div><div>{habits ? Math.round(checks / (habits * 7) * 100) : 0}% habit consistency</div>
      <strong>Focus: {!habits ? 'add one small habit' : checks < habits * 4 ? 'one habit, three days' : 'keep your pace'}</strong></section></>
}
const SCORE = { Awful: 1, Low: 2, Okay: 3, Good: 4, Great: 5 }
export function Moods({ items }) {
  const points = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = back(n), m = items.find(i => i.data.date === d)?.data.mood; return { l: d.slice(8), v: SCORE[m] || 0, text: m || 'none' } })
  return <TrailChart title="Mood, last 7 days" points={points} />
}
export function Focus() {
  const [left, setLeft] = useState(1500), [on, setOn] = useState(false)
  useEffect(() => { if (!on) return; const end = Date.now() + left * 1000; const t = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(s); if (!s) setOn(false) }, 500); return () => clearInterval(t) }, [on])
  return <section><h2>Focus timer</h2><strong className="big">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</strong><button onClick={() => setOn(!on)}>{on ? 'Pause' : 'Start'}</button><button className="soft" onClick={() => { setOn(false); setLeft(1500) }}>Reset</button></section>
}
function csvRows(text) {
  const rows = [[]]; let cell = '', quoted = false
  for (let i = 0; i < text.length; i++) { const c = text[i]
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') quoted = false; else cell += c }
    else if (c === '"') quoted = true; else if (c === ',') { rows.at(-1).push(cell); cell = '' }
    else if (c === '\n') { rows.at(-1).push(cell.replace(/\r$/, '')); rows.push([]); cell = '' } else cell += c }
  rows.at(-1).push(cell); return rows
}
export function Importer({ user }) {
  const [msg, setMsg] = useState('')
  async function csv(file) {
    if (!file || file.size > 1e6) return setMsg('Choose a CSV under 1 MB.')
    let ok = 0, bad = 0
    for (const [date, kind, amount, category, note = ''] of csvRows(await file.text()).slice(1)) {
      const a = Math.round(Number(amount) * 100)
      if (/^\d{4}-\d\d-\d\d$/.test(date) && ['income', 'expense'].includes(kind) && a > 0 && category && category.length <= 100 && !unsafe(category) && !unsafe(note)) { await save(user, 'tx', { date, kind, amount: a, category, note: note.slice(0, 100), account: '' }); ok++ } else if (date) bad++
    }
    setMsg(`${ok} imported, ${bad} skipped.`)
  }
  async function gpx(file) {
    if (!file || file.size > 5e6) return setMsg('Choose a GPX under 5 MB.')
    const pts = [...new DOMParser().parseFromString(await file.text(), 'application/xml').querySelectorAll('trkpt')].map(p => ({ lon: +p.getAttribute('lon'), lat: +p.getAttribute('lat'), t: Date.parse(p.querySelector('time')?.textContent) }))
    if (pts.length < 2) return setMsg('No track found.')
    let km = 0; const r = x => x * Math.PI / 180
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; km += 12742 * Math.asin(Math.sqrt(Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2)) }
    await save(user, 'exercise', { name: 'Run', km: +km.toFixed(2), minutes: Math.round((pts.at(-1).t - pts[0].t) / 60000) || 0, date: iso(new Date(pts[0].t || Date.now())), route: pts.map(p => [p.lon, p.lat]) })
    setMsg(`${km.toFixed(2)} km imported.`)
  }
  return <section><h2>Import</h2><label>CSV columns: date, kind, amount, category, note<input type="file" accept=".csv" onChange={e => csv(e.target.files[0])} /></label><label>GPX track<input type="file" accept=".gpx" onChange={e => gpx(e.target.files[0])} /></label><div role="status">{msg}</div></section>
}
const maps = new Dexie('lifehub-maps'); maps.version(1).stores({ files: 'id' })
const protocol = new Protocol(); maplibregl.addProtocol('pmtiles', protocol.tile)
export function OfflineMap({ route }) {
  const box = useRef(), [file, setFile] = useState()
  useEffect(() => { maps.files.get('map').then(r => r && setFile(r.file)) }, [])
  useEffect(() => {
    if (!file) return
    const p = new PMTiles(new FileSource(file)); protocol.add(p); let map, gone
    p.getHeader().then(h => {
      if (gone) return
      const L = (id, type, color) => ({ id, type, source: 'base', 'source-layer': id, paint: { [type + '-color']: color } })
      const raster = h.tileType !== 1
      map = new maplibregl.Map({ container: box.current, center: route?.[0] || [h.centerLon, h.centerLat], zoom: Math.min(14, h.maxZoom), attributionControl: { customAttribution: '© OpenStreetMap contributors' },
        style: { version: 8, sources: { base: { type: raster ? 'raster' : 'vector', url: 'pmtiles://' + file.name, tileSize: 256 } }, layers: raster ? [{ id: 'base', type: 'raster', source: 'base' }] : [L('earth', 'fill', '#EFF7EC'), L('water', 'fill', '#A9D3EA'), L('buildings', 'fill', '#DCEDD6'), L('roads', 'line', '#8a9a8d')] } })
      map.on('load', () => { if (!route?.length) return; map.addSource('r', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'LineString', coordinates: route } } }); map.addLayer({ id: 'r', type: 'line', source: 'r', paint: { 'line-color': '#F28C45', 'line-width': 5 } }) })
    })
    return () => { gone = true; map?.remove() }
  }, [file, route])
  return <section><h2>Offline map</h2><label>Load a .pmtiles map of your area<input type="file" accept=".pmtiles" onChange={async e => { const f = e.target.files[0]; if (f) { await maps.files.put({ id: 'map', file: f }); setFile(f) } }} /></label>{file && <div ref={box} style={{ height: 260, borderRadius: 16 }} />}</section>
}
export async function enablePush(user) {
  const key = import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!key || !('PushManager' in window)) return alert('Push needs a VAPID key, and on iPhone the app must be on the Home Screen.')
  if (await Notification.requestPermission() !== 'granted') return
  const sub = await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
  const { error } = await supabase.from('push_subs').upsert({ endpoint: sub.endpoint, user_id: user, sub: sub.toJSON() })
  alert(error ? error.message : 'Notifications are on.')
}
