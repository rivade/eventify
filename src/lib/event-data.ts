export type PublicEvent = {
  id: number
  title: string
  date: string
  time: string
  price: number
}

export type EventDetails = PublicEvent & {
  description: string
  isPrivate: boolean
}

export function isPublicEvent(value: unknown): value is PublicEvent {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || typeof value.id !== 'number' || !Number.isSafeInteger(value.id) || value.id <= 0) return false
  if (!('title' in value) || typeof value.title !== 'string' || !value.title.trim()) return false
  if (!('date' in value) || typeof value.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.date)) return false
  const date = new Date(`${value.date}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value.date) return false
  if (!('time' in value) || typeof value.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,7})?)?$/.test(value.time)) return false
  return 'price' in value && typeof value.price === 'number' && Number.isFinite(value.price) && value.price >= 0
}

export function isEventDetails(value: unknown): value is EventDetails {
  return isPublicEvent(value) &&
    'description' in value && typeof value.description === 'string' &&
    'isPrivate' in value && typeof value.isPrivate === 'boolean'
}

const dateFormatter = new Intl.DateTimeFormat('sv-SE', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const priceFormatter = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2 })
const posterColors = ['bg-mustard text-ink', 'bg-brand text-cream', 'bg-sage text-ink']

export function formatEventDate(date: string, time: string): string {
  return `${dateFormatter.format(new Date(`${date}T00:00:00Z`))} · ${time.slice(0, 5).replace(':', '.')}`
}

export function formatEventPrice(price: number): string {
  return price === 0 ? 'Gratis' : `${priceFormatter.format(price)} kr`
}

export function eventPosterColor(id: number): string {
  return posterColors[(id - 1) % posterColors.length]
}
