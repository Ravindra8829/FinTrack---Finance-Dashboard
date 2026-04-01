export type Role = 'viewer' | 'admin'

export type TransactionType = 'income' | 'expense'

export type TransactionCategory =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Bills'
  | 'Health'
  | 'Entertainment'
  | 'Other'

export type Transaction = {
  id: string
  date: string // ISO yyyy-mm-dd
  description: string
  amount: number // positive number
  type: TransactionType
  category: TransactionCategory
}

export type TransactionDraft = Omit<Transaction, 'id'>

export type SortKey = 'date' | 'amount' | 'category'
export type SortDir = 'asc' | 'desc'

export type TransactionFilters = {
  query: string
  type: 'all' | TransactionType
  category: 'all' | TransactionCategory
  sortKey: SortKey
  sortDir: SortDir
}

