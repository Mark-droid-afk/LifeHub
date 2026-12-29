import { supabase } from './database.js'
import { today } from '../domain/format.js'

export async function askAI(task, input) {
  if (!supabase) throw Error('Sign in to use AI.')
  const { data, error } = await supabase.functions.invoke('ai', {
    body: { task, input: String(input).slice(0, 1500), today: today() },
  })
  if (error)
    throw Error(
      error.context?.status === 429
        ? 'Free AI limit reached. Try again later.'
        : 'AI is not available. Check that you are online and signed in.',
    )
  return data.result
}
