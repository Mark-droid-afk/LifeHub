export const sanitize = (s) =>
  String(s)
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, '')

export const BAD = [
  /<\s*[a-z!/?]/i,
  /javascript\s*:|data\s*:\s*text\/html|\bon\w+\s*=\s*["']/i,
  /&#x?[0-9a-f]+;|%3c|%3e/i,
  /\bunion\s+(all\s+)?select\b|\b(drop|truncate|alter)\s+table\b|\binsert\s+into\b|\bdelete\s+from\b/i,
  /['"]\s*(or|and)\s+['"]?\w+['"]?\s*=|;\s*(drop|delete|update|insert)\b|['"]\s*;?\s*--/i,
]

export const unsafe = (s) => BAD.some((r) => r.test(s))

export const bare = (v) => String(v).replace(/[,₱\s]/g, '')

export const MAX = { hours: 24, glasses: 50, minutes: 1440, km: 1000 }

export const authError = {
  name: (v) => (/^[\p{L} .'’-]{2,60}$/u.test(v.trim()) ? '' : 'Use 2 to 60 letters.'),
  mobile: (v) =>
    /^(09|\+639)\d{9}$/.test(v.replace(/[ -]/g, '')) ? '' : 'Use 09XXXXXXXXX or +639XXXXXXXXX.',
  email: (v) =>
    v.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(v.trim())
      ? ''
      : 'Use name@domain.com.',
  password: (v) => (v.length >= 8 && v.length <= 128 ? '' : 'Use 8 to 128 characters.'),
}

export function fieldError(name, label, type, value) {
  const v = String(value ?? '').trim()
  if (type === 'money' || type === 'money0' || type === 'num') {
    if (!v) return type === 'money' ? label + ' is required.' : ''
    const n = Number(bare(v))
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(bare(v)) || (type === 'money' && n <= 0))
      return 'Use a number' + (type === 'money' ? ' above 0' : '') + ', up to 2 decimals.'
    return MAX[name] && n > MAX[name] ? `${label} cannot be more than ${MAX[name]}.` : ''
  }
  if (type === 'date')
    return /^(19|20)\d\d-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) ? '' : 'Choose a valid date.'
  if (v.length > (type === 'area' ? 5000 : 100)) return 'That is too long.'
  return unsafe(v) ? 'Code, HTML or database commands are not allowed.' : ''
}
