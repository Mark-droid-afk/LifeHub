import { List } from './List.jsx'

export const L = ({ user, of, type, line }) => (
  <List user={user} type={type} items={of(type)} line={line} />
)
