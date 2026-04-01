import type { PropsWithChildren, ReactNode } from 'react'

type Props = PropsWithChildren<{
  open: boolean
  title: string
  description?: ReactNode
  onClose: () => void
}>

export function Modal({ open, title, description, onClose, children }: Props) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        className="absolute inset-0 bg-black/40"
        aria-label="Close modal"
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-card">
        <div className="flex items-start justify-between gap-4 border-b border-[rgb(var(--border))] p-5">
          <div>
            <div className="text-base font-semibold">{title}</div>
            {description ? (
              <div className="mt-1 text-sm text-[rgb(var(--muted))]">{description}</div>
            ) : null}
          </div>
          <button
            className="rounded-lg px-2 py-1 text-sm text-[rgb(var(--muted))] hover:bg-[rgb(var(--surface))]"
            onClick={onClose}
          >
            Esc
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

