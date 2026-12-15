import { Link } from 'react-router'
import type { Person, Todo } from '../event-form/types'
import MembersOverview from './members-overview'
import TodoOverview from './todo-overview'

type Props = {
  eventId: number
  todos: Todo[]
  members: Person[]
  onToggleTodo: (id: number) => void
  onDelete: () => void
}

export default function OrganizerPanel({ eventId, todos, members, onToggleTodo, onDelete }: Props) {
  const handleDelete = () => {
    if (confirm('Är du säker på att du vill ta bort det här eventet? Relaterad data tas också bort.')) {
      onDelete()
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-[7px] border border-line bg-card px-8 py-7">
        <h2 className="font-display text-[32px] font-extrabold leading-[45px] text-ink">
          Du är arrangör
        </h2>
        <p className="mb-6 mt-3 text-[17px] leading-[26px] text-muted">
          Uppdatera detaljer, hantera medlemmar och planera inför eventet.
        </p>
        <div className="flex gap-3">
          <Link
            to={`/events/edit/${eventId}`}
            className="block flex-1 rounded-md bg-ink px-6 py-4 text-center text-[17px] font-bold text-cream"
          >
            Redigera event
          </Link>
          <button
            onClick={handleDelete}
            className="rounded-md bg-brand px-6 py-4 text-[17px] font-bold text-card hover:bg-opacity-90"
          >
            Ta bort event
          </button>
        </div>
      </div>
      <MembersOverview members={members} />
      <TodoOverview todos={todos} onToggle={onToggleTodo} />
    </div>
  )
}
