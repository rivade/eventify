import FormField, { inputClassName } from './form-field'
import type { EventDetails } from './types'

type Props = {
  values: EventDetails
  onChange: (values: EventDetails) => void
}

export default function EventDetailsFields({ values, onChange }: Props) {
  const set = <K extends keyof EventDetails>(key: K, value: EventDetails[K]) =>
    onChange({ ...values, [key]: value })

  return (
    <div className="flex flex-col gap-6">
      <FormField label="Titel" htmlFor="event-title">
        <input
          id="event-title"
          type="text"
          required
          value={values.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Vad heter ditt event?"
          className={inputClassName}
        />
      </FormField>

      <FormField label="Beskrivning" htmlFor="event-description">
        <textarea
          id="event-description"
          rows={values.description ? 4 : 3}
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Berätta lite om eventet…"
          className={`${inputClassName} min-h-[100px] resize-y`}
        />
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-10">
        <FormField label="Datum" htmlFor="event-date">
          <input
            id="event-date"
            type="date"
            required
            value={values.date}
            onChange={(e) => set('date', e.target.value)}
            className={inputClassName}
          />
        </FormField>
        <FormField label="Tid" htmlFor="event-time">
          <input
            id="event-time"
            type="time"
            required
            value={values.time}
            onChange={(e) => set('time', e.target.value)}
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-10">
        <FormField
          label="Pris (kr)"
          htmlFor="event-price"
          hint="För gratis event, lämna tomt."
        >
          <input
            id="event-price"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={values.price}
            onChange={(e) => set('price', e.target.value)}
            placeholder="Ange pris i kronor"
            className={inputClassName}
          />
        </FormField>

        <label className="flex cursor-pointer items-start gap-3 sm:pt-[34px]">
          <input
            type="checkbox"
            checked={values.isPrivate}
            onChange={(e) => set('isPrivate', e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-[3px] accent-ink"
          />
          <span className="flex flex-col gap-1">
            <span className="text-base font-bold leading-[23px] text-ink">Privat event</span>
            <span className="text-sm text-muted">Eventet visas inte i sök.</span>
          </span>
        </label>
      </div>
    </div>
  )
}
