import { useState } from 'react'
import { Snail } from './Snail.jsx'

export const STEPS = [
  ['Welcome to LifeHub', 'Funds, plans, habits and wellness in one calm place.'],
  ['Add as you go', 'Tap + Add on any list. Everything works offline.'],
  [
    'Put it on your home screen',
    'iPhone: in Safari tap Share, then Add to Home Screen. Android: tap Install below or use the browser menu.',
  ],
]

export let prompt_

export function Guide() {
  const [i, setI] = useState(localStorage.guided ? -1 : 0)
  if (i < 0) return null
  const done = () => {
    localStorage.guided = '1'
    setI(-1)
  }
  return (
    <div className="cheer" role="dialog" aria-modal="true" aria-label={STEPS[i][0]}>
      <section>
        <Snail w={120} />
        <h2>{STEPS[i][0]}</h2>
        <p>{STEPS[i][1]}</p>
        {i === 2 && (
          <button className="add" onClick={() => prompt_?.prompt()}>
            Install
          </button>
        )}
        <button autoFocus onClick={() => (i < 2 ? setI(i + 1) : done())}>
          {i < 2 ? 'Next' : 'Start'}
        </button>
        <button className="soft" onClick={done}>
          Skip
        </button>
      </section>
    </div>
  )
}

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  prompt_ = e
})
