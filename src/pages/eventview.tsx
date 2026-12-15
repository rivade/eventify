import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth0 } from '@auth0/auth0-react'
import EventFacts from '../components/event-view/event-facts'
import EventPoster from '../components/event-view/event-poster'
import OrganizerPanel from '../components/event-view/organizer-panel'
import InterestForm from '../components/event-view/interest-form'
import { eventPosterColor, formatEventDate, formatEventPrice, isEventDetails, type EventDetails } from '../lib/event-data'
import type { Person, Todo } from '../components/event-form/types'
import { isPerson } from '../components/event-form/edit-api'

type EventResult =
  | { id: string; status: 'not-found' }
  | { id: string; status: 'error' }
  | { id: string; status: 'loaded'; event: EventDetails }

type OrganizerResult =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; userId: string }
  | { status: 'none' }

type TodosResult =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; todos: Todo[] }

export default function EventView() {
  const { id = '' } = useParams()
  return <EventDetailsView key={id} id={id} />
}

function EventDetailsView({ id }: { id: string }) {
  const [result, setResult] = useState<EventResult | null>(null)
  const [organizer, setOrganizer] = useState<OrganizerResult>({ status: 'none' })
  const [todos, setTodos] = useState<TodosResult>({ status: 'loading' })
  const [updatingTodos, setUpdatingTodos] = useState(new Set<number>())
  const [members, setMembers] = useState<Person[]>([])
  const [isDeleting, setIsDeleting] = useState(false)
  const validId = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) <= 2147483647
  const { isAuthenticated, user, getAccessTokenSilently } = useAuth0()
  const navigate = useNavigate()
  const isOrganizer = organizer.status === 'loaded' && isAuthenticated && user?.sub === organizer.userId

  useEffect(() => {
    if (!validId) return
    const controller = new AbortController()

    async function loadEvent() {
      try {
        const response = await fetch(`http://localhost:5085/api/events/${id}`, { signal: controller.signal })
        if (response.status === 404) {
          if (!controller.signal.aborted) setResult({ id, status: 'not-found' })
          return
        }
        if (!response.ok) throw new Error(`Failed to load event (${response.status})`)
        const data: unknown = await response.json()
        if (!isEventDetails(data) || data.id !== Number(id)) throw new Error('Invalid event data')
        if (!controller.signal.aborted) setResult({ id, status: 'loaded', event: data })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Could not load event:', error)
          setResult({ id, status: 'error' })
        }
      }
    }

    void loadEvent()
    return () => controller.abort()
  }, [id, validId])

  useEffect(() => {
    if (!validId) return
    const controller = new AbortController()

    async function loadOrganizer() {
      try {
        const response = await fetch(`http://localhost:5085/api/events/${id}/organizers`, { signal: controller.signal })
        if (!response.ok) throw new Error(`Failed to load organizer (${response.status})`)
        const data: unknown = await response.json()
        if (!Array.isArray(data) || data.length === 0 || typeof data[0] !== 'string') {
          if (!controller.signal.aborted) setOrganizer({ status: 'none' })
          return
        }
        if (!controller.signal.aborted) setOrganizer({ status: 'loaded', userId: data[0] })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Could not load organizer:', error)
          setOrganizer({ status: 'error' })
        }
      }
    }

    void loadOrganizer()
    return () => controller.abort()
  }, [id, validId])

  useEffect(() => {
    if (!validId) return
    const controller = new AbortController()

    async function loadTodos() {
      try {
        const response = await fetch(`http://localhost:5085/api/events/${id}/todos`, { signal: controller.signal })
        if (!response.ok) throw new Error(`Failed to load todos (${response.status})`)
        const data: unknown = await response.json()
        if (!Array.isArray(data) || !data.every(isTodoResponse)) throw new Error('Invalid todos data')
        const converted: Todo[] = data.map(t => ({ id: t.id, title: t.title, description: t.description, done: t.isDone }))
        if (!controller.signal.aborted) setTodos({ status: 'loaded', todos: converted })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Could not load todos:', error)
          setTodos({ status: 'error' })
        }
      }
    }

    void loadTodos()
    return () => controller.abort()
  }, [id, validId])

  useEffect(() => {
    if (!validId || !isOrganizer) return
    const controller = new AbortController()

    async function loadMembers() {
      try {
        const token = await getAccessTokenSilently()
        const response = await fetch(`http://localhost:5085/api/events/${id}/members`, {
          signal: controller.signal,
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!response.ok) throw new Error(`Failed to load members (${response.status})`)
        const data: unknown = await response.json()
        if (!Array.isArray(data) || !data.every(isPerson)) throw new Error('Invalid members data')
        if (!controller.signal.aborted) setMembers(data)
      } catch (error) {
        if (!controller.signal.aborted) console.error('Could not load members:', error)
      }
    }

    void loadMembers()
    return () => controller.abort()
  }, [id, validId, isOrganizer, getAccessTokenSilently])

  const handleToggleTodo = async (todoId: number) => {
    if (updatingTodos.has(todoId)) return
    setUpdatingTodos(prev => new Set(prev).add(todoId))

    try {
      const todo = todos.status === 'loaded' ? todos.todos.find(t => t.id === todoId) : null
      if (!todo) throw new Error('Todo not found')

      const token = await getAccessTokenSilently()
      const response = await fetch(`http://localhost:5085/api/todos/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isDone: !todo.done }),
      })
      if (!response.ok) throw new Error(`Failed to update todo (${response.status})`)

      if (todos.status === 'loaded') {
        setTodos({
          status: 'loaded',
          todos: todos.todos.map(t => t.id === todoId ? { ...t, done: !t.done } : t),
        })
      }
    } catch (error) {
      console.error('Could not update todo:', error)
    } finally {
      setUpdatingTodos(prev => { const next = new Set(prev); next.delete(todoId); return next })
    }
  }

  const handleDeleteEvent = async () => {
    if (isDeleting) return
    setIsDeleting(true)

    try {
      const token = await getAccessTokenSilently()
      const response = await fetch(`http://localhost:5085/api/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error(`Failed to delete event (${response.status})`)
      navigate('/events')
    } catch (error) {
      console.error('Could not delete event:', error)
      setIsDeleting(false)
    }
  }

  const current = result?.id === id ? result : null
  const event = current?.status === 'loaded' ? current.event : null
  const when = event ? formatEventDate(event.date, event.time) : ''
  const price = event ? formatEventPrice(event.price) : ''
  const eventTodos = todos.status === 'loaded' ? todos.todos : []

  return (
    <div className="mx-auto max-w-[1312px] px-6 pb-16 pt-9 md:px-0">
      <Link to="/events" className="text-base font-bold text-ink underline">
        ← Alla event
      </Link>

      {(!validId || current?.status === 'not-found') && (
        <p role="alert" className="mt-8 text-muted">Eventet kunde inte hittas.</p>
      )}
      {validId && !current && <p className="mt-8 text-muted">Laddar event...</p>}
      {current?.status === 'error' && (
        <p role="alert" className="mt-8 text-muted">Kunde inte hämta eventet. Försök igen senare.</p>
      )}
      {event && (
        <>
          <h1 className="mt-8 font-display text-6xl font-extrabold leading-[1.4] tracking-[-2.3px] text-ink md:text-[72px]">
            {event.title}
          </h1>
          <p className="mt-0 text-[19px] text-muted">
            {when}
            <span className="mx-6">/</span>
            {price}
          </p>

          <div className="mt-9 grid items-start gap-12 lg:grid-cols-[minmax(0,776px)_1fr]">
            <div>
              <EventPoster text={event.title} color={eventPosterColor(event.id)} />
              <h2 className="mt-10 font-display text-[30px] font-extrabold leading-[42px] text-ink">
                Om eventet
              </h2>
              <p className="mt-4 whitespace-pre-line text-[19px] leading-[29px] text-ink">
                {event.description}
              </p>
              <div className="mt-12">
                <EventFacts when={when} isPrivate={event.isPrivate} price={price} />
              </div>
            </div>
            <div>
              {isOrganizer ? (
                <OrganizerPanel eventId={event.id} todos={eventTodos} members={members} onToggleTodo={handleToggleTodo} onDelete={handleDeleteEvent} />
              ) : (
                <InterestForm eventId={event.id} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

type TodoResponse = {
  id: number
  eventId: number
  title: string
  description: string
  isDone: boolean
}

function isTodoResponse(value: unknown): value is TodoResponse {
  return typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'number' &&
    'eventId' in value && typeof value.eventId === 'number' &&
    'title' in value && typeof value.title === 'string' &&
    'description' in value && typeof value.description === 'string' &&
    'isDone' in value && typeof value.isDone === 'boolean'
}
