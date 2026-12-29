import { useEffect, useState } from 'react'
import { supabase, claim } from './data.js'
import Auth from './Auth.jsx'
import { Pin } from './ui.jsx'
import Home from './Home.jsx'

export default function App() {
  const [user, setUser] = useState(undefined)
  useEffect(() => {
    if (!supabase) return setUser(localStorage.guest ? 'local' : null)
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      // run outside the auth callback to avoid blocking it
      setTimeout(async () => {
        if (_e === 'PASSWORD_RECOVERY') { const p = prompt('New password (8 or more characters)'); if (p?.length >= 8) await supabase.auth.updateUser({ password: p }) }
        if (_e === 'SIGNED_OUT') delete localStorage.uid
        if (s) { await claim(s.user.id); localStorage.uid = s.user.id; setUser(s.user.id) }
        // an expired session cannot refresh offline: keep showing this person's data
        else if (!navigator.onLine && localStorage.uid) setUser(localStorage.uid)
        else setUser(localStorage.guest ? 'local' : null)
      })
    })
    return () => data.subscription.unsubscribe()
  }, [])
  if (user === undefined) return <main>Loading…</main>
  if (!user) return <Auth guest={() => { localStorage.guest = '1'; setUser('local') }} />
  return <Pin name="pin"><Home key={user} user={user} signIn={() => { delete localStorage.guest; setUser(null) }} /></Pin>
}
