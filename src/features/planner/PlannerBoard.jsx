import { today } from '../../domain/format.js'
import { useState, useRef } from 'react'
import { fieldError, sanitize } from '../../domain/validation.js'
import { save } from '../../infrastructure/database.js'
import { PLAN } from '../../domain/colors.js'
import { TaskLine } from './TaskLine.jsx'

export const TYPES = ['task', 'note', 'event', 'appointment', 'others'],
  cap = (s) => s[0].toUpperCase() + s.slice(1)

export const blank = {
  kind: 'task',
  other: '',
  name: '',
  time: '',
  priority: 'normal',
  project: '',
  repeat: 'never',
  subtasks: '',
}

export function PlannerBoard({ user, of }) {
  const now = today(),
    [day, setDay] = useState(now),
    [open, setOpen] = useState(false),
    [f, setF] = useState(blank)
  const [view, setView] = useState('day'),
    [filter, setFilter] = useState('all'),
    last = useRef({})
  const items = [...of('task'), ...of('note'), ...of('plan'), ...of('bill')].map((i) => ({
    ...i,
    kind: i.type === 'plan' ? i.data.kind : i.type,
  }))
  const [y, m] = day.split('-').map(Number),
    first = (new Date(y, m - 1, 1).getDay() + 6) % 7
  const month = (n) => setDay(new Date(y, m - 1 + n, 1).toLocaleDateString('en-CA'))
  function tap(d) {
    setDay(d)
    setView('day')
    if (last.current.d === d && Date.now() - last.current.t < 600 && d >= now) {
      setF(blank)
      setOpen(true)
    }
    last.current = { d, t: Date.now() }
  }
  const error =
    fieldError('name', 'Title', 'text', f.name) ||
    fieldError('name', 'Type', 'text', f.other) ||
    fieldError('name', 'Project', 'text', f.project) ||
    fieldError('text', 'Subtasks', 'area', f.subtasks)
  const invalid = !!error || !f.name.trim() || (f.kind === 'others' && !f.other.trim())
  async function add(e) {
    e.preventDefault()
    if (invalid || day < now) return
    const base = { name: sanitize(f.name).trim(), date: day, time: f.time }
    if (f.kind === 'task')
      await save(user, 'task', {
        ...base,
        priority: f.priority,
        repeat: f.repeat,
        project: sanitize(f.project).trim(),
        subtasks: sanitize(f.subtasks).trim(),
        done: '',
      })
    else if (f.kind === 'note') await save(user, 'note', { ...base, text: '' })
    else await save(user, 'plan', { ...base, kind: f.kind, other: sanitize(f.other).trim() })
    setOpen(false)
  }
  const field = (k, label, type = 'text') => (
    <label>
      {label}
      <input
        type={type}
        maxLength={100}
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
      />
    </label>
  )
  const select = (label, value, set, options) => (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {cap(o)}
          </option>
        ))}
      </select>
    </label>
  )
  const shown = items
    .filter((i) => filter === 'all' || i.kind === filter)
    .filter((i) =>
      view === 'day'
        ? i.data.date === day
        : view === 'upcoming'
          ? i.data.date >= now && !i.data.done
          : !i.data.date || i.data.date < now || i.data.done,
    )
    .sort((a, b) => (a.data.date + a.data.time).localeCompare(b.data.date + b.data.time))
  return (
    <>
      <section className="wide">
        <div className="row">
          <button className="soft" aria-label="Previous month" onClick={() => month(-1)}>
            ‹
          </button>
          <h2>{new Date(y, m - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2>
          <button className="soft" aria-label="Next month" onClick={() => month(1)}>
            ›
          </button>
        </div>
        <div className="month plan">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <b key={d}>{d}</b>
          ))}
          {Array.from({ length: first }, (_, i) => (
            <span key={'x' + i} />
          ))}
          {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => {
            const d = `${day.slice(0, 7)}-${String(i + 1).padStart(2, '0')}`,
              mine = items.filter((x) => x.data.date === d)
            return (
              <button
                key={d}
                aria-label={`${d}${mine.length ? ', ' + mine.length + ' plans' : ''}`}
                className={[d === day && 'on', d < now && 'past'].filter(Boolean).join(' ')}
                style={mine.length ? { background: PLAN[mine[0].kind] + '33' } : undefined}
                onClick={() => tap(d)}
              >
                {i + 1}
                <span className="marks">
                  {[...new Set(mine.map((x) => x.kind))].map((k) => (
                    <i key={k} style={{ background: PLAN[k] }} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
        <ul className="legend">
          {Object.entries(PLAN).map(([k, c]) => (
            <li key={k}>
              <span style={{ background: c }} />
              {cap(k)}
            </li>
          ))}
        </ul>
        <small>
          {day < now
            ? 'This day has passed. You can view it only.'
            : 'Double-click a date to add a plan.'}
        </small>
      </section>
      <section className="wide">
        <div className="filters">
          {select('Show', view, setView, ['day', 'upcoming', 'history'])}
          {select('Type', filter, setFilter, ['all', ...TYPES, 'bill'])}
        </div>
        {!shown.length && <div className="empty">No data yet.</div>}
        {shown.map((i) => (
          <div
            key={i.id}
            className="row item"
            style={{ borderLeft: `4px solid ${PLAN[i.kind]}`, paddingLeft: 10 }}
          >
            {i.type === 'task' && (i.data.date >= now || !i.data.done) ? (
              <div>
                <TaskLine user={user} task={i} />
              </div>
            ) : (
              <span>
                <strong>{i.data.name}</strong>
                <br />
                <small>
                  {[i.data.other || cap(i.kind), i.data.date, i.data.time, i.data.done && 'done']
                    .filter(Boolean)
                    .join(', ')}
                </small>
              </span>
            )}
            {i.type !== 'bill' && i.data.date >= now && (
              <button
                className="soft"
                onClick={() => confirm('Remove this?') && save(user, i.type, i.data, i.id, true)}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </section>
      {open && (
        <div className="cheer" role="dialog" aria-modal="true" aria-label={'Add on ' + day}>
          <form className="modal" onSubmit={add}>
            <h2>Plan for {day}</h2>
            {select('Type', f.kind, (v) => setF({ ...f, kind: v }), TYPES)}
            {f.kind === 'others' && field('other', 'What kind of plan? *')}
            {field('name', 'Title *')}
            {field('time', 'Time', 'time')}
            {f.kind === 'task' && (
              <>
                {select('Priority', f.priority, (v) => setF({ ...f, priority: v }), [
                  'normal',
                  'high',
                  'low',
                ])}
                {select('Repeats', f.repeat, (v) => setF({ ...f, repeat: v }), [
                  'never',
                  'daily',
                  'weekly',
                  'monthly',
                ])}
                {field('project', 'Project')}
                <label>
                  Subtasks, one per line
                  <textarea
                    rows="3"
                    value={f.subtasks}
                    onChange={(e) => setF({ ...f, subtasks: e.target.value })}
                  />
                </label>
              </>
            )}
            {error && f.name && <span className="err">{error}</span>}
            <button className="add" disabled={invalid}>
              Save
            </button>
            <button type="button" className="soft" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </form>
        </div>
      )}
    </>
  )
}
