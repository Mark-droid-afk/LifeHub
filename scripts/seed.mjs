// Fills a demo account with sample data: node scripts/seed.mjs demo@email.com password
import fs from 'node:fs'
import { createClient } from '@supabase/supabase-js'
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]))
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
const [email, password] = process.argv.slice(2)
if (!email || !password) throw Error('Usage: node scripts/seed.mjs email password')
const { data, error } = await supabase.auth.signInWithPassword({ email, password })
if (error) throw error
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA') }
const rows = []
const add = (type, d, id = crypto.randomUUID()) => { rows.push({ id, user_id: data.user.id, type, data: d, deleted: false, updated_at: new Date().toISOString() }); return id }
const bank = add('account', { name: 'Bank', opening: 1500000 })
add('account', { name: 'Cash', opening: 200000 })
for (const m of [-90, -60, -30, 0]) add('tx', { kind: 'income', amount: 2500000, category: 'Others', other: 'Salary', note: 'Salary', date: day(m), account: bank })
const cats = ['Food', 'Transport', 'Bills', 'Health', 'Shopping', 'Fun']
for (let i = 0; i < 40; i++) add('tx', { kind: 'expense', amount: 10000 + (i * 7919) % 90000, category: cats[i % 6], note: cats[i % 6] + ' sample', date: day(-i * 2), account: bank })
add('budget', { category: 'Food', amount: 700000 }); add('budget', { category: 'Transport', amount: 300000 })
add('bill', { name: 'Internet', amount: 150000, date: day(0), repeat: 'monthly' })
add('goal', { name: 'Emergency fund', done: 20000, target: 50000, date: day(180) })
add('task', { name: 'Pay internet bill', date: day(0), priority: 'high', repeat: 'never', done: '' })
add('task', { name: 'Dentist', date: day(2), priority: 'normal', repeat: 'never', done: '' })
add('note', { name: 'Buy gifts for New Year', date: day(3), text: '' })
for (const [name, category, step] of [['Drink water', 'Health', 1], ['Morning walk', 'Fitness', 2], ['Read', 'Study', 3], ['Meditate', 'Mind', 2]])
  add('habit', { name, category, rest: 'none', days: Array.from({ length: 14 }, (_, i) => i).filter(i => i % step === 0).map(i => day(-i)) })
for (let i = 0; i < 7; i++) {
  add('exercise', { name: 'Walk', km: 2 + i % 3, minutes: 30, date: day(-i) })
  add('sleep', { hours: 6 + i % 3, date: day(-i) })
  add('diary', { mood: ['Good', 'Great', 'Okay'][i % 3], good: 'A calm day', text: 'Sample entry', date: day(-i) })
}
const res = await supabase.from('records').insert(rows)
if (res.error) throw res.error
console.log(`Added ${rows.length} sample records to ${email}.`)
