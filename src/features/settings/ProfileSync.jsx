import { useEffect } from 'react'
import { save } from '../../infrastructure/database.js'

export function ProfileSync({ user, of }) {
  const record = of('profile')[0],
    photo = record?.data.photo
  useEffect(() => {
    const upload = () =>
      user !== 'local' && save(user, 'profile', { photo: localStorage.avatar }, user)
    addEventListener('avatar-picked', upload)
    return () => removeEventListener('avatar-picked', upload)
  }, [user])
  useEffect(() => {
    if (photo?.startsWith('data:image/jpeg;base64,') && photo !== localStorage.avatar) {
      localStorage.avatar = photo
      dispatchEvent(new Event('avatar'))
    }
  }, [photo])
  return null
}
