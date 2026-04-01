import { BarChart3, CreditCard, Lightbulb, Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAppStore } from '../store/useAppStore'
import type { Role } from '../types'
import { Button } from './ui/Button'
import { Select } from './ui/Select'

export type RouteKey = 'dashboard' | 'transactions' | 'insights'

const nav = [
  { key: 'dashboard' as const, label: 'Overview', icon: BarChart3 },
  { key: 'transactions' as const, label: 'Transactions', icon: CreditCard },
  { key: 'insights' as const, label: 'Insights', icon: Lightbulb },
]

export function Layout({
  route,
  onRouteChange,
  children,
}: {
  route: RouteKey
  onRouteChange: (r: RouteKey) => void
  children: ReactNode
}) {
  const role = useAppStore((s) => s.role)
  const setRole = useAppStore((s) => s.setRole)
  const darkMode = useAppStore((s) => s.darkMode)
  const setDarkMode = useAppStore((s) => s.setDarkMode)
  const resetDemoData = useAppStore((s) => s.resetDemoData)

  return (
    <div className="min-h-dvh bg-[rgb(var(--bg))]">
      <div className="mx-auto flex min-h-dvh w-full max-w-7xl gap-4 p-4 md:gap-6 md:p-6">
        <aside className="hidden w-72 shrink-0 md:block">
          <div className="sticky top-6 rounded-[2rem] border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-6 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.3em] text-[rgb(var(--muted))]">
                  FinTrack
                </div>
                <div className="mt-2 text-3xl font-semibold tracking-tight text-[rgb(var(--text))]">
                  Dashboard
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {nav.map((item) => {
                const Icon = item.icon
                const active = route === item.key
                return (
                  <button
                    key={item.key}
                    onClick={() => onRouteChange(item.key)}
                    className={[
                      'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                      active
                        ? 'bg-[rgb(var(--primary))] text-white shadow-sm'
                        : 'text-[rgb(var(--muted))] hover:bg-[rgb(var(--surface))] hover:text-[rgb(var(--text))]',
                    ].join(' ')}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-6 border-t border-[rgb(var(--border))] pt-5">
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[rgb(var(--muted))]">
                Demo controls
              </div>
              <div className="mt-4 space-y-3">
                <div className="rounded-2xl bg-[rgb(var(--surface))] p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-[rgb(var(--text))]">Theme</div>
                      <div className="mt-1 text-xs text-[rgb(var(--muted))]">Light / dark mode</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDarkMode(!darkMode)}
                      className="relative flex h-10 w-16 items-center rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--bg))] p-1"
                      aria-label="Toggle dark mode"
                    >
                      <span
                        className={`absolute left-1 top-1 h-8 w-8 rounded-full bg-white shadow transition-transform ${
                          darkMode ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                      <span className="pointer-events-none absolute left-3 top-3 text-xs">
                        {darkMode ? '🌙' : '☀️'}
                      </span>
                    </button>
                  </div>
                </div>

                <Button variant="secondary" className="w-full" onClick={resetDemoData}>
                  Reset
                </Button>
              </div>
              <div className="mt-5 space-y-2">
                <div className="text-xs font-medium text-[rgb(var(--muted))]">Role</div>
                <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                  <option value="viewer">Viewer (read only)</option>
                  <option value="admin">Admin (add/edit)</option>
                </Select>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-6">
          <header className="flex items-center justify-between gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 shadow-card md:hidden">
            <div>
              <div className="text-sm text-[rgb(var(--muted))]">FinTrack</div>
              <div className="text-base font-semibold">
                {route === 'dashboard'
                  ? 'Overview'
                  : route === 'transactions'
                    ? 'Transactions'
                    : 'Insights'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </Button>
              <Select
                className="h-9"
                value={route}
                onChange={(e) => onRouteChange(e.target.value as RouteKey)}
                aria-label="Navigate"
              >
                <option value="dashboard">Overview</option>
                <option value="transactions">Transactions</option>
                <option value="insights">Insights</option>
              </Select>
            </div>
          </header>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}

