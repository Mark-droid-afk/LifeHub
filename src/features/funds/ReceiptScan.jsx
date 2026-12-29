import { useState } from 'react'
import { askAI } from '../../infrastructure/ai.js'
import { unsafe } from '../../domain/validation.js'
import { save } from '../../infrastructure/database.js'
import { today } from '../../domain/format.js'

export function ReceiptScan({ user }) {
  const [amount, setAmount] = useState(''),
    [msg, setMsg] = useState('')
  const [cat, setCat] = useState('Shopping'),
    [store, setStore] = useState('')
  async function scan(e) {
    const file = e.target.files[0]
    if (!file || file.size > 1e7) return
    setMsg('Reading… the first time needs internet.')
    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker('eng'),
        { data } = await worker.recognize(file)
      await worker.terminate()
      const lines = data.text.split('\n'),
        totals = lines.filter((l) => /total|amount due/i.test(l) && !/sub/i.test(l))
      const found = (
        (totals.length ? totals : lines).join(' ').match(/\d[\d,]*\.\d{2}/g) || []
      ).map((x) => +x.replaceAll(',', ''))
      if (localStorage.aiOn && user !== 'local')
        try {
          const r = await askAI('receipt', data.text)
          if (+r.total > 0) {
            setAmount(String(+r.total))
            setCat(
              ['Food', 'Transport', 'Bills', 'Health', 'Shopping', 'Fun', 'Others'].includes(
                r.category,
              )
                ? r.category
                : 'Shopping',
            )
            setStore(unsafe(String(r.store)) ? '' : String(r.store || '').slice(0, 80))
            return setMsg(`AI read ${String(r.category)}. Check before saving.`)
          }
        } catch {
          /* fall back to the plain reading below */
        }
      if (found.length) {
        setAmount(String(Math.max(...found)))
        setMsg('Check the amount before saving.')
      } else setMsg('No amount found. Type it instead.')
    } catch {
      setMsg('Could not read the receipt. Check your connection.')
    }
  }
  const valid = /^\d{1,9}(\.\d{1,2})?$/.test(amount) && +amount > 0
  return (
    <section>
      <h2>Scan a receipt</h2>
      <label>
        Photo
        <input type="file" accept="image/*" capture="environment" onChange={scan} />
      </label>
      <small role="status">{msg}</small>
      {msg && (
        <>
          <label>
            Amount
            <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <button
            className="add"
            disabled={!valid}
            onClick={async () => {
              await save(user, 'tx', {
                kind: 'expense',
                amount: Math.round(+amount * 100),
                category: cat,
                note: store || 'Scanned receipt',
                date: today(),
                account: '',
              })
              setAmount('')
              setMsg('')
            }}
          >
            Save expense
          </button>
        </>
      )}
    </section>
  )
}
