import type { ReactNode } from 'react'

export const inputClassName =
  'w-full rounded-[5px] border border-[#c7c7ba] bg-[#fcfaf5] px-4 py-3.5 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none'

type FormFieldProps = {
  label: string
  htmlFor: string
  hint?: string
  children: ReactNode
}

export default function FormField({ label, htmlFor, hint, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-base font-bold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  )
}
