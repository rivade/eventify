type Props = {
  when: string
  isPrivate: boolean
  price: string
}

function Fact({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div>
      <dt className="text-[15px] font-bold text-muted">{label}</dt>
      <dd className={`mt-2.5 text-[17px] text-ink ${bold ? 'font-bold' : ''}`}>{value}</dd>
    </div>
  )
}

export default function EventFacts({ when, isPrivate, price }: Props) {
  return (
    <dl className="grid gap-6 border-t border-line pt-7 sm:grid-cols-3">
      <Fact label="När" value={when} bold />
      <Fact label="Synlighet" value={isPrivate ? 'Privat' : 'Publikt'} />
      <Fact label="Pris" value={price} bold />
    </dl>
  )
}
