import { Link } from 'react-router'

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-[1312px] items-center gap-10 px-6 py-10 md:grid-cols-2 md:px-0">
      <div>
        <h1 className="font-display text-6xl font-extrabold leading-none tracking-[-2.8px] text-ink md:text-[82px]">
          Hitta ditt
          <br />
          nästa event
        </h1>
        <p className="mt-8 text-[19px] text-muted">
          Upptäck offentliga event och tillställningar nära dig!
        </p>
        <Link
          to="/events"
          className="mt-10 inline-flex items-center gap-3 rounded-md bg-brand px-[22px] py-[17px] text-2xl font-bold text-cream"
        >
          Utforska event <span aria-hidden>↗</span>
        </Link>
      </div>
      <div className="flex h-[444px] items-center justify-center overflow-hidden rounded-[10px] bg-sage">
        <div className="flex h-[354px] w-[306px] -rotate-5 items-center rounded-[3px] bg-brand py-[77px] pr-3 pl-8">
          <p className="font-display text-[68px] font-extrabold leading-[64px] text-cream">
            Ska vi
            <br />
            hitta på
            <br />
            något?
          </p>
        </div>
      </div>
    </section>
  )
}
