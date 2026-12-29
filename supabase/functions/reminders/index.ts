import webpush from 'npm:web-push@3'
import { createClient } from 'npm:@supabase/supabase-js@2'
const env = (k: string) => Deno.env.get(k)!
// run every 5 minutes
Deno.serve(async req => {
  if (req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return new Response('no', { status: 401 })
  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
  const now = new Date(Date.now() + 8 * 3600000).toISOString() // Philippine time
  const today = now.slice(0, 10), hour = +now.slice(11, 13), minute = +now.slice(14, 16), mins = hour * 60 + minute
  const { data: subs } = await db.from('push_subs').select('*')
  for (const s of subs ?? []) {
    const { data } = await db.from('records').select('type,data').eq('user_id', s.user_id).eq('deleted', false).in('type', ['bill', 'task', 'plan', 'birthday', 'prefs'])
    const rows = data ?? [], p = rows.find(r => r.type === 'prefs')?.data
    if (p) { const a = +p.quietFrom, b = +p.quietTo; if (a !== b && (a < b ? hour >= a && hour < b : hour >= a || hour < b)) continue }
    const messages: string[] = []
    for (const r of rows) {
      const d = r.data
      if ((r.type === 'task' || r.type === 'plan') && !d.done && d.date === today && d.time) {
        const [h, m] = d.time.split(':').map(Number), late = mins - (h * 60 + m)
        if (late >= 0 && late < 5) messages.push(`${d.name} at ${d.time}`)
      }
      if (r.type === 'birthday' && hour === 9 && minute < 5 && d.date?.slice(5) === today.slice(5)) messages.push(`Birthday today: ${d.name}`)
    }
    if (hour === 9 && minute < 5) {
      const n = rows.filter(r => (r.type === 'bill' || r.type === 'task') && !r.data.done && r.data.date <= today).length
      if (n) messages.push(`${n} bills or tasks are due`)
    }
    if (p?.water > 0 && minute < 5 && hour >= 8 && hour <= 20 && (hour - 8) % p.water === 0) messages.push('Time for a glass of water')
    for (const text of messages) await webpush.sendNotification(s.sub, text).catch(async e => { if (e.statusCode === 410) await db.from('push_subs').delete().eq('endpoint', s.endpoint) })
  }
  return new Response('ok')
})
