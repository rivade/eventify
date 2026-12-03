import { Link } from 'react-router'
import PublicEventCard from '../components/public-event-card'
import Hero from '../components/hero'
import usePublicEvents from '../hooks/use-public-events'

export default function Landing() {
  const events = usePublicEvents()

  return (
    <>
      <Hero />
      <section className="mx-auto mt-12 max-w-[1312px] px-6 md:px-0">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-4xl font-extrabold text-ink">Kommande event</h2>
          <Link to="/events" className="text-base font-bold text-ink">
            Visa alla ↗
          </Link>
        </div>
        {events.status === 'loading' && <p className="mt-8 text-muted">Laddar event...</p>}
        {events.status === 'error' && <p role="alert" className="mt-8 text-muted">Kunde inte hämta event. Försök igen senare.</p>}
        {events.status === 'loaded' && (
          events.events.length === 0 ? (
            <p className="mt-8 text-muted">Det finns inga publika event just nu.</p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {events.events.slice(0, 3).map((event) => (
                <PublicEventCard key={event.id} event={event} />
              ))}
            </div>
          )
        )}
      </section>
    </>
  )
}
