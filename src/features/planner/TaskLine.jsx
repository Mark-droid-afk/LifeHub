import { save } from '../../infrastructure/database.js'
import { cheer } from '../../shared/ui/cheer.js'

export const next = (date, r) => {
  const [y, m, d] = date.split('-').map(Number)
  const x =
    r === 'monthly'
      ? new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()))
      : new Date(y, m - 1, d + (r === 'weekly' ? 7 : 1))
  return x.toLocaleDateString('en-CA')
}

export function TaskLine({ user, task }) {
  const d = task.data,
    subs = (d.subtasks || '').split('\n').filter(Boolean),
    ticked = d.subdone || []
  async function toggle(checked) {
    const spawn = checked && d.repeat && d.repeat !== 'never' && !d.spawned
    await save(
      user,
      'task',
      {
        ...d,
        done: checked ? new Date().toLocaleDateString('en-CA') : '',
        spawned: d.spawned || spawn,
      },
      task.id,
    )
    if (spawn)
      await save(user, 'task', {
        ...d,
        date: next(d.date, d.repeat),
        done: '',
        subdone: [],
        spawned: false,
      })
    if (checked) cheer()
  }
  return (
    <>
      <label className="check">
        <input type="checkbox" checked={!!d.done} onChange={(e) => toggle(e.target.checked)} />
        <span>
          <strong>{d.name}</strong>
          <br />
          <small>
            {[d.date, d.priority, d.project, d.repeat !== 'never' && d.repeat]
              .filter(Boolean)
              .join(', ')}
          </small>
        </span>
      </label>
      {subs.map((s, i) => (
        <label key={i} className="check sub">
          <input
            type="checkbox"
            checked={ticked.includes(s)}
            onChange={() =>
              save(
                user,
                'task',
                {
                  ...d,
                  subdone: ticked.includes(s) ? ticked.filter((x) => x !== s) : [...ticked, s],
                },
                task.id,
              )
            }
          />
          {s}
        </label>
      ))}
    </>
  )
}
