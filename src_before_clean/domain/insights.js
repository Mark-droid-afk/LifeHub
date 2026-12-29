const day = d => d.toLocaleDateString('en-CA')

// consecutive days done; a rest day or an unfinished today does not break it
export function streak(days = [], rest = 'none', now = new Date()) {
  const done = new Set(days), d = new Date(now)
  let n = 0
  for (let i = 0; i < 400; i++, d.setDate(d.getDate() - 1)) {
    if (done.has(day(d))) n++
    else if (i && d.toLocaleDateString('en-US', { weekday: 'long' }) !== rest) break
  }
  return n
}
export function nextMonth(date) {
  const [y, m, d] = date.split('-').map(Number)
  return day(new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate())))
}
export function monthlyNeed({ target, done, date }, now = new Date()) {
  const [y, m] = date.split('-').map(Number)
  const months = Math.max(1, (y - now.getFullYear()) * 12 + m - 1 - now.getMonth())
  return Math.max(0, Math.ceil((target - done) / months))
}
export function moodBySleep(diary, sleep) {
  const score = { Awful: 1, Low: 2, Okay: 3, Good: 4, Great: 5 }, groups = { long: [], short: [] }
  for (const d of diary) {
    const s = sleep.find(x => x.data.date === d.data.date)
    if (s) groups[s.data.hours >= 7 ? 'long' : 'short'].push(score[d.data.mood])
  }
  const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null
  return { long: avg(groups.long), short: avg(groups.short) }
}
// a leading =, +, - or @ would run as a formula in a spreadsheet
const cell = v => '"' + String(v ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""') + '"'
export const toCSV = tx => ['date,kind,amount,category,note', ...tx.map(({ data: d }) =>
  [d.date, d.kind, (d.amount / 100).toFixed(2), cell(d.category === 'Others' ? d.other : d.category), cell(d.note)].join(','))].join('\n')