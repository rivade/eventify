import { Link } from 'react-router'

type Props = { isEditing: boolean; disabled?: boolean; cancelTo?: string }

export default function FormActions({ isEditing, disabled = false, cancelTo = '/events' }: Props) {
  return (
    <div
      className={`flex flex-wrap items-center gap-6 ${
        isEditing ? 'mt-10 border-t border-line pt-5' : 'mt-10'
      }`}
    >
      <button
        type="submit"
        disabled={disabled}
        className="rounded-[5px] bg-ink px-8 py-3.5 text-base font-bold text-cream disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isEditing ? 'Spara ändringar' : 'Skapa event'}
      </button>
      <Link
        to={cancelTo}
        className={`text-base font-bold text-ink ${isEditing ? '' : 'underline'}`}
      >
        Avbryt
      </Link>
    </div>
  )
}
