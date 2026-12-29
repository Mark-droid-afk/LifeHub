export const day = (d) => d.toLocaleDateString('en-CA')

export const median = (a) => {
  const s = [...a].sort((x, y) => x - y)
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

export function forecast(tx, now = new Date()) {
  const month = day(now).slice(0, 7),
    spent = tx
      .filter((t) => t.kind === 'expense' && t.date.startsWith(month))
      .reduce((n, t) => n + t.amount, 0)
  if (now.getDate() < 5 || !spent) return null
  return Math.round(
    (spent / now.getDate()) * new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
  )
}

export function unusual(tx, now = new Date()) {
  const from = new Date(now)
  from.setDate(from.getDate() - 7)
  const all = tx.filter((t) => t.kind === 'expense')
  return all.filter((t) => {
    const same = all.filter((x) => x !== t && x.category === t.category).map((x) => x.amount)
    return t.date >= day(from) && same.length >= 4 && t.amount > median(same) * 3
  })
}

export function missedDay(habits, now = new Date()) {
  const missed = Array(7).fill(0)
  let checks = 0
  for (const h of habits) checks += (h.days || []).length
  if (checks < 10) return null
  for (let i = 1; i <= 28; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    for (const h of habits) if (!h.days?.includes(day(d))) missed[d.getDay()]++
  }
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    missed.indexOf(Math.max(...missed))
  ]
}

export function freeDay(items, now = new Date()) {
  const days = [1, 2, 3, 4, 5, 6, 7].map((i) => {
    const d = new Date(now)
    d.setDate(d.getDate() + i)
    return day(d)
  })
  const load = (d) => items.filter((x) => x.date === d && !x.done).length
  return days.reduce((best, d) => (load(d) < load(best) ? d : best))
}

export function quickParse(text, now = new Date()) {
  const t = text.trim(),
    money = t.match(/(?:₱|php\s*)?(\d[\d,]*(?:\.\d{1,2})?)(?!\s*(?:am|pm|:|\d))/i),
    d = new Date(now)
  if (/tomorrow|bukas/i.test(t)) d.setDate(d.getDate() + 1)
  if (money && !/\b(at|am|pm)\b/i.test(t)) {
    const words = {
      Food: /lunch|dinner|breakfast|food|coffee|snack|rice/i,
      Transport: /jeep|bus|taxi|grab|fare|gas/i,
      Bills: /bill|internet|electric|water|rent/i,
    }
    return {
      kind: /salary|income|sweldo|received/i.test(t) ? 'income' : 'expense',
      amount: +money[1].replaceAll(',', ''),
      category: Object.keys(words).find((k) => words[k].test(t)) || 'Shopping',
      title: t.slice(0, 100),
      date: day(d),
    }
  }
  return {
    kind: 'task',
    title: t
      .replace(/\b(today|tomorrow|bukas)\b/gi, '')
      .trim()
      .slice(0, 100),
    date: day(d),
  }
}

export function stepDetector() {
  let base = 9.8,
    above = false,
    last = 0
  return (x, y, z, time) => {
    const size = Math.hypot(x, y, z)
    base = base * 0.9 + size * 0.1
    if (!above && size - base > 1.2 && time - last > 300) {
      above = true
      last = time
      return true
    }
    if (size - base < 0.3) above = false
    return false
  }
}
