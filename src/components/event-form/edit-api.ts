import { isEventDetails } from '../../lib/event-data'
import type { EventDetails, Person, Todo } from './types'

const API = 'http://localhost:5085/api'

export type LoadedEvent = {
  details: EventDetails
  todos: Todo[]
  members: Person[]
  interested: Person[]
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal })
  if (response.status === 404) throw new NotFoundError()
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json()
}

export class NotFoundError extends Error {}

export function isPerson(value: unknown): value is Person {
  return typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'number' &&
    'name' in value && typeof value.name === 'string' &&
    'email' in value && typeof value.email === 'string'
}

function isTodoResponse(value: unknown): value is { id: number; title: string; description: string; isDone: boolean } {
  return typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'number' &&
    'title' in value && typeof value.title === 'string' &&
    'description' in value && typeof value.description === 'string' &&
    'isDone' in value && typeof value.isDone === 'boolean'
}

export async function loadEventForEdit(id: number, signal: AbortSignal): Promise<LoadedEvent> {
  const [event, todos, members, interested] = await Promise.all([
    getJson(`${API}/events/${id}`, signal),
    getJson(`${API}/events/${id}/todos`, signal),
    getJson(`${API}/events/${id}/members`, signal),
    getJson(`${API}/events/${id}/interested`, signal),
  ])
  if (!isEventDetails(event)) throw new Error('Invalid event data')
  if (!Array.isArray(todos) || !todos.every(isTodoResponse)) throw new Error('Invalid todos data')
  if (!Array.isArray(members) || !members.every(isPerson)) throw new Error('Invalid members data')
  if (!Array.isArray(interested) || !interested.every(isPerson)) throw new Error('Invalid interested data')

  return {
    details: {
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time.slice(0, 5),
      price: String(event.price),
      isPrivate: event.isPrivate,
    },
    todos: todos.map((t) => ({ id: t.id, title: t.title, description: t.description, done: t.isDone })),
    members,
    interested,
  }
}

async function send(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
}

export async function moveAttendee(eventId: number, personId: number, toMembers: boolean) {
  const [to, from] = toMembers ? ['members', 'interested'] : ['interested', 'members']
  await send(`${API}/events/${eventId}/${to}/${personId}`, 'PUT')
  await send(`${API}/events/${eventId}/${from}/${personId}`, 'DELETE')
}

export async function deleteInterested(eventId: number, personId: number) {
  await send(`${API}/events/${eventId}/interested/${personId}`, 'DELETE')
}

export async function saveEventEdits(
  eventId: number,
  details: EventDetails,
  original: Todo[],
  todos: Todo[],
): Promise<void> {
  const price = details.price === '' ? 0 : Number(details.price)
  if (!Number.isFinite(price)) throw new Error('Ange ett giltigt pris.')

  await send(`${API}/events/${eventId}`, 'PATCH', {
    title: details.title,
    description: details.description,
    date: details.date,
    time: details.time,
    price,
    isPrivate: details.isPrivate,
  })

  const originalById = new Map(original.map((t) => [t.id, t]))
  const keptIds = new Set(todos.map((t) => t.id))

  for (const todo of original) {
    if (!keptIds.has(todo.id)) await send(`${API}/todos/${todo.id}`, 'DELETE')
  }
  for (const todo of todos) {
    const before = originalById.get(todo.id)
    if (!before) {
      await send(`${API}/events/${eventId}/todos`, 'POST', {
        title: todo.title,
        description: todo.description,
        isDone: todo.done,
      })
    } else if (
      before.title !== todo.title || before.description !== todo.description || before.done !== todo.done
    ) {
      await send(`${API}/todos/${todo.id}`, 'PATCH', {
        title: todo.title,
        description: todo.description,
        isDone: todo.done,
      })
    }
  }
}
