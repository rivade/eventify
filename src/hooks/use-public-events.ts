import { useEffect, useState } from 'react'
import { isPublicEvent, type PublicEvent } from '../lib/event-data'

type PublicEventsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; events: PublicEvent[] }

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
