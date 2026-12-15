import type { EventDetails, TodoDraft } from './types'

export async function createEvent(
  details: EventDetails,
  todos: TodoDraft[],
  getToken: () => Promise<string | undefined>,
): Promise<number> {
  const price = details.price === '' ? 0 : Number(details.price)
  if (!Number.isFinite(price)) {
    throw new Error('Ange ett giltigt pris.')
  }

  const token = await getToken()
  if (!token) throw new Error('Du måste vara inloggad för att skapa ett event.')
  let response: Response
  try {
    response = await fetch('http://localhost:5085/api/events/with-organizer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        event: {
          ...details,
          price,
        },
        todos: todos.map((todo) => ({
          title: todo.title,
          description: todo.description,
          isDone: todo.done,
        })),
      }),
    })
  } catch {
    throw new Error('Kunde inte bekräfta om eventet skapades. Kontrollera dina event innan du försöker igen.')
  }

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error(`Kunde inte bekräfta om eventet skapades (${response.status}). Kontrollera dina event innan du försöker igen.`)
    }
    throw new Error(`Kunde inte skapa eventet (${response.status}).`)
  }

  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error('Eventet kan ha skapats, men svaret var ogiltigt. Kontrollera dina event innan du försöker igen.')
  }
  if (
    typeof result !== 'object' ||
    result === null ||
    !('id' in result) ||
    typeof result.id !== 'number' ||
    !Number.isSafeInteger(result.id) ||
    result.id <= 0
  ) {
    throw new Error('Eventet kan ha skapats, men svaret var ogiltigt. Kontrollera dina event innan du försöker igen.')
  }

  return result.id
}