import { useState, type FormEvent } from 'react'
import FormField, { inputClassName } from '../event-form/form-field'

export default function InterestForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="namn@exempel.se"
              className={inputClassName}
              required
            />
          </FormField>
        </div>

        <button
          type="submit"
          className="mt-8 w-full rounded-md bg-brand px-6 py-4 text-[17px] font-bold text-card"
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
