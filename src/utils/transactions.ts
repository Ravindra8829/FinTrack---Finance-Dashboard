import { format, parseISO, startOfMonth, startOfWeek } from 'date-fns'
import type { Transaction, TransactionCategory, TransactionFilters } from '../types'

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(iso: string) {
  return format(parseISO(iso), 'MMM d, yyyy')
}

export function byFilters(transactions: Transaction[], filters: TransactionFilters) {
  const q = filters.query.trim().toLowerCase()
  const filtered = transactions.filter((t) => {
    if (filters.type !== 'all' && t.type !== filters.type) return false
    if (filters.category !== 'all' && t.category !== filters.category) return false
    if (!q) return true
    return (
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.type.toLowerCase().includes(q) ||
      t.date.includes(q)
    )
  })

  const dir = filters.sortDir === 'asc' ? 1 : -1
  const sorted = [...filtered].sort((a, b) => {
    if (filters.sortKey === 'amount') return (a.amount - b.amount) * dir
    if (filters.sortKey === 'category') return a.category.localeCompare(b.category) * dir
    // date
    return a.date.localeCompare(b.date) * dir
  })

  return sorted
}

export function sumByType(transactions: Transaction[]) {
  let income = 0
  let expenses = 0
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount
    else expenses += t.amount
  }
  return { income, expenses, balance: income - expenses }
}

export function spendingByCategory(transactions: Transaction[]) {
  const map = new Map<TransactionCategory, number>()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  return Array.from(map.entries())
    .map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value)
}

export function monthlyNetTrend(transactions: Transaction[]) {
  const map = new Map<string, { income: number; expense: number }>()
  for (const t of transactions) {
    const periodStart = startOfMonth(parseISO(t.date))
    const monthKey = format(periodStart, 'yyyy-MM')
    const current = map.get(monthKey) ?? { income: 0, expense: 0 }
    if (t.type === 'income') current.income += t.amount
    else current.expense += t.amount
    map.set(monthKey, current)
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, v]) => ({
      month: format(parseISO(`${monthKey}-01`), 'MMM yyyy'),
      income: Number(v.income.toFixed(2)),
      expense: Number(v.expense.toFixed(2)),
      net: Number((v.income - v.expense).toFixed(2)),
    }))
}

export function weeklyNetTrend(transactions: Transaction[]) {
  const map = new Map<string, { income: number; expense: number }>()
  for (const t of transactions) {
    const periodStart = startOfWeek(parseISO(t.date), { weekStartsOn: 1 })
    const weekKey = format(periodStart, 'yyyy-MM-dd')
    const current = map.get(weekKey) ?? { income: 0, expense: 0 }
    if (t.type === 'income') current.income += t.amount
    else current.expense += t.amount
    map.set(weekKey, current)
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekKey, v]) => ({
      month: `Week of ${format(parseISO(weekKey), 'MMM d')}`,
      income: Number(v.income.toFixed(2)),
      expense: Number(v.expense.toFixed(2)),
      net: Number((v.income - v.expense).toFixed(2)),
    }))
}

export function highestSpendingCategory(transactions: Transaction[]) {
  const categories = spendingByCategory(transactions)
  return categories[0] ?? null
}

