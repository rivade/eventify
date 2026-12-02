import { useState } from 'react'
import EventCard, { type EventCardProps } from '../components/event-card'
import SearchBar from '../components/search-bar'

type EventItem = EventCardProps & { startsAt: string }

const events: EventItem[] = [
  {
    title: 'Keramikworkshop',
    posterText: 'Skapa\nmed lera.',
    date: 'Lör 21 juni · 14.00',
    price: '180 kr',
    posterClassName: 'bg-mustard text-ink',
    startsAt: '2026-06-21T14:00',
  },
  {
    title: 'Öppen träff',
    posterText: 'Träffas\n& umgås.',
    date: 'Ons 25 juni · 18.30',
    price: 'Gratis',
    posterClassName: 'bg-brand text-cream',
    startsAt: '2026-06-25T18:30',
  },
  {
    title: 'Fika & nya kontakter',
    posterText: 'Fika\n& idéer.',
    date: 'Lör 28 juni · 10.00',
    price: '120 kr',
    posterClassName: 'bg-sage text-ink',
    startsAt: '2026-06-28T10:00',
  },
  {
    title: 'Kvällspromenad',
    posterText: 'Ut en\nsväng.',
    date: '2 juli · 18.00',
    price: 'Gratis',
    posterClassName: 'bg-mustard text-ink',
    startsAt: '2026-07-02T18:00',
  },
  {
    title: 'Bokbytarkväll',
    posterText: 'Byt en bok.\nHitta en ny.',
    date: '4 juli · 17.30',
    price: 'Gratis',
    posterClassName: 'bg-brand text-cream',
    startsAt: '2026-07-04T17:30',
  },
  {
    title: 'Rita tillsammans',
    posterText: 'Papper, penna\n& sällskap.',
    date: '6 juli · 13.00',
    price: '80 kr',
    posterClassName: 'bg-sage text-ink',
    startsAt: '2026-07-06T13:00',
  },
]

export default function Events() {
  const [query, setQuery] = useState('')
  const [ascending, setAscending] = useState(true)

  const visible = events
    .filter((e) => e.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) =>
      ascending ? a.startsAt.localeCompare(b.startsAt) : b.startsAt.localeCompare(a.startsAt),
    )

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
            <span className="text-[15px] text-muted">{visible.length} event</span>
          </div>
          <button
            type="button"
            onClick={() => setAscending((v) => !v)}
            className="text-[15px] font-bold text-ink"
          >
            Sortera: Datum {ascending ? '↑' : '↓'}
          </button>
        </div>

        {visible.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((event) => (
              <EventCard
                key={event.title}
                title={event.title}
                posterText={event.posterText}
                date={event.date}
                price={event.price}
                posterClassName={event.posterClassName}
              />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-muted">Inga event matchade din sökning.</p>
        )}

        <div className="mt-10 flex items-center justify-between text-base">
          <p className="text-muted">Du har sett alla {visible.length} event.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="pr-6 font-bold text-ink underline"
          >
            Till toppen ↑
          </button>
        </div>
      </section>
    </div>
  )
}
