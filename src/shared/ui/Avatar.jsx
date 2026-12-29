import { useState, useEffect } from 'react'

export function Avatar({ pick }) {
  const [src, setSrc] = useState(localStorage.avatar || '')
  useEffect(() => {
    const f = () => setSrc(localStorage.avatar || '')
    addEventListener('avatar', f)
    return () => removeEventListener('avatar', f)
  }, [])
  async function change(e) {
    const file = e.target.files[0]
    if (!file || !file.type.startsWith('image/') || file.size > 1e7) return
    const img = await createImageBitmap(file),
      side = Math.min(img.width, img.height),
      c = document.createElement('canvas')
    c.width = c.height = 256
    c.getContext('2d').drawImage(
      img,
      (img.width - side) / 2,
      (img.height - side) / 2,
      side,
      side,
      0,
      0,
      256,
      256,
    )
    localStorage.avatar = c.toDataURL('image/jpeg', 0.8)
    setSrc(localStorage.avatar)
    dispatchEvent(new Event('avatar'))
    dispatchEvent(new Event('avatar-picked'))
  }
  const pic = src.startsWith('data:image/jpeg;base64,') ? (
    <img src={src} alt="Profile" />
  ) : (
    <svg viewBox="0 0 24 24" role="img" aria-label="Default profile">
      <circle cx="12" cy="9" r="4" />
      <path d="M4 21c1-5 15-5 16 0" />
    </svg>
  )
  return pick ? (
    <label className="avatar big">
      {pic}
      <span>Change photo</span>
      <input type="file" accept="image/*" onChange={change} hidden />
    </label>
  ) : (
    <span className="avatar">{pic}</span>
  )
}
