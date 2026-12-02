import type { Todo } from '../event-form/types'

type Props = {
  todos: Todo[]
  onToggle: (id: number) => void
}

export default function TodoOverview({ todos, onToggle }: Props) {
  const doneCount = todos.filter((t) => t.done).length

  return (
    <section className="border-t border-line pt-6">
      <h2 className="font-display text-[30px] font-extrabold leading-[44px] text-ink">Att göra</h2>
      <p className="mt-1 text-base text-muted">
        {todos.length} uppgifter · {doneCount} färdig
      </p>
      <p className="mt-1 text-sm text-muted">
        Bocka av uppgifter här. Ändra listan i redigeringssidan.
      </p>

      <ul className="mt-6 overflow-hidden rounded-[5px] border border-line bg-[#fcfaf5]">
        {todos.map((todo) => (
          <li key={todo.id} className="border-b border-line last:border-b-0">
            <label className="flex cursor-pointer items-start gap-4 px-4 py-3.5">
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => onToggle(todo.id)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ink"
              />
              <div>
                <p
                  className={`text-base font-bold ${todo.done ? 'text-muted line-through' : 'text-ink'}`}
                >
                  {todo.title}
                </p>
                <p className="text-sm text-muted">{todo.description}</p>
              </div>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
