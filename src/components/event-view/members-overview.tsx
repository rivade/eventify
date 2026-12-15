import type { Person } from '../event-form/types'

export default function MembersOverview({ members }: { members: Person[] }) {
  return (
    <section className="border-t border-line pt-6">
      <h2 className="font-display text-[30px] font-extrabold leading-[44px] text-ink">Medlemmar</h2>
      <p className="mt-1 text-base text-muted">{members.length} medlemmar i eventet</p>
      <p className="mt-1 text-sm text-muted">Hantera medlemmar i redigeringssidan.</p>

      {members.length > 0 ? (
        <ul className="mt-6 overflow-hidden rounded-[5px] border border-line bg-[#fcfaf5]">
          {members.map((person) => (
            <li key={person.id} className="border-b border-line px-4 py-3.5 last:border-b-0">
              <p className="text-base font-bold text-ink">{person.name}</p>
              <p className="text-sm text-muted">{person.email}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted">Inga medlemmar ännu.</p>
      )}
    </section>
  )
}
