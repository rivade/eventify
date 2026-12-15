import type { Person } from '../types'

type Props = {
  person: Person
  actionLabel: string
  variant: 'outline' | 'solid'
  onAction: () => void
  onDelete?: () => void
}

export default function PersonRow({ person, actionLabel, variant, onAction, onDelete }: Props) {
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
      <div className="flex shrink-0 gap-2">
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="rounded-[4px] border border-brand px-4 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-card"
          >
            Ta bort
          </button>
        )}
        <button
          type="button"
          onClick={onAction}
          className={`min-w-[106px] rounded-[4px] border px-4 py-2.5 text-sm font-bold ${buttonStyle}`}
        >
          {actionLabel}
        </button>
      </div>
    </li>
  )
}
