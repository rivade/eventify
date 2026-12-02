type SearchBarProps = {
  value: string
  onChange: (value: string) => void
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="flex flex-col gap-4 sm:flex-row"
    >
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Sök bland event…"
        aria-label="Sök bland event"
        className="h-14 w-full rounded-[5px] border border-line bg-card px-[18px] text-[17px] text-ink placeholder:text-muted sm:max-w-[772px]"
      />
      <button
        type="submit"
        className="h-14 rounded-md bg-brand px-[39px] text-[17px] font-bold text-card"
      >
        Sök event
      </button>
    </form>
  )
}
