import { useState, useEffect } from 'react'
import { supabase, claim } from '../infrastructure/database.js'
import { ProfilePage as Profile } from '../features/auth/ProfilePage.jsx'
import { WelcomePage as Welcome } from '../features/auth/WelcomePage.jsx'
import { Auth } from '../features/auth/Auth.jsx'
import { OnboardingPage as Onboarding } from '../features/auth/OnboardingPage.jsx'
import { Pin } from '../shared/ui/Pin.jsx'
import { Home } from './HomePage.jsx'

export function App() {
  const [user, setUser] = useState(undefined)
  const [start, setStart] = useState(null)
  const [, refresh] = useState(0)
  useEffect(() => {
    if (!supabase) return setUser(localStorage.guest ? 'local' : null)
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      // run outside the auth callback to avoid blocking it
      setTimeout(async () => {
        if (_e === 'PASSWORD_RECOVERY') {
          const p = prompt('New password (8 or more characters)')
          if (p?.length >= 8) await supabase.auth.updateUser({ password: p })
        }
        if (_e === 'SIGNED_OUT') delete localStorage.uid
        if (s) {
          await claim(s.user.id)
          localStorage.uid = s.user.id
          setUser(s.user.id)
        }
        // an expired session cannot refresh offline: keep showing this person's data
        else if (!navigator.onLine && localStorage.uid) setUser(localStorage.uid)
        else setUser(localStorage.guest ? 'local' : null)
      })
    })
    return () => data.subscription.unsubscribe()
  }, [])
  if (user === undefined) return <main>Loading…</main>
  const guest = () => setStart('guest')
  if (!user && start === 'guest')
    return (
      <Profile
        back={() => setStart(null)}
        local={() => {
          localStorage.guest = '1'
          setUser('local')
        }}
      />
    )
  if (!user && !start) return <Welcome open={setStart} guest={guest} />
  if (!user) return <Auth guest={guest} signUp={start === 'up'} back={() => setStart(null)} />
  if (localStorage.justRegistered)
    return (
      <Onboarding
        done={() => {
          delete localStorage.justRegistered
          refresh((n) => n + 1)
        }}
      />
    )
  return (
    <Pin name="pin">
      <Home
        key={user}
        user={user}
        signIn={() => {
          delete localStorage.guest
          setStart(null)
          setUser(null)
        }}
      />
    </Pin>
  )
}
