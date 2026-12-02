export default function EventPoster({ text }: { text: string }) {
  return (
    <div className="flex min-h-[310px] items-center rounded-[7px] bg-mustard px-8 py-12">
      <p className="whitespace-pre-line font-display text-6xl font-extrabold leading-[0.95] tracking-[-2.8px] text-ink md:text-[82px]">
        {text}
      </p>
    </div>
  )
}
