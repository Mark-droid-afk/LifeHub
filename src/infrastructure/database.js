import Dexie from 'dexie'
import { createClient } from '@supabase/supabase-js'

export const url = import.meta.env.VITE_SUPABASE_URL,
  k = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase =
  url && k ? createClient(url, k, { auth: { experimental: { passkey: true } } }) : null

export const db = new Dexie('lifehub2')

export const SECRET = [
  'diary',
  'meal',
  'sleep',
  'water',
  'exercise',
  'med',
  'trip',
  'mood',
  'workout',
  'body',
]

export const now = () => new Date().toISOString()

export const b64 = (a) => {
  let s = ''
  new Uint8Array(a).forEach((c) => (s += String.fromCharCode(c)))
  return btoa(s)
}

export const un = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

export const recoveryKey = (user) => localStorage['key:' + user] || ''

export const setRecoveryKey = (user, v) => {
  if (un(v.trim()).length !== 32) throw Error('bad key')
  localStorage['key:' + user] = v.trim()
}

export const aes = (user) =>
  crypto.subtle.importKey('raw', un(recoveryKey(user)), 'AES-GCM', false, ['encrypt', 'decrypt'])

export const open = async (user, d) =>
  JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(d.iv) }, await aes(user), un(d.c)),
    ),
  )

export const pending = async (u) =>
  await db.records
    .where('user_id')
    .equals(u)
    .filter((r) => r.dirty)
    .count()

export const wipe = async (u) => {
  await db.records.where('user_id').equals(u).delete()
  await db.logs.where('user_id').equals(u).delete()
}

export async function save(user, type, data, id, deleted = false) {
  const old = id && (await db.records.get(id))
  await db.records.put({
    id: id || crypto.randomUUID(),
    user_id: user,
    type,
    data,
    deleted,
    updated_at: now(),
    dirty: 1,
  })
  await db.logs.put({
    id: crypto.randomUUID(),
    user_id: user,
    at: now(),
    dirty: 1,
    detail: `${deleted ? 'Removed' : old && !old.deleted ? 'Updated' : 'Added'} ${type}`,
  })
}

export async function claim(user) {
  for (const t of [db.records, db.logs])
    await t.where('user_id').equals('local').modify({ user_id: user, dirty: 1 })
}

export async function seal(user, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const c = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await aes(user),
    new TextEncoder().encode(JSON.stringify(data)),
  )
  return { iv: b64(iv), c: b64(c) }
}

export let running

export function sync(user) {
  if (!supabase || user === 'local' || !navigator.onLine) return Promise.resolve()
  return (running ||= run(user).finally(() => {
    running = null
  }))
}

export async function pull(name, each) {
  for (let from = 0; ; from += 500) {
    const { data, error } = await supabase
      .from(name)
      .select('*')
      .order('id')
      .range(from, from + 499)
    if (error) throw error
    for (const r of data) await each(r)
    if (data.length < 500) return
  }
}

export async function run(user) {
  let locked = false,
    sealed = false
  await pull('records', async (r) => {
    if (r.data.c) {
      sealed = true
      try {
        r.data = await open(user, r.data)
      } catch {
        locked = true
        return
      }
    }
    if (!(await db.records.get(r.id))?.dirty) await db.records.put({ ...r, dirty: 0 })
  })
  await pull('logs', (r) => db.logs.put({ ...r, dirty: 0 }))
  if (!recoveryKey(user) && !sealed)
    localStorage['key:' + user] = b64(crypto.getRandomValues(new Uint8Array(32)))
  for (const name of ['records', 'logs']) {
    for (const row of await db[name]
      .where('user_id')
      .equals(user)
      .filter((r) => r.dirty)
      .toArray()) {
      const { dirty, ...send } = row
      if (SECRET.includes(row.type)) {
        if (locked || !recoveryKey(user)) continue
        send.data = await seal(user, row.data)
      }
      const { error } = await supabase
        .from(name)
        .upsert(send, { ignoreDuplicates: name === 'logs' })
      if (error) throw error
      await db[name]
        .where('id')
        .equals(row.id)
        .modify((c) => {
          if (c.updated_at === row.updated_at) c.dirty = 0
        })
    }
  }
  if (locked || (sealed && !recoveryKey(user)))
    throw Error('Enter your recovery key in Settings to open private entries.')
}

db.version(1).stores({ records: 'id, user_id', logs: 'id, user_id' })
