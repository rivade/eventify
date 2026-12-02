import { useState } from 'react'
import type { Todo } from './types'

const cell =
  'w-full rounded-[4px] border border-[#d8d8cb] bg-[#fcfaf5] px-2.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none'

type Props = {
  todos: Todo[]
  onChange: (todos: Todo[]) => void
  isEditing: boolean
}

export default function TodoList({ todos, onChange, isEditing }: Props) {
  const [draftTitle, setDraftTitle] = useState('')
  const [draftDescription, setDraftDescription] = useState('')
  const [draftDone, setDraftDone] = useState(false)

  const doneCount = todos.filter((t) => t.done).length

  const update = (id: number, patch: Partial<Todo>) =>
    onChange(todos.map((t) => (t.id === id ? { ...t, ...patch } : t)))

  const addDraft = () => {
    if (!draftTitle.trim()) return
    onChange([
      ...todos,
      {
        id: Date.now(),
        title: draftTitle.trim(),
        description: draftDescription.trim(),
        done: draftDone,
      },
    ])
    setDraftTitle('')
    setDraftDescription('')
    setDraftDone(false)
  }

  return (
    <section className="border-t border-line pt-6">
      <h2 className="font-display text-[30px] font-extrabold leading-[44px] text-ink">Att göra</h2>
      <p className="mt-1 text-base text-muted">
        {todos.length} uppgifter · {doneCount} färdig
      </p>
      {isEditing && (
        <p className="mt-1 text-sm text-muted">Ändra direkt i fälten eller lägg till en uppgift.</p>
      )}

      <div className="mt-6 overflow-x-auto rounded-[5px] border border-line bg-[#f2f0e8]">
        <div className="grid min-w-[560px] grid-cols-[180px_1fr_72px_72px] items-center gap-4 border-b border-line bg-[#eeece2] px-3 py-3.5 text-sm font-bold text-ink">
          <span>Titel</span>
          <span>Beskrivning</span>
          <span>{isEditing ? 'Färdig' : 'Färdigt?'}</span>
          <span />
        </div>

        {todos.map((todo) => (
          <div
            key={todo.id}
            className="grid min-w-[560px] grid-cols-[180px_1fr_72px_72px] items-center gap-4 border-b border-line bg-[#fcfaf5] px-3 py-2.5"
          >
            <input
              aria-label="Titel"
              value={todo.title}
              onChange={(e) => update(todo.id, { title: e.target.value })}
              className={cell}
            />
            <input
              aria-label="Beskrivning"
              value={todo.description}
              onChange={(e) => update(todo.id, { description: e.target.value })}
              className={cell}
            />
            <input
              type="checkbox"
              aria-label="Färdig"
              checked={todo.done}
              onChange={(e) => update(todo.id, { done: e.target.checked })}
              className="ml-3 h-5 w-5 cursor-pointer accent-ink"
            />
            <button
              type="button"
              onClick={() => onChange(todos.filter((t) => t.id !== todo.id))}
              className="text-left text-xs font-bold text-muted hover:text-ink"
            >
              Ta bort
            </button>
          </div>
        ))}

        <div className="grid min-w-[560px] grid-cols-[180px_1fr_72px_72px] items-center gap-4 px-3 py-2.5">
          <input
            aria-label="Ny uppgift, titel"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Titel på uppgiften"
            className={cell}
          />
          <input
            aria-label="Ny uppgift, beskrivning"
            value={draftDescription}
            onChange={(e) => setDraftDescription(e.target.value)}
            placeholder="Beskrivning"
            className={cell}
          />
          <input
            type="checkbox"
            aria-label="Ny uppgift färdig"
            checked={draftDone}
            onChange={(e) => setDraftDone(e.target.checked)}
            className="ml-3 h-5 w-5 cursor-pointer accent-ink"
          />
          <span />
        </div>
      </div>

      <button
        type="button"
        onClick={addDraft}
        className="mt-5 rounded-[5px] border border-ink px-6 py-3 text-base font-bold text-ink"
      >
        Lägg till uppgift
      </button>
    </section>
  )
}
