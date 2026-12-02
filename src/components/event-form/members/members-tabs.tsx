export type MembersTab = 'members' | 'interested'

type Props = {
  active: MembersTab
  memberCount: number
  interestedCount: number
  onChange: (tab: MembersTab) => void
}

type TabProps = {
  label: string
  count: number
  isActive: boolean
  onClick: () => void
}

function Tab({ label, count, isActive, onClick }: TabProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={`-mb-px flex items-center gap-4 border-b-[3px] px-2.5 pb-3 pt-2.5 text-[15px] font-bold ${
        isActive ? 'border-ink text-ink' : 'border-transparent text-muted'
      }`}
    >
      {label}
      <span
        className={`rounded px-2.5 py-0.5 text-sm text-ink ${isActive ? 'bg-[#eace68]' : 'bg-[#eeece2]'}`}
      >
        {count}
      </span>
    </button>
  )
}

export default function MembersTabs({ active, memberCount, interestedCount, onChange }: Props) {
  return (
    <div role="tablist" className="flex gap-3 border-b border-line">
      <Tab
        label="Medlemmar"
        count={memberCount}
        isActive={active === 'members'}
        onClick={() => onChange('members')}
      />
      <Tab
        label="Intresseanmälda"
        count={interestedCount}
        isActive={active === 'interested'}
        onClick={() => onChange('interested')}
      />
    </div>
  )
}
