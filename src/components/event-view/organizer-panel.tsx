import { Link } from 'react-router'
import type { Todo } from '../event-form/types'
import TodoOverview from './todo-overview'

type Props = {
  todos: Todo[]
  onToggleTodo: (id: number) => void
}

export default function OrganizerPanel({ todos, onToggleTodo }: Props) {
  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-[7px] border border-line bg-card px-8 py-7">
        <h2 className="font-display text-[32px] font-extrabold leading-[45px] text-ink">
          Du är arrangör
        </h2>
        <p className="mb-6 mt-3 text-[17px] leading-[26px] text-muted">
          Uppdatera detaljer, hantera medlemmar och planera inför eventet.
        </p>
        <Link
          to="/events/edit"
          className="block w-full rounded-md bg-ink px-6 py-4 text-center text-[17px] font-bold text-cream"
        >
          Redigera event
        </Link>
      </div>
      <TodoOverview todos={todos} onToggle={onToggleTodo} />
    </div>
  )
}
