import { useState } from 'react'
import { Snail } from './Snail.jsx'

export function Pin({ name, children }) {
  const [ok, setOk] = useState(false),
    [pin, setPin] = useState('')
  if (!localStorage[name] || ok) return children
  const hash = async (s) =>
    [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].join(
      '.',
    )
  return (
    <main>
      <Snail />
      <h2>Enter your PIN</h2>
      {localStorage.bio && (
        <button
          onClick={async () => {
            if (await unlock()) setOk(true)
          }}
        >
          Unlock with face or fingerprint
        </button>
      )}
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={pin}
        aria-label="PIN"
        onChange={async (e) => {
          const v = e.target.value
          setPin(v)
          if (v.length === 4) {
            if ((await hash(v)) === localStorage[name]) setOk(true)
            else {
              setPin('')
              alert('Wrong PIN')
            }
          }
        }}
      />
    </main>
  )
}

export async function unlock() {
  try {
    return !!(await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [
          {
            type: 'public-key',
            id: Uint8Array.from(atob(localStorage.bio), (c) => c.charCodeAt(0)),
          },
        ],
        userVerification: 'required',
      },
    }))
  } catch {
    return false
  }
}
