import { useState } from 'react'
import { unsafe } from '../../domain/validation.js'
import { save } from '../../infrastructure/database.js'

export function FitImport({ user }) {
  const [msg, setMsg] = useState('')
  async function read(e) {
    const file = e.target.files[0]
    if (!file || file.size > 1e6) return setMsg('Choose a CSV under 1 MB.')
    let ok = 0,
      bad = 0
    for (const line of (await file.text()).split(/\r?\n/).slice(1).filter(Boolean)) {
      const [date, name, km, minutes] = line.split(',').map((x) => x.replaceAll('"', '').trim())
      if (
        /^\d{4}-\d\d-\d\d$/.test(date) &&
        name &&
        !unsafe(name) &&
        +km >= 0 &&
        +km <= 1000 &&
        +minutes >= 0 &&
        +minutes <= 1440
      ) {
        await save(user, 'exercise', {
          name: 'Other',
          other: name.slice(0, 100),
          km: +km,
          minutes: +minutes,
          date,
        })
        ok++
      } else bad++
    }
    setMsg(`${ok} imported, ${bad} skipped.`)
  }
  return (
    <section>
      <h2>Watch or fitness app data</h2>
      <label>
        CSV: date, activity, km, minutes
        <input type="file" accept=".csv" onChange={read} />
      </label>
      <small role="status">{msg || 'GPX tracks go in Import above.'}</small>
    </section>
  )
}
