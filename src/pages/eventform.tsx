import { useAuth0 } from '@auth0/auth0-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import EventDetailsFields from '../components/event-form/event-details-fields'
import FormActions from '../components/event-form/form-actions'
import { createEvent } from '../components/event-form/form-submit'
import MembersPanel from '../components/event-form/members/members-panel'
import TodoList from '../components/event-form/todo-list'
import type { EventDetails, Person, Todo, TodoDraft } from '../components/event-form/types'

const editingDetails: EventDetails = {
  title: 'Keramikworkshop',
  description:
    'En eftermiddag med händerna i leran. Vi provar enkla tekniker och formar något eget i lugnt tempo, med plats för både skapande och samtal.\n\nDu behöver inga förkunskaper. Kom själv eller ta med en vän – alla är välkomna.',
  date: '2026-06-21',
  time: '14:00',
  price: '180',
  isPrivate: false,
}

const emptyDetails: EventDetails = {
  title: '',
  description: '',
  date: '',
  time: '',
  price: '',
  isPrivate: false,
}

const initialTodos: Todo[] = [
  { id: 1, title: 'Boka lokal', description: 'Bekräfta bokningen med lokalen.', done: true },
  { id: 2, title: 'Ordna fika', description: 'Köp kaffe och något gott till alla.', done: false },
  {
    id: 3,
    title: 'Skicka inbjudningar',
    description: 'Skicka ut tid, plats och övrig information.',
    done: false,
  },
]

const initialMembers: Person[] = [
  { id: 1, name: 'Anna Andersson', email: 'anna.a@exempel.se' },
  { id: 2, name: 'Erik Nilsson', email: 'erik.n@exempel.se' },
  { id: 3, name: 'Maja Berg', email: 'maja.b@exempel.se' },
]

const initialInterested: Person[] = [
  { id: 4, name: 'Sara Lind', email: 'sara.lind@exempel.se' },
  { id: 5, name: 'Omar Hassan', email: 'omar.h@exempel.se' },
  { id: 6, name: 'Elin Sjöberg', email: 'elin.s@exempel.se' },
]

export default function EventForm({ isEditing = false }: { isEditing?: boolean }) {
  const { isAuthenticated, isLoading, user } = useAuth0()
  const [details, setDetails] = useState<EventDetails>(isEditing ? editingDetails : emptyDetails)
  const [todos, setTodos] = useState<Todo[]>(isEditing ? initialTodos : [])
  const [draftTodo, setDraftTodo] = useState<TodoDraft>({ title: '', description: '', done: false })
  const [members, setMembers] = useState<Person[]>(isEditing ? initialMembers : [])
  const [interested, setInterested] = useState<Person[]>(isEditing ? initialInterested : [])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [createdEventId, setCreatedEventId] = useState<number | null>(null)
  const submitting = useRef(false)

  const addMember = (person: Person) => {
    setInterested((list) => list.filter((p) => p.id !== person.id))
    setMembers((list) => [...list, person])
  }

  const removeMember = (person: Person) => {
    setMembers((list) => list.filter((p) => p.id !== person.id))
    setInterested((list) => [...list, person])
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isEditing || submitting.current || createdEventId !== null) return

    setSubmitError(null)
    if (!isAuthenticated || !user?.sub) {
      setSubmitError('Du måste vara inloggad för att skapa ett event.')
      return
    }
    if (!details.description.trim()) {
      setSubmitError('Ange en beskrivning för eventet.')
      return
    }
    const hasDraft = Boolean(draftTodo.title.trim() || draftTodo.description.trim() || draftTodo.done)
    const allTodos = hasDraft ? [...todos, draftTodo] : todos
    if (allTodos.some((todo) => !todo.title.trim() || !todo.description.trim())) {
      setSubmitError('Alla uppgifter behöver en titel och en beskrivning.')
      return
    }

    submitting.current = true
    setIsSubmitting(true)
    try {
      const eventId = await createEvent(details, user.sub, allTodos)
      setCreatedEventId(eventId)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Kunde inte skapa eventet.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  if (!isEditing) {
    return (
      <form onSubmit={handleSubmit} className="mx-auto max-w-[760px] px-6 pb-6 pt-11 md:px-0">
        <h1 className="font-display text-6xl font-extrabold leading-none tracking-[-2.8px] text-ink md:text-[82px]">
          Skapa Event
        </h1>
        <p className="mt-6 text-lg text-muted">Samla alla detaljer och planera det som behöver göras.</p>

        <div className="mt-9">
          <EventDetailsFields values={details} onChange={setDetails} />
        </div>
        <div className="mt-10">
          <TodoList
            todos={todos}
            onChange={setTodos}
            isEditing={false}
            draft={draftTodo}
            onDraftChange={setDraftTodo}
          />
        </div>
        {submitError && <p role="alert" className="mt-4 text-brand">{submitError}</p>}
        {createdEventId !== null && (
          <p role="status" className="mt-4 text-ink">
            Eventet skapades (ID: {createdEventId}). Ladda om sidan för att skapa ett nytt.
          </p>
        )}
        <FormActions isEditing={false} disabled={isLoading || isSubmitting || createdEventId !== null} />
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-[1312px] px-6 pb-6 pt-9 md:px-0">
      <Link to="/events" className="text-base font-bold text-ink">
        ← Mina event
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-6xl font-extrabold leading-[1.1] tracking-[-2.5px] text-ink md:text-[72px]">
            Redigera event
          </h1>
          <p className="mt-4 text-lg text-muted">
            {details.title || 'Event'} · Hantera detaljer, medlemmar och planering.
          </p>
        </div>
        <Link
          to="/events"
          className="rounded-[5px] border border-ink px-[34px] py-3 text-base font-bold text-ink"
        >
          Visa eventsida
        </Link>
      </div>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,760px)_1fr]">
        <section>
          <h2 className="font-display text-[30px] font-extrabold leading-[44px] text-ink">
            Eventuppgifter
          </h2>
          <p className="mb-6 mt-1 text-base text-muted">Uppdatera informationen som deltagarna ser.</p>
          <EventDetailsFields values={details} onChange={setDetails} />
        </section>
        <MembersPanel
          members={members}
          interested={interested}
          onAdd={addMember}
          onRemove={removeMember}
        />
      </div>

      <div className="mx-auto mt-14 max-w-[760px]">
        <TodoList todos={todos} onChange={setTodos} isEditing draft={draftTodo} onDraftChange={setDraftTodo} />
      </div>

      <FormActions isEditing />
    </form>
  )
}
