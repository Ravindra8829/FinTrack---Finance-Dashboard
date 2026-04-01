import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, Transaction, TransactionDraft, TransactionFilters } from '../types'
import { mockTransactions } from '../data/mockTransactions'

type AppState = {
  role: Role
  darkMode: boolean
  transactions: Transaction[]
  filters: TransactionFilters

  setRole: (role: Role) => void
  setDarkMode: (enabled: boolean) => void
  setFilters: (partial: Partial<TransactionFilters>) => void

  addTransaction: (draft: TransactionDraft) => void
  updateTransaction: (id: string, patch: Partial<TransactionDraft>) => void
  deleteTransaction: (id: string) => void

  resetDemoData: () => void
}

const defaultFilters: TransactionFilters = {
  query: '',
  type: 'all',
  category: 'all',
  sortKey: 'date',
  sortDir: 'desc',
}

function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `t_${Math.random().toString(16).slice(2)}_${Date.now()}`
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      role: 'viewer',
      darkMode: false,
      transactions: mockTransactions,
      filters: defaultFilters,

      setRole: (role) => set({ role }),
      setDarkMode: (enabled) => set({ darkMode: enabled }),
      setFilters: (partial) =>
        set((s) => ({
          filters: { ...s.filters, ...partial },
        })),

      addTransaction: (draft) =>
        set((s) => ({
          transactions: [{ ...draft, id: makeId() }, ...s.transactions],
        })),

      updateTransaction: (id, patch) =>
        set((s) => ({
          transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        })),

      resetDemoData: () =>
        set({
          transactions: mockTransactions,
          filters: defaultFilters,
          role: get().role,
          darkMode: get().darkMode,
        }),
    }),
    {
      name: 'fintrack-dashboard',
      partialize: (s) => ({
        role: s.role,
        darkMode: s.darkMode,
        transactions: s.transactions,
        filters: s.filters,
      }),
    },
  ),
)

