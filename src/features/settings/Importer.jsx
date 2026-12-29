import { useState } from 'react'
import { unsafe } from '../../domain/validation.js'
import { save } from '../../infrastructure/database.js'
import { iso } from '../../domain/dates.js'

export function csvRows(text) {
  const rows = [[]]
  let cell = '',
    quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      rows.at(-1).push(cell)
      cell = ''
    } else if (c === '\n') {
      rows.at(-1).push(cell.replace(/\r$/, ''))
      rows.push([])
      cell = ''
    } else cell += c
  }
  rows.at(-1).push(cell)
  return rows
}

export function Importer({ user }) {
  const [msg, setMsg] = useState('')
  async function csv(file) {
    if (!file || file.size > 1e6) return setMsg('Choose a CSV under 1 MB.')
    let ok = 0,
      bad = 0
    for (const [date, kind, amount, category, note = ''] of csvRows(await file.text()).slice(1)) {
      const a = Math.round(Number(amount) * 100)
      if (
        /^\d{4}-\d\d-\d\d$/.test(date) &&
        ['income', 'expense'].includes(kind) &&
        a > 0 &&
        category &&
        category.length <= 100 &&
        !unsafe(category) &&
        !unsafe(note)
      ) {
        await save(user, 'tx', {
          date,
          kind,
          amount: a,
          category,
          note: note.slice(0, 100),
          account: '',
        })
        ok++
      } else if (date) bad++
    }
    setMsg(`${ok} imported, ${bad} skipped.`)
  }
  async function gpx(file) {
    if (!file || file.size > 5e6) return setMsg('Choose a GPX under 5 MB.')
    const pts = [
      ...new DOMParser()
        .parseFromString(await file.text(), 'application/xml')
        .querySelectorAll('trkpt'),
    ].map((p) => ({
      lon: +p.getAttribute('lon'),
      lat: +p.getAttribute('lat'),
      t: Date.parse(p.querySelector('time')?.textContent),
    }))
    if (pts.length < 2) return setMsg('No track found.')
    let km = 0
    const r = (x) => (x * Math.PI) / 180
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i]
      km +=
        12742 *
        Math.asin(
          Math.sqrt(
            Math.sin(r(b.lat - a.lat) / 2) ** 2 +
              Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2,
          ),
        )
    }
    await save(user, 'exercise', {
      name: 'Run',
      km: +km.toFixed(2),
      minutes: Math.round((pts.at(-1).t - pts[0].t) / 60000) || 0,
      date: iso(new Date(pts[0].t || Date.now())),
      route: pts.map((p) => [p.lon, p.lat]),
    })
    setMsg(`${km.toFixed(2)} km imported.`)
  }
  return (
    <section>
      <h2>Import</h2>
      <label>
        CSV columns: date, kind, amount, category, note
        <input type="file" accept=".csv" onChange={(e) => csv(e.target.files[0])} />
      </label>
      <label>
        GPX track
        <input type="file" accept=".gpx" onChange={(e) => gpx(e.target.files[0])} />
      </label>
      <div role="status">{msg}</div>
    </section>
  )
}
