import clsx from 'clsx'
import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'

type Props = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md'
  }
>

export function Button({
  className,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-full border text-sm font-semibold transition duration-200 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--primary))] focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--bg))]',
        'disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]',
        size === 'sm' ? 'h-9 px-3' : 'h-10 px-4',
        variant === 'primary' &&
          'border-transparent bg-[rgb(var(--primary))] text-white hover:opacity-95',
        variant === 'secondary' &&
          'border-[rgb(var(--border))] bg-[rgb(var(--card))] text-[rgb(var(--text))] hover:bg-[rgb(var(--surface))] focus-visible:ring-offset-[rgb(var(--card))]',
        variant === 'ghost' && 'border-transparent bg-transparent hover:bg-[rgb(var(--surface))]',
        variant === 'danger' &&
          'border-transparent bg-[rgb(var(--danger))] text-white hover:opacity-95',
        className,
      )}
      {...props}
    />
  )
}

