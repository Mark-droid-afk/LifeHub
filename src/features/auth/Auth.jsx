import { useState } from 'react'
import { authError } from '../../domain/validation.js'
import { supabase } from '../../infrastructure/database.js'
import { ThemeToggle } from '../../shared/ui/ThemeToggle.jsx'
import { Snail } from '../../shared/ui/Snail.jsx'
import { Agree } from './Agree.jsx'
import { GoogleButton } from './GoogleButton.jsx'

export function Auth({ guest, signUp, back }) {
  const [up, setUp] = useState(signUp),
    [show, setShow] = useState(false),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false)
  const [agree, setAgree] = useState(false)
  const [f, setF] = useState({ name: '', mobile: '', email: '', password: '' })
  const error = (k) =>
    k === 'password' && !up ? (f.password ? '' : 'Type your password.') : authError[k](f[k])
  const invalid =
    (up ? ['name', 'mobile', 'email', 'password'] : ['email', 'password']).some(error) ||
    (up && !agree)
  const field = (k, label, props) => (
    <label>
      <span>
        {label} <b className="req">*</b>
      </span>
      <input
        {...props}
        value={f[k]}
        aria-invalid={!!(f[k] && error(k))}
        onChange={(e) => {
          setMsg('')
          setF({ ...f, [k]: e.target.value })
        }}
      />
      {f[k] && error(k) && (
        <span className="err" role="alert">
          {error(k)}
        </span>
      )}
    </label>
  )
  async function submit(e) {
    e.preventDefault()
    if (invalid || !supabase) return
    setBusy(true)
    if (up) localStorage.justRegistered = '1'
    const args = { email: f.email.trim(), password: f.password }
    const { data, error } = up
      ? await supabase.auth.signUp({
          ...args,
          options: {
            data: { name: f.name.trim(), mobile: f.mobile },
            emailRedirectTo: location.origin,
          },
        })
      : await supabase.auth.signInWithPassword(args)
    setBusy(false)
    if (error) {
      delete localStorage.justRegistered
      return setMsg(error.message)
    }
    if (up && !data.session) setMsg('Check your email to confirm, then sign in.')
  }
  async function forgot() {
    if (!supabase || authError.email(f.email)) return setMsg('Type your email first.')
    const { error } = await supabase.auth.resetPasswordForEmail(f.email.trim(), {
      redirectTo: location.origin,
    })
    setMsg(error ? error.message : 'Check your email for the reset link.')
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
        <div className="row">
          <h1>{up ? 'Get started!' : 'Welcome back!'}</h1>
          <div className="crawl">
            <Snail w={96} />
          </div>
        </div>
        <p>Your calm companion awaits.</p>
      </header>
      <form className="sheet" onSubmit={submit} noValidate>
        {up && field('name', 'Full name', { maxLength: 60, autoComplete: 'name' })}
        {up &&
          field('mobile', 'Mobile number', { type: 'tel', maxLength: 16, autoComplete: 'tel' })}
        {field('email', 'Email', { type: 'email', maxLength: 254, autoComplete: 'email' })}
        {field('password', 'Password', {
          type: show ? 'text' : 'password',
          maxLength: 128,
          autoComplete: up ? 'new-password' : 'current-password',
        })}
        <div className="row">
          <button type="button" className="link" onClick={() => setShow(!show)}>
            {show ? 'Hide password' : 'Show password'}
          </button>
          {!up && (
            <button type="button" className="link" onClick={forgot}>
              Forgot password?
            </button>
          )}
        </div>
        {msg && <div role="status">{msg}</div>}
        {up && <Agree value={agree} set={setAgree} />}
        <button className="add" disabled={busy || invalid}>
          {up ? 'Register' : 'Login'}
        </button>
        <GoogleButton onError={setMsg} />
        <div className="row">
          <button
            type="button"
            className="link"
            onClick={() => {
              setUp(!up)
              setMsg('')
            }}
          >
            {up ? 'I have an account' : 'Create account'}
          </button>
          <button type="button" className="link" onClick={guest}>
            Continue as guest
          </button>
        </div>
      </form>
    </main>
  )
}
