import { today } from '../../domain/format.js'
import { monthlyNeed } from '../../domain/insights.js'

export const GoalTip = ({ d }) =>
  d.date > today() && d.done < d.target ? (
    <small>Add about {monthlyNeed(d).toLocaleString()} a month to finish on time.</small>
  ) : null
