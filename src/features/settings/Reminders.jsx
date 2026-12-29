import { List } from '../../shared/ui/List.jsx'

export function Reminders({ user, of }) {
  return (
    <List
      user={user}
      type="prefs"
      items={of('prefs')}
      line={(i) => (
        <>
          Quiet {i.data.quietFrom}:00 to {i.data.quietTo}:00, water{' '}
          {i.data.water ? `every ${i.data.water} h` : 'off'}
        </>
      )}
    />
  )
}
