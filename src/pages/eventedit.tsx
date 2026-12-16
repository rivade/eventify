import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth0 } from '@auth0/auth0-react'
import EventDetailsFields from '../components/event-form/event-details-fields'
import FormActions from '../components/event-form/form-actions'
import MembersPanel from '../components/event-form/members/members-panel'
import TodoList from '../components/event-form/todo-list'
import { deleteInterested, loadEventForEdit, moveAttendee, NotFoundError, saveEventEdits } from '../components/event-form/edit-api'
import type { EventDetails, Person, Todo, TodoDraft } from '../components/event-form/types'

type LoadState = 'loading' | 'not-found' | 'error' | 'loaded'

const emptyDraft: TodoDraft = { title: '', description: '', done: false }

export default function EventEdit() {
  const { id = '' } = useParams()
  const eventId = Number(id)
  const validId = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(eventId) && eventId <= 2147483647
  const navigate = useNavigate()
  const { getAccessTokenSilently } = useAuth0()
  const getToken = () => getAccessTokenSilently()
  const [state, setState] = useState<LoadState>(validId ? 'loading' : 'not-found')
  const [details, setDetails] = useState<EventDetails | null>(null)
  const [original, setOriginal] = useState<Todo[]>([])
  const [todos, setTodos] = useState<Todo[]>([])
  const [draftTodo, setDraftTodo] = useState<TodoDraft>(emptyDraft)
  const [members, setMembers] = useState<Person[]>([])
  const [interested, setInterested] = useState<Person[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const submitting = useRef(false)
  const moving = useRef(new Set<number>())

  useEffect(() => {
    if (!validId) return
    const controller = new AbortController()

    loadEventForEdit(eventId, controller.signal, () => getAccessTokenSilently())
      .then((data) => {
        setDetails(data.details)
        setOriginal(data.todos)
        setTodos(data.todos)
        setMembers(data.members)
        setInterested(data.interested)
        setState('loaded')
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.error('Could not load event for editing:', err)
        setState(err instanceof NotFoundError ? 'not-found' : 'error')
      })

    return () => controller.abort()
  }, [eventId, validId, getAccessTokenSilently])

  const moveAttendeeTo = async (person: Person, toMembers: boolean) => {
    if (moving.current.has(person.id)) return
    moving.current.add(person.id)
    setError(null)
    try {
      await moveAttendee(eventId, person.id, toMembers, getToken)
      const without = (list: Person[]) => list.filter((p) => p.id !== person.id)
      setMembers((list) => (toMembers ? [...without(list), person] : without(list)))
      setInterested((list) => (toMembers ? without(list) : [...without(list), person]))
    } catch (err) {
      console.error('Could not update member:', err)
      setError('Kunde inte uppdatera medlemmen. Försök igen.')
    } finally {
      moving.current.delete(person.id)
    }
  }

  const deleteInterestedPerson = async (person: Person) => {
    if (moving.current.has(person.id)) return
    if (!confirm(`Ta bort ${person.name} från intresseanmälda? Det går inte att ångra.`)) return
    moving.current.add(person.id)
    setError(null)
    try {
      await deleteInterested(eventId, person.id, getToken)
      setInterested((list) => list.filter((p) => p.id !== person.id))
    } catch (err) {
      console.error('Could not delete interested person:', err)
      setError('Kunde inte ta bort personen. Försök igen.')
    } finally {
      moving.current.delete(person.id)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting.current || !details) return

    setError(null)
    if (!details.title.trim() || !details.description.trim() || !details.date || !details.time) {
      setError('Titel, beskrivning, datum och tid krävs.')
      return
    }
    const hasDraft = Boolean(draftTodo.title.trim() || draftTodo.description.trim() || draftTodo.done)
    const allTodos = hasDraft ? [...todos, { ...draftTodo, id: Date.now() }] : todos
    if (allTodos.some((todo) => !todo.title.trim() || !todo.description.trim())) {
      setError('Alla uppgifter behöver en titel och en beskrivning.')
      return
    }

    submitting.current = true
    setIsSubmitting(true)
    try {
      await saveEventEdits(eventId, details, original, allTodos, getToken)
      navigate(`/events/view/${eventId}`)
    } catch (err) {
      console.error('Could not save event:', err)
      setError(err instanceof Error && err.message.startsWith('Ange') ? err.message : 'Kunde inte spara ändringarna.')
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  const back = (
    <Link to={validId ? `/events/view/${id}` : '/events'} className="text-base font-bold text-ink">
      ← Tillbaka till event
    </Link>
  )

  if (state !== 'loaded' || !details) {
    return (
      <div className="mx-auto max-w-[1312px] px-6 pb-6 pt-9 md:px-0">
        {back}
        {state === 'loading' && <p className="mt-8 text-muted">Laddar event...</p>}
        {state === 'not-found' && <p role="alert" className="mt-8 text-muted">Eventet kunde inte hittas.</p>}
        {state === 'error' && (
          <p role="alert" className="mt-8 text-muted">Kunde inte hämta eventet. Försök igen senare.</p>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-[1312px] px-6 pb-6 pt-9 md:px-0">
      {back}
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
          to={`/events/view/${id}`}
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
          onAdd={(person) => void moveAttendeeTo(person, true)}
          onRemove={(person) => void moveAttendeeTo(person, false)}
          onDeleteInterested={(person) => void deleteInterestedPerson(person)}
        />
      </div>

      <div className="mx-auto mt-14 max-w-[760px]">
        <TodoList todos={todos} onChange={setTodos} isEditing draft={draftTodo} onDraftChange={setDraftTodo} />
      </div>

      {error && <p role="alert" className="mt-6 text-brand">{error}</p>}
      <FormActions isEditing cancelTo={`/events/view/${id}`} disabled={isSubmitting} />
    </form>
  )
}
