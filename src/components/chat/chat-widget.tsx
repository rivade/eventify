import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

type Turn = { role: 'user' | 'assistant'; content: string }
type ChatMessage = Turn & { events?: { id: number; title: string }[] }

type ChatReply = { reply: string; eventIds: number[] }

function isChatReply(value: unknown): value is ChatReply {
  return typeof value === 'object' && value !== null &&
    'reply' in value && typeof value.reply === 'string' &&
    'eventIds' in value && Array.isArray(value.eventIds) && value.eventIds.every((id) => typeof id === 'number')
}

const API = 'http://localhost:5085/api'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const sending = useRef(false)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, loading, open])

  const send = async (e: FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending.current) return
    sending.current = true
    setLoading(true)
    setError(null)
    setInput('')
    const history: Turn[] = messages.map(({ role, content }) => ({ role, content }))
    setMessages((list) => [...list, { role: 'user', content: text }])

    try {
      const response = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      })
      if (response.status === 429) throw new Error('Du skriver för snabbt. Vänta en stund.')
      if (!response.ok) throw new Error('Assistenten är inte tillgänglig just nu.')
      const data: unknown = await response.json()
      if (!isChatReply(data)) throw new Error('Ogiltigt svar från assistenten.')

      const events = (
        await Promise.all(data.eventIds.map(async (id) => {
          const r = await fetch(`${API}/events/${id}`)
          if (!r.ok) return null
          const item: unknown = await r.json()
          return typeof item === 'object' && item !== null && 'title' in item && typeof item.title === 'string'
            ? { id, title: item.title }
            : null
        }))
      ).filter((item) => item !== null)

      setMessages((list) => [...list, { role: 'assistant', content: data.reply, events }])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Något gick fel.')
    } finally {
      sending.current = false
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <section
          aria-label="Eventassistent"
          className="mb-3 flex h-[28rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-lg border-2 border-ink bg-cream shadow-lg"
        >
          <header className="flex items-center justify-between bg-ink px-4 py-3 text-cream">
            <h2 className="text-base font-bold">Hitta event med AI</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Stäng chatten" className="text-xl leading-none">
              ×
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && (
              <p className="text-sm text-muted">
                Berätta vad du är sugen på, till exempel "något gratis i helgen", så föreslår jag event.
              </p>
            )}
            {messages.map((message, index) => (
              <div key={index} className={message.role === 'user' ? 'text-right' : 'text-left'}>
                <p
                  className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-left text-sm ${
                    message.role === 'user' ? 'bg-brand text-cream' : 'bg-white text-ink'
                  }`}
                >
                  {message.content}
                </p>
                {message.events && message.events.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {message.events.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/events/view/${item.id}`}
                          onClick={() => setOpen(false)}
                          className="text-sm font-bold text-ink underline"
                        >
                          {item.title} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {loading && <p className="text-sm text-muted">Tänker…</p>}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t-2 border-ink p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Skriv en fråga…"
              aria-label="Meddelande"
              className="min-w-0 flex-1 rounded border-2 border-ink bg-white px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded bg-brand px-3 py-2 text-sm font-bold text-cream disabled:opacity-50"
            >
              Skicka
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="ml-auto block rounded-full bg-brand px-5 py-3 text-sm font-bold text-cream shadow-lg"
      >
        {open ? 'Stäng' : 'Hitta event med AI'}
      </button>
    </div>
  )
}
