import { useState } from 'react'
import { unsafe, sanitize, fieldError } from '../../domain/validation.js'
import { askAI } from '../../infrastructure/ai.js'
import { quickParse } from '../../domain/predict.js'
import { today, peso } from '../../domain/format.js'
import { save } from '../../infrastructure/database.js'

export const CATS = ['Food', 'Transport', 'Bills', 'Health', 'Shopping', 'Fun', 'Others', 'Income']

export const summary = (of) => {
  const month = {}
  for (const t of of('tx')) {
    const k = `${t.data.date.slice(0, 7)} ${t.data.kind} ${t.data.category}`
    month[k] = (month[k] || 0) + t.data.amount / 100
  }
  return JSON.stringify({
    totals: month,
    openTasks: of('task').filter((t) => !t.data.done).length,
    habits: of('habit').map((h) => ({
      kind: h.data.category,
      last7: (h.data.days || []).slice(-7).length,
    })),
  })
}

export function Assistant({ user, of }) {
  const [text, setText] = useState(''),
    [draft, setDraft] = useState(),
    [reply, setReply] = useState(''),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false)
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const ai = !!localStorage.aiOn && user !== 'local'
  const bad = text && unsafe(text)
  function listen() {
    const r = new Speech()
    r.lang = 'en-PH'
    setMsg('Listening…')
    r.onresult = (e) => {
      setText(e.results[0][0].transcript)
      setMsg('Check the words, then press Prepare.')
    }
    r.onerror = () => setMsg('Could not hear you. Allow the microphone or type instead.')
    r.start()
  }
  async function run(job) {
    setBusy(true)
    setMsg('')
    setReply('')
    setDraft()
    try {
      if (job === 'parse') {
        const d = ai ? await askAI('parse', text) : quickParse(text)
        const title = sanitize(d.title || text).slice(0, 100),
          date = /^\d{4}-\d\d-\d\d$/.test(d.date) ? d.date : today()
        if (
          !['expense', 'income', 'task'].includes(d.kind) ||
          fieldError('name', 'Title', 'text', title) ||
          (d.kind !== 'task' && !(+d.amount > 0 && +d.amount < 1e9))
        )
          throw Error('I could not read that. Try “lunch 120”.')
        setDraft({
          kind: d.kind,
          title,
          date,
          amount: +d.amount || 0,
          category:
            d.kind === 'income' ? 'Income' : CATS.includes(d.category) ? d.category : 'Shopping',
        })
      } else
        setReply(
          sanitize(
            String(
              await askAI(
                job,
                job === 'ask' ? `Question: ${text}\nData: ${summary(of)}` : summary(of),
              ),
            ),
          ),
        )
    } catch (e) {
      setMsg(e.message)
    }
    setBusy(false)
  }
  async function confirmDraft() {
    const d = draft
    if (d.kind === 'task')
      await save(user, 'task', {
        name: d.title,
        date: d.date,
        time: '',
        priority: 'normal',
        repeat: 'never',
        done: '',
      })
    else
      await save(user, 'tx', {
        kind: d.kind,
        amount: Math.round(d.amount * 100),
        category: d.category,
        note: d.title,
        date: d.date,
        account: '',
      })
    setDraft()
    setText('')
    setMsg('Saved.')
  }
  return (
    <section className="wide">
      <h2>{ai ? 'AI assistant' : 'Quick assistant'}</h2>
      <label>
        Type or say it
        <input
          maxLength={300}
          value={text}
          placeholder="lunch 120, or dentist tomorrow"
          onChange={(e) => setText(e.target.value)}
        />
        {bad && <span className="err">Code or database commands are not allowed.</span>}
      </label>
      <div className="acts">
        {Speech && (
          <button className="soft" onClick={listen}>
            Speak
          </button>
        )}
        <button disabled={busy || !text.trim() || bad} onClick={() => run('parse')}>
          Prepare
        </button>
        {ai && (
          <>
            <button
              className="soft"
              disabled={busy || !text.trim() || bad}
              onClick={() => run('ask')}
            >
              Ask my data
            </button>
            <button className="soft" disabled={busy} onClick={() => run('coach')}>
              Weekly coach
            </button>
          </>
        )}
      </div>
      {draft && (
        <div className="tile">
          <strong>
            {draft.kind === 'task' ? 'Task' : draft.kind}: {draft.title}
          </strong>
          <div>
            {draft.kind !== 'task' && `${peso(draft.amount * 100)}, ${draft.category}, `}
            {draft.date}
          </div>
          <div className="acts">
            <button className="add" onClick={confirmDraft}>
              Save
            </button>
            <button className="soft" onClick={() => setDraft()}>
              Discard
            </button>
          </div>
        </div>
      )}
      {reply && (
        <p>
          {reply}
          <br />
          <small>AI generated. Check before acting.</small>
        </p>
      )}
      <small role="status">
        {busy ? 'Thinking…' : msg || (ai ? '' : 'Turn on AI in Settings for better understanding.')}
      </small>
    </section>
  )
}
