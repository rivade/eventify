import { eventPosterColor, formatEventDate, formatEventPrice, type PublicEvent } from '../lib/event-data'
import EventCard from './event-card'

export default function PublicEventCard({ event }: { event: PublicEvent }) {
  return (
    <EventCard
      title={event.title}
      posterText={event.title}
      date={formatEventDate(event.date, event.time)}
      price={formatEventPrice(event.price)}
      posterClassName={eventPosterColor(event.id)}
      to={`/events/view/${event.id}`}
    />
  )
}
