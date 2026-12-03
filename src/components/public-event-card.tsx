import type { PublicEvent } from '../hooks/use-public-events'
import EventCard from './event-card'

const posterColors = ['bg-mustard text-ink', 'bg-brand text-cream', 'bg-sage text-ink']
const dateFormatter = new Intl.DateTimeFormat('sv-SE', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const priceFormatter = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2 })

export default function PublicEventCard({ event }: { event: PublicEvent }) {
  const date = dateFormatter.format(new Date(`${event.date}T00:00:00Z`))
  const time = event.time.slice(0, 5).replace(':', '.')

  return (
    <EventCard
      title={event.title}
      posterText={event.title}
      date={`${date} · ${time}`}
      price={event.price === 0 ? 'Gratis' : `${priceFormatter.format(event.price)} kr`}
      posterClassName={posterColors[(event.id - 1) % posterColors.length]}
    />
  )
}
