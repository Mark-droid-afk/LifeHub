import { Snail } from '../../shared/ui/Snail.jsx'

export function OnboardingPage({ done }) {
  return (
    <main className="screen welcome">
      <h1>
        You’re in!
        <br />
        Welcome home.
      </h1>
      <div className="center">
        <div className="crawl">
          <Snail w={200} />
        </div>
        <p>Your account is ready.</p>
      </div>
      <section>
        <div>
          <strong>1. Funds</strong> Add an account, then a budget.
        </div>
        <div>
          <strong>2. Planner</strong> Tap a date and add a task.
        </div>
        <div>
          <strong>3. Habits</strong> Start with one small habit.
        </div>
      </section>
      <button className="add" onClick={done}>
        Start using LifeHub
      </button>
    </main>
  )
}
