import { useState } from 'react'

export function SmartSettings({ user }) {
  const [, refresh] = useState(0),
    [msg, setMsg] = useState('')
  const flip = (k) => {
    if (localStorage[k]) delete localStorage[k]
    else localStorage[k] = '1'
    refresh((x) => x + 1)
  }
  async function biometric() {
    if (localStorage.bio) return flip('bio')
    if (!localStorage.pin) return setMsg('Set an app lock PIN first, as a backup.')
    try {
      const c = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: 'LifeHub' },
          user: {
            id: crypto.getRandomValues(new Uint8Array(16)),
            name: 'lifehub',
            displayName: 'LifeHub',
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
          },
        },
      })
      localStorage.bio = btoa(String.fromCharCode(...new Uint8Array(c.rawId)))
      setMsg('Face or fingerprint unlock is on.')
      refresh((x) => x + 1)
    } catch {
      setMsg('This device could not set it up.')
    }
  }
  return (
    <section>
      <h2>Smart features</h2>
      <label className="check">
        <input
          type="checkbox"
          checked={!!localStorage.aiOn}
          disabled={user === 'local'}
          onChange={() => flip('aiOn')}
        />
        Use AI (sends what you type and money totals to an AI service)
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={!localStorage.predictOff}
          onChange={() => flip('predictOff')}
        />
        Show smart hints
      </label>
      <label className="check">
        <input type="checkbox" checked={!localStorage.stepsOff} onChange={() => flip('stepsOff')} />
        Show step counter
      </label>
      <button className="soft" onClick={biometric}>
        {localStorage.bio ? 'Turn off' : 'Turn on'} face or fingerprint unlock
      </button>
      <small role="status">{msg}</small>
    </section>
  )
}
