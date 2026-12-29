import { useState } from 'react'
import { ThemeToggle } from '../../shared/ui/ThemeToggle.jsx'
import { Snail } from '../../shared/ui/Snail.jsx'
import { GoogleButton } from './GoogleButton.jsx'

export function WelcomePage({ open, guest }) {
  const [msg, setMsg] = useState('')
  return (
    <main className="screen welcome">
      <div className="row">
        <span />
        <ThemeToggle />
      </div>
      <h1>
        Welcome
        <br />
        to LifeHub
      </h1>
      <div className="center">
        <div className="crawl">
          <Snail w={220} />
        </div>
        <p>
          Slow and steady.
          <br />
          All in one home.
        </p>
      </div>
      <div className="stack">
        {msg && <div role="status">{msg}</div>}
        <GoogleButton onError={setMsg} />
        <button className="add" onClick={() => open('up')}>
          Sign up with email
        </button>
        <button className="soft" onClick={() => open('in')}>
          Sign in
        </button>
        <button className="link" onClick={guest}>
          Continue as guest
        </button>
      </div>
    </main>
  )
}
