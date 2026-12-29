import { useState } from 'react'
import { supabase } from './data.js'
import { authError } from './validate.js'
import { Snail } from './ui.jsx'

const SOCIAL = (import.meta.env.VITE_SOCIAL || '').split(',').map(s => s.trim()).filter(Boolean)
const PASSKEY = import.meta.env.VITE_PASSKEY === 'true'

export default function Auth({ guest }) {
  const [up, setUp] = useState(false), [show, setShow] = useState(false)
  const [f, setF] = useState({ name: '', mobile: '', email: '', password: '' })
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const keys = up ? ['name', 'mobile', 'email', 'password'] : ['email', 'password']
  const error = k => k === 'password' && !up ? (f.password ? '' : 'Type your password.') : authError[k](f[k])
  const invalid = keys.some(error)
  const field = (k, label, props) => <label>{label}
    <input {...props} value={f[k]} aria-invalid={!!(f[k] && error(k))} onChange={e => { setMsg(''); setF({ ...f, [k]: e.target.value }) }} />
    {f[k] && error(k) && <span className="err" role="alert">{error(k)}</span>}</label>
  const report = ({ error }) => { if (error) setMsg(error.message) }

  async function submit(e) {
    e.preventDefault()
    if (invalid) return
    setBusy(true); setMsg('')
    const args = { email: f.email.trim(), password: f.password }
    const { data, error } = up
      ? await supabase.auth.signUp({ ...args, options: { data: { name: f.name.trim(), mobile: f.mobile }, emailRedirectTo: location.origin } })
      : await supabase.auth.signInWithPassword(args)
    setBusy(false)
    if (error) return setMsg(error.message)
    delete localStorage.guest
    if (up && !data.session) setMsg('Check your email to confirm, then sign in.')
  }
  async function forgot() {
    if (authError.email(f.email)) return setMsg('Type your email first.')
    const { error } = await supabase.auth.resetPasswordForEmail(f.email.trim(), { redirectTo: location.origin })
    setMsg(error ? error.message : 'Check your email for the reset link.')
  }

  return <main className="auth">
    <header><Snail w={104} /><h1>LifeHub</h1><p>Everything in one calm place.</p></header>
    <div>
      {supabase ? <form onSubmit={submit} noValidate>
        <h2>{up ? 'Create your account' : 'Welcome back'}</h2>
        {up && field('name', 'Full name', { maxLength: 60, autoComplete: 'name' })}
        {up && field('mobile', 'Mobile number', { type: 'tel', maxLength: 16, autoComplete: 'tel' })}
        {field('email', 'Email', { type: 'email', maxLength: 254, autoComplete: 'email' })}
        {field('password', 'Password', { type: show ? 'text' : 'password', maxLength: 128, autoComplete: up ? 'new-password' : 'current-password' })}
        <div className="row">
          <button type="button" className="link" onClick={() => setShow(!show)}>{show ? 'Hide password' : 'Show password'}</button>
          {!up && <button type="button" className="link" onClick={forgot}>Forgot password?</button>}
        </div>
        {msg && <div role="status">{msg}</div>}
        <button className="add" disabled={busy || invalid}>{busy ? 'Please wait…' : up ? 'Sign up' : 'Sign in'}</button>
        {SOCIAL.map(p => <button type="button" className="soft" key={p} onClick={() => supabase.auth.signInWithOAuth({ provider: p, options: { redirectTo: location.origin } }).then(report)}>Continue with {p[0].toUpperCase() + p.slice(1)}</button>)}
        {PASSKEY && !up && <button type="button" className="soft" onClick={() => supabase.auth.signInWithPasskey().then(report)}>Sign in with a passkey</button>}
        <button type="button" className="link" onClick={() => { setUp(!up); setMsg('') }}>{up ? 'I already have an account' : 'Create an account'}</button>
      </form> : <section>Add your Supabase URL and key to the .env file to turn on sign-in.</section>}
      <button className="soft" onClick={guest}>Continue without an account</button>
    </div>
  </main>
}