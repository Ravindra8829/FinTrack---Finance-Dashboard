import clsx from 'clsx'
import type { HTMLAttributes, PropsWithChildren } from 'react'

export function Card({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div
      className={clsx(
        'rounded-[1.75rem] border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-[0_24px_60px_rgba(15,23,42,0.08)] transition-colors',
        className,
      )}
      {...props}
    />
  )
}

