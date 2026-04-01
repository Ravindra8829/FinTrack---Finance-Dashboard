import clsx from 'clsx'
import type { HTMLAttributes, PropsWithChildren } from 'react'

type Props = PropsWithChildren<
  HTMLAttributes<HTMLSpanElement> & { tone?: 'neutral' | 'success' | 'danger' | 'warning' }
>

export function Badge({ className, tone = 'neutral', ...props }: Props) {
  const base =
    'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium leading-none'
  const tones: Record<NonNullable<Props['tone']>, string> = {
    neutral: 'border-[rgb(var(--border))] text-[rgb(var(--muted))] bg-[rgb(var(--surface))]',
    success:
      'border-[rgb(var(--success))] text-[rgb(var(--success))] bg-[rgb(var(--success)_/_0.08)]',
    danger:
      'border-[rgb(var(--danger))] text-[rgb(var(--danger))] bg-[rgb(var(--danger)_/_0.08)]',
    warning:
      'border-[rgb(var(--warning))] text-[rgb(var(--warning))] bg-[rgb(var(--warning)_/_0.10)]',
  }

  return <span className={clsx(base, tones[tone], className)} {...props} />
}

