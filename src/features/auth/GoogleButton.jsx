import { supabase } from '../../infrastructure/database.js'

export function GoogleButton({ onError }) {
  return (
    <button
      type="button"
      className="google"
      onClick={async () => {
        if (!supabase) return onError('Add your Supabase keys first.')
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: location.origin },
        })
        if (error) onError(error.message)
      }}
    >
      <b aria-hidden="true">G</b> Continue with Google
    </button>
  )
}
