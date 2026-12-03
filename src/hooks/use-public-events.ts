import { useEffect, useState } from 'react'

export type PublicEvent = {
  id: number
  title: string
  date: string
  time: string
  price: number
}

type PublicEventsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; events: PublicEvent[] }

function isPublicEvent(value: unknown): value is PublicEvent {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || typeof value.id !== 'number' || !Number.isSafeInteger(value.id) || value.id <= 0) return false
  if (!('title' in value) || typeof value.title !== 'string' || !value.title.trim()) return false
  if (!('date' in value) || typeof value.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.date)) return false
  const date = new Date(`${value.date}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value.date) return false
  if (!('time' in value) || typeof value.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,7})?)?$/.test(value.time)) return false
  return 'price' in value && typeof value.price === 'number' && Number.isFinite(value.price) && value.price >= 0
}

export default function usePublicEvents(): PublicEventsState {
  const [state, setState] = useState<PublicEventsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function loadEvents() {
      try {
        const response = await fetch('http://localhost:5085/api/events', { signal: controller.signal })
        if (!response.ok) throw new Error(`Failed to load events (${response.status})`)
        const data: unknown = await response.json()
        if (!Array.isArray(data) || !data.every(isPublicEvent)) throw new Error('Invalid event data')

        data.sort((a, b) =>
          `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`) || a.id - b.id,
        )
        if (!controller.signal.aborted) setState({ status: 'loaded', events: data })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Could not load public events:', error)
          setState({ status: 'error' })
        }
      }
    }

    void loadEvents()
    return () => controller.abort()
  }, [])

  return state
}
