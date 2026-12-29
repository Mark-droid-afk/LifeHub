import { useState, useEffect } from 'react'
import { Form } from './Form.jsx'
import { TYPES } from '../../domain/recordTypes.js'
import { Snail } from './Snail.jsx'
import { save } from '../../infrastructure/database.js'

export function List({ user, type, items, accounts, line, extra }) {
  const [edit, setEdit] = useState(),
    [undo, setUndo] = useState()
  useEffect(() => {
    const open = () => {
      setEdit(null)
      setTimeout(
        () => document.getElementById('list-' + type)?.scrollIntoView({ behavior: 'smooth' }),
        80,
      )
    }
    addEventListener('add:' + type, open)
    return () => removeEventListener('add:' + type, open)
  }, [type])
  if (edit !== undefined)
    return (
      <div id={'list-' + type}>
        <Form
          user={user}
          type={type}
          item={edit || undefined}
          accounts={accounts}
          done={() => setEdit(undefined)}
        />
      </div>
    )
  return (
    <section id={'list-' + type}>
      <div className="row">
        <h2>{TYPES[type][0]}</h2>
        <button className="add" onClick={() => setEdit(null)}>
          + Add
        </button>
      </div>
      {!items.length && (
        <div className="empty">
          <Snail />
          Nothing here yet. Tap + Add to start.
        </div>
      )}
      {items.map((i) => (
        <div key={i.id} className="item">
          <div>{line(i)}</div>
          {i.data.photo && <img className="photo" src={i.data.photo} alt="Attached" />}
          <div className="acts">
            {extra?.(i)}
            <button className="soft" onClick={() => setEdit(i)}>
              Edit
            </button>
            <button
              className="soft"
              onClick={async () => {
                if (confirm('Remove this?')) {
                  await save(user, type, i.data, i.id, true)
                  setUndo(i)
                  setTimeout(() => setUndo(), 10000)
                }
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      {undo && (
        <button
          onClick={() => {
            save(user, type, undo.data, undo.id)
            setUndo()
          }}
        >
          Undo remove
        </button>
      )}
    </section>
  )
}
