import { save } from '../../infrastructure/database.js'

export const IDEAS = [
  ['Drink water', 'Health'],
  ['Walk 20 minutes', 'Fitness'],
  ['Meditate', 'Mind'],
  ['Read 10 pages', 'Study'],
  ['Log spending', 'Money'],
  ['Tidy for 10 minutes', 'Home'],
]

export function HabitIdeas({ user, of }) {
  const have = of('habit').map((h) => h.data.name)
  return (
    <section>
      <h2>Quick habits</h2>
      <div className="acts">
        {IDEAS.filter((i) => !have.includes(i[0])).map(([name, category]) => (
          <button
            key={name}
            className="soft"
            onClick={() => save(user, 'habit', { name, category, rest: 'none', days: [] })}
          >
            + {name}
          </button>
        ))}
      </div>
    </section>
  )
}
