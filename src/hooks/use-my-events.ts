import { useEffect, useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { isEventDetails, type EventDetails } from '../lib/event-data'

type MyEventsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; events: EventDetails[] }

export default function useMyEvents(userId: string | undefined): MyEventsState {
  const { getAccessTokenSilently } = useAuth0()
  const [state, setState] = useState<{ userId: string; result: MyEventsState } | null>(null)

  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    const { signal } = controller

    async function load(userId: string) {
      try {
        const token = await getAccessTokenSilently()
        const idsResponse = await fetch(
          `http://localhost:5085/api/organizers?userId=${encodeURIComponent(userId)}`,
          { signal, headers: { Authorization: `Bearer ${token}` } },
        )
        if (!idsResponse.ok) throw new Error(`Failed to load organizer events (${idsResponse.status})`)
        const ids: unknown = await idsResponse.json()
        if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'number')) throw new Error('Invalid id data')

        const events = await Promise.all(ids.map(async (id) => {
          const response = await fetch(`http://localhost:5085/api/events/${id}`, { signal })
          if (!response.ok) throw new Error(`Failed to load event (${response.status})`)
          const data: unknown = await response.json()
          if (!isEventDetails(data)) throw new Error('Invalid event data')
          return data
        }))

        events.sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`) || a.id - b.id)
        if (!signal.aborted) setState({ userId, result: { status: 'loaded', events } })
      } catch (error) {
        if (!signal.aborted) {
          console.error('Could not load own events:', error)
          setState({ userId, result: { status: 'error' } })
        }
      }
    }

    void load(userId)
    return () => controller.abort()
  }, [userId, getAccessTokenSilently])

  return state && state.userId === userId ? state.result : { status: 'loading' }
}
