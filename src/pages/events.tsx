import { useState } from 'react'
import PublicEventCard from '../components/public-event-card'
import SearchBar from '../components/search-bar'
import usePublicEvents from '../hooks/use-public-events'

export default function Events() {
  const [query, setQuery] = useState('')
  const [ascending, setAscending] = useState(true)
  const events = usePublicEvents()

  const visible = events.status === 'loaded'
    ? events.events.filter((e) => e.title.toLowerCase().includes(query.trim().toLowerCase()))
    : []
  if (!ascending) visible.reverse()

  return (
    <div className="mx-auto max-w-[1312px] px-6 md:px-0">
      <section className="pt-11">
        <h1 className="font-display text-5xl font-extrabold leading-[1.35] tracking-[-2px] text-ink md:text-[64px]">
          Hitta något att se fram emot.
        </h1>
        <p className="mt-1 text-[19px] text-muted">
          En workshop, en fika eller bara en anledning att ses.
        </p>
        <div className="mt-7">
          <SearchBar value={query} onChange={setQuery} />
        </div>
      </section>

      <section className="mt-10 border-t border-line pt-6">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-5">
            <h2 className="font-display text-[28px] font-extrabold text-ink">
              Alla event
            </h2>
            {events.status === 'loaded' && <span className="text-[15px] text-muted">{visible.length} event</span>}
          </div>
          <button
            type="button"
            onClick={() => setAscending((v) => !v)}
            className="text-[15px] font-bold text-ink"
          >
            Sortera: Datum {ascending ? '↑' : '↓'}
          </button>
        </div>

        {events.status === 'loading' && <p className="mt-10 text-muted">Laddar event...</p>}
        {events.status === 'error' && <p role="alert" className="mt-10 text-muted">Kunde inte hämta event. Försök igen senare.</p>}
        {events.status === 'loaded' && (visible.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((event) => (
              <PublicEventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-muted">
            {events.events.length === 0 ? 'Det finns inga publika event just nu.' : 'Inga event matchade din sökning.'}
          </p>
        ))}

        {events.status === 'loaded' && <div className="mt-10 flex items-center justify-between text-base">
          <p className="text-muted">Du har sett alla {visible.length} event.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="pr-6 font-bold text-ink underline"
          >
            Till toppen ↑
          </button>
        </div>}
      </section>
    </div>
  )
}
