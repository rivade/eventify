import { useAuth0 } from '@auth0/auth0-react'
import { Link } from 'react-router'
import PublicEventCard from '../components/public-event-card'
import useMyEvents from '../hooks/use-my-events'

export default function MyEvents() {
  const { isAuthenticated, isLoading, user } = useAuth0()
  const events = useMyEvents(isAuthenticated ? user?.sub : undefined)

  return (
    <div className="mx-auto max-w-[1312px] px-6 pb-16 md:px-0">
      <section className="pt-11">
        <h1 className="font-display text-5xl font-extrabold leading-[1.35] tracking-[-2px] text-ink md:text-[64px]">
          Mina event
        </h1>
        <p className="mt-1 text-[19px] text-muted">Event som du arrangerar.</p>
      </section>

      <section className="mt-10 border-t border-line pt-6">
        {isLoading && <p className="text-muted">Laddar...</p>}
        {!isLoading && !isAuthenticated && (
          <p className="text-muted">Du måste vara inloggad för att se dina event.</p>
        )}
        {isAuthenticated && events.status === 'loading' && <p className="text-muted">Laddar event...</p>}
        {isAuthenticated && events.status === 'error' && (
          <p role="alert" className="text-muted">Kunde inte hämta dina event. Försök igen senare.</p>
        )}
        {isAuthenticated && events.status === 'loaded' && (events.events.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.events.map((event) => (
              <PublicEventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-muted">
            Du arrangerar inga event än.{' '}
            <Link to="/create" className="font-bold text-ink underline">Skapa ett event</Link>
          </p>
        ))}
      </section>
    </div>
  )
}
