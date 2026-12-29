import { Avatar } from '../../shared/ui/Avatar.jsx'
import { Icon } from '../../shared/ui/Icon.jsx'

export function ProfileCard({ user, of }) {
  const done = of('task').filter((t) => t.data.done).length
  const rows = [
    ['Entries in Funds', of('tx').length],
    ['Goals', of('goal').length],
    ['Saved trips', of('trip').length],
  ]
  return (
    <section className="wide profile">
      <Avatar pick />
      <h2>{localStorage.profileName || 'LifeHub user'}</h2>
      {localStorage.city && (
        <small className="with-icon">
          <Icon name="pin" />
          {localStorage.city}
        </small>
      )}
      <small>{user === 'local' ? 'On this device' : 'Synced account'}</small>
      <div className="trio">
        <div>
          <b>{done}</b>Tasks done
        </div>
        <div>
          <b>{of('habit').length}</b>Habits
        </div>
        <div>
          <b>{of('exercise').length}</b>Workouts
        </div>
      </div>
      {rows.map(([l, v]) => (
        <div key={l} className="row tile">
          <span>{l}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </section>
  )
}
