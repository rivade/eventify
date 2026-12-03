export default function EventPoster({ text, color }: { text: string; color: string }) {
  return (
    <div className={`flex min-h-[310px] items-center rounded-[7px] px-8 py-12 ${color}`}>
      <p className="min-w-0 whitespace-pre-line break-words font-display text-6xl font-extrabold leading-[0.95] tracking-[-2.8px] md:text-[82px]">
        {text}
      </p>
    </div>
  )
}
