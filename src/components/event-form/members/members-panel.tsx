import { useState } from 'react'
import type { Person } from '../types'
import MembersTabs, { type MembersTab } from './members-tabs'
import PersonRow from './person-row'

type Props = {
  members: Person[]
  interested: Person[]
  onAdd: (person: Person) => void
  onRemove: (person: Person) => void
  onDeleteInterested?: (person: Person) => void
}

export default function MembersPanel({ members, interested, onAdd, onRemove, onDeleteInterested }: Props) {
  const [tab, setTab] = useState<MembersTab>('members')
  const isMembers = tab === 'members'
  const list = isMembers ? members : interested

  return (
    <aside className="rounded-[5px] border border-line bg-[#fcfaf5] p-7">
      <h2 className="font-display text-[30px] font-extrabold leading-[44px] text-ink">Medlemmar</h2>
      <p className="mt-2 text-base text-muted">
        Samla deltagarna och hantera deras intresseanmälningar här.
      </p>

      <div className="mt-7">
        <MembersTabs
          active={tab}
          memberCount={members.length}
          interestedCount={interested.length}
          onChange={setTab}
        />
      </div>

      <h3 className="mt-6 text-[17px] font-bold text-ink">
        {isMembers
          ? `${members.length} medlemmar i eventet`
          : `${interested.length} personer vill vara med`}
      </h3>
      <p className="mt-1 text-sm text-muted">
        {isMembers ? 'Tillagda från intresseanmälningar.' : 'Lägg till en person i medlemslistan.'}
      </p>

      <ul className="mt-6 border-t border-line">
        {list.map((person) => (
          <PersonRow
            key={person.id}
            person={person}
            actionLabel={isMembers ? 'Ta bort' : 'Lägg till'}
            variant={isMembers ? 'outline' : 'solid'}
            onAction={() => (isMembers ? onRemove(person) : onAdd(person))}
            onDelete={!isMembers && onDeleteInterested ? () => onDeleteInterested(person) : undefined}
          />
        ))}
      </ul>

      <p className="mt-6 text-sm text-muted">
        {isMembers
          ? 'Vill du lägga till fler? Öppna Intresseanmälda.'
          : 'Tillagda personer flyttas till fliken Medlemmar.'}
      </p>
    </aside>
  )
}
