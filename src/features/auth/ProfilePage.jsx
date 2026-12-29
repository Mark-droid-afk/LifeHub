import { useState } from 'react'
import { authError } from '../../domain/validation.js'
import { supabase } from '../../infrastructure/database.js'
import { ThemeToggle } from '../../shared/ui/ThemeToggle.jsx'
import { Avatar } from '../../shared/ui/Avatar.jsx'
import { Agree } from './Agree.jsx'

export function ProfilePage({ back, local }) {
  const [f, setF] = useState({
    name: localStorage.profileName || '',
    mobile: '',
    email: '',
    password: '',
  })
  const [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false)
  const [agree, setAgree] = useState(false)
  const full = !!(f.email || f.password)
  const need = ['name', ...(f.mobile ? ['mobile'] : []), ...(full ? ['email', 'password'] : [])]
  const invalid = !agree || need.some((k) => authError[k](f[k]))
  const field = (k, label, type = 'text') => (
    <label>
      {label}
      <input
        type={type}
        maxLength={k === 'email' ? 254 : 128}
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
      />
      {f[k] && authError[k](f[k]) && <span className="err">{authError[k](f[k])}</span>}
    </label>
  )
  async function submit(e) {
    e.preventDefault()
    localStorage.profileName = f.name.trim()
    localStorage.justRegistered = '1'
    if (!supabase || !navigator.onLine) return local()
    setBusy(true)
    const data = { name: f.name.trim(), mobile: f.mobile }
    const res = full
      ? await supabase.auth.signUp({
          email: f.email.trim(),
          password: f.password,
          options: { data, emailRedirectTo: location.origin },
        })
      : await supabase.auth.signInAnonymously({ options: { data } })
    setBusy(false)
    if (res.error) return setMsg(res.error.message)
    if (!full) localStorage.anon = '1'
    else if (!res.data.session) setMsg('Check your email to confirm your new account.')
  }
  return (
    <main className="screen sheeted">
      <header>
        <div className="row">
          <button type="button" className="link" onClick={back}>
            ← Back
          </button>
          <ThemeToggle />
        </div>
        <h1>Complete your profile</h1>
        <p>This creates your account.</p>
      </header>
      <form className="sheet" onSubmit={submit} noValidate>
        <Avatar pick />
        {field('name', 'Your name *')}
        {field('mobile', 'Mobile number (optional)', 'tel')}
        {field('email', 'Email (optional, to keep your account)', 'email')}
        {f.email && field('password', 'Password', 'password')}
        {msg && <div role="status">{msg}</div>}
        <Agree value={agree} set={setAgree} />
        <button className="add" disabled={busy || invalid}>
          Create my account
        </button>
        {msg && (
          <button type="button" className="link" onClick={local}>
            Use on this device only
          </button>
        )}
      </form>
    </main>
  )
}
