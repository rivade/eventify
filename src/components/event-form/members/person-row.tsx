import type { Person } from '../types'

type Props = {
  person: Person
  actionLabel: string
  variant: 'outline' | 'solid'
  onAction: () => void
}

export default function PersonRow({ person, actionLabel, variant, onAction }: Props) {
  const buttonStyle =
    variant === 'solid'
      ? 'bg-ink text-cream border-ink'
      : 'border-line bg-transparent text-ink hover:border-ink'

  return (
    <li className="flex items-center justify-between gap-4 border-b border-line py-5">
      <div className="min-w-0">
        <p className="font-bold text-ink">{person.name}</p>
        <p className="mt-1 truncate text-sm text-muted">{person.email}</p>
      </div>
      <button
        type="button"
        onClick={onAction}
        className={`min-w-[106px] shrink-0 rounded-[4px] border px-4 py-2.5 text-sm font-bold ${buttonStyle}`}
      >
        {actionLabel}
      </button>
    </li>
  )
}
