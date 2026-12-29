import { useState } from 'react'

export function Language() {
  const [lang, setLang] = useState(localStorage.lang || 'en')
  return (
    <section>
      <h2>Language</h2>
      <label>
        Menus and buttons
        <select
          value={lang}
          onChange={(e) => {
            localStorage.lang = e.target.value
            setLang(e.target.value)
            location.reload()
          }}
        >
          <option value="en">English</option>
          <option value="tl">Filipino</option>
        </select>
      </label>
    </section>
  )
}
