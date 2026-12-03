import { useState, type FormEvent } from 'react'
import FormField, { inputClassName } from '../event-form/form-field'

type Props = {
  eventId: number
}

export default function InterestForm({ eventId }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    setError(null)
    if (!name.trim() || !email.trim()) {
      setError('Fyll i namn och e-postadress.')
      return
    }

    setIsSubmitting(true)
    try {
      const personRes = await fetch('http://localhost:5085/api/people', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      })
      if (!personRes.ok) throw new Error(`Failed to create person (${personRes.status})`)
      const person: unknown = await personRes.json()
      if (typeof person !== 'object' || person === null || !('id' in person) || typeof person.id !== 'number') {
        throw new Error('Invalid person response')
      }

      const interestedRes = await fetch(`http://localhost:5085/api/events/${eventId}/interested/${person.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!interestedRes.ok) throw new Error(`Failed to register interest (${interestedRes.status})`)

      setSuccess(true)
      setName('')
      setEmail('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde inte skicka intresseanmälan.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="rounded-[7px] border border-line bg-card px-8 pb-8 pt-7"
      >
        <h2 className="font-display text-[32px] font-extrabold leading-[45px] text-ink">
          Intresseanmälan
        </h2>
        <p className="mb-7 mt-3 text-[17px] leading-[26px] text-muted">
          Vill du vara med? Fyll i dina uppgifter så kan arrangören kontakta dig.
        </p>

        <div className="flex flex-col gap-5">
          <FormField label="Namn" htmlFor="interest-name">
            <input
              id="interest-name"
              disabled={isSubmitting || success}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ditt namn"
              className={inputClassName}
              required
            />
          </FormField>
          <FormField label="E-postadress" htmlFor="interest-email">
            <input
              id="interest-email"
              type="email"
              disabled={isSubmitting || success}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="namn@exempel.se"
              className={inputClassName}
              required
            />
          </FormField>
        </div>

        {error && <p role="alert" className="mt-4 text-brand">{error}</p>}
        {success && <p role="status" className="mt-4 text-ink">Tack för din intresseanmälan! Arrangören kontaktar dig snart.</p>}

        <button
          type="submit"
          disabled={isSubmitting || success}
          className="mt-8 w-full rounded-md bg-brand px-6 py-4 text-[17px] font-bold text-card disabled:cursor-not-allowed disabled:opacity-50"
        >
          Skicka intresseanmälan
        </button>
        <p className="mt-5 text-sm leading-[22px] text-muted">
          Det här är en intresseanmälan, inte en bokning. Arrangören återkommer med mer information.
        </p>
      </form>

      <div className="px-8 pt-10">
        <h3 className="text-base font-bold text-ink">Frågor om eventet?</h3>
        <p className="mt-2 text-base leading-[25px] text-muted">
          Lämna din intresseanmälan så får du kontakt med arrangören.
        </p>
      </div>
    </div>
  )
}
