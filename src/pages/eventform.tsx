import { useAuth0 } from '@auth0/auth0-react'
import { useRef, useState, type FormEvent } from 'react'
import EventDetailsFields from '../components/event-form/event-details-fields'
import FormActions from '../components/event-form/form-actions'
import { createEvent } from '../components/event-form/form-submit'
import TodoList from '../components/event-form/todo-list'
import type { EventDetails, Todo, TodoDraft } from '../components/event-form/types'

const emptyDetails: EventDetails = {
  title: '',
  description: '',
  date: '',
  time: '',
  price: '',
  isPrivate: false,
}

export default function EventForm() {
  const { isAuthenticated, isLoading, user, getAccessTokenSilently } = useAuth0()
  const [details, setDetails] = useState<EventDetails>(emptyDetails)
  const [todos, setTodos] = useState<Todo[]>([])
  const [draftTodo, setDraftTodo] = useState<TodoDraft>({ title: '', description: '', done: false })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [createdEventId, setCreatedEventId] = useState<number | null>(null)
  const submitting = useRef(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting.current || createdEventId !== null) return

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
      const eventId = await createEvent(details, allTodos, () => getAccessTokenSilently())
      setCreatedEventId(eventId)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Kunde inte skapa eventet.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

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
