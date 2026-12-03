import { Link } from 'react-router'

export type EventCardProps = {
  title: string
  posterText: string
  date: string
  price: string
  posterClassName: string
  to?: string
}

export default function EventCard({
  title,
  posterText,
  date,
  price,
  posterClassName,
  to = '#',
}: EventCardProps) {
  return (
    <article className="overflow-hidden rounded-[7px] border border-line bg-card">
      <div className={`flex h-[194px] items-center px-[23px] ${posterClassName}`}>
        <p className="line-clamp-3 min-w-0 whitespace-pre-line break-words font-display text-5xl font-extrabold leading-[47px] tracking-[-1.2px]">
          {posterText}
        </p>
      </div>
      <div className="px-[23px] pt-[22px] pb-[22px]">
        <h3 className="font-display text-[23px] font-bold text-ink">{title}</h3>
        <p className="mt-3 text-[15px] text-ink">{date}</p>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-3.5 text-sm font-bold text-ink">
          <span>{price}</span>
          <Link to={to}>Visa event ↗</Link>
        </div>
      </div>
    </article>
  )
}
