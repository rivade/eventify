import { useState } from 'react'
import { Link } from 'react-router'
import type { Todo } from '../components/event-form/types'
import EventFacts from '../components/event-view/event-facts'
import EventPoster from '../components/event-view/event-poster'
import InterestForm from '../components/event-view/interest-form'
import OrganizerPanel from '../components/event-view/organizer-panel'

const event = {
  title: 'Keramikworkshop',
  when: 'Lör 21 juni · 14.00',
  place: 'Meddelas via e-post',
  price: '180 kr',
  posterText: 'Skapa\nmed lera.',
  description: [
    'En eftermiddag med händerna i leran. Vi provar enkla tekniker och formar något eget i lugnt tempo, med plats för både skapande och samtal.',
    'Du behöver inga förkunskaper. Kom själv eller ta med en vän – alla är välkomna.',
  ],
}

const placeholderTodos: Todo[] = [
  { id: 1, title: 'Boka lokal', description: 'Bekräfta bokningen med lokalen.', done: true },
  { id: 2, title: 'Ordna fika', description: 'Köp kaffe och något gott till alla.', done: false },
  {
    id: 3,
    title: 'Skicka inbjudningar',
    description: 'Skicka ut tid, plats och övrig information.',
    done: false,
  },
]

export default function EventView({ isOrganizer = true }: { isOrganizer?: boolean }) {
  const [todos, setTodos] = useState<Todo[]>(placeholderTodos)

  const toggleTodo = (id: number) =>
    setTodos((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))

  return (
    <div className="mx-auto max-w-[1312px] px-6 pb-16 pt-9 md:px-0">
      <Link to="/events" className="text-base font-bold text-ink underline">
        ← Alla event
      </Link>

      <h1 className="mt-8 font-display text-6xl font-extrabold leading-[1.4] tracking-[-2.3px] text-ink md:text-[72px]">
        {event.title}
      </h1>
      <p className="mt-0 text-[19px] text-muted">
        {event.when}
        <span className="mx-6">/</span>
        {event.price}
      </p>

      <div className="mt-9 grid items-start gap-12 lg:grid-cols-[minmax(0,776px)_1fr]">
        <div>
          <EventPoster text={event.posterText} />
          <h2 className="mt-10 font-display text-[30px] font-extrabold leading-[42px] text-ink">
            Om eventet
          </h2>
          <div className="mt-4 flex max-w-[752px] flex-col gap-6 text-[19px] leading-[29px] text-ink">
            {event.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-12">
            <EventFacts when={event.when} place={event.place} price={event.price} />
          </div>
        </div>

        {isOrganizer ? <OrganizerPanel todos={todos} onToggleTodo={toggleTodo} /> : <InterestForm />}
      </div>
    </div>
  )
}
