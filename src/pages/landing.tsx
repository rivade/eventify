import { Link } from 'react-router'
import EventCard, { type EventCardProps } from '../components/event-card'
import Hero from '../components/hero'

const events: EventCardProps[] = [
  {
    title: 'Keramikworkshop',
    posterText: 'Skapa\nmed lera.',
    date: 'Lör 21 juni · 14.00',
    price: '180 kr',
    posterClassName: 'bg-mustard text-ink',
  },
  {
    title: 'Öppen träff',
    posterText: 'Träffas\n& umgås.',
    date: 'Ons 25 juni · 18.30',
    price: 'Gratis',
    posterClassName: 'bg-brand text-cream',
  },
  {
    title: 'Fika & nya kontakter',
    posterText: 'Fika\n& idéer.',
    date: 'Lör 28 juni · 10.00',
    price: '120 kr',
    posterClassName: 'bg-sage text-ink',
  },
]

export default function Landing() {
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
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.title} {...event} />
          ))}
        </div>
      </section>
    </>
  )
}
