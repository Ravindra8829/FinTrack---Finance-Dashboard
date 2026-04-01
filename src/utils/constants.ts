import type { TransactionCategory } from '../types'

export const CATEGORY_COLORS: Record<TransactionCategory, { bg: string; text: string }> = {
  Salary: { bg: 'rgba(59, 130, 246, 0.12)', text: 'rgb(59 130 246)' },
  Freelance: { bg: 'rgba(99, 102, 241, 0.12)', text: 'rgb(99 102 241)' },
  Investments: { bg: 'rgba(168, 85, 247, 0.12)', text: 'rgb(168 85 247)' },
  Food: { bg: 'rgba(34, 197, 94, 0.12)', text: 'rgb(34 197 94)' },
  Transport: { bg: 'rgba(249, 115, 22, 0.12)', text: 'rgb(249 115 22)' },
  Shopping: { bg: 'rgba(245, 158, 11, 0.12)', text: 'rgb(245 158 11)' },
  Bills: { bg: 'rgba(239, 68, 68, 0.12)', text: 'rgb(239 68 68)' },
  Health: { bg: 'rgba(20, 184, 166, 0.12)', text: 'rgb(20 184 166)' },
  Entertainment: { bg: 'rgba(59, 130, 246, 0.12)', text: 'rgb(59 130 246)' },
  Other: { bg: 'rgba(148, 163, 184, 0.12)', text: 'rgb(148 163 184)' },
}

export const ERROR_MESSAGES = {
  CSV_HEADER: 'CSV must include headers: date, type, description, amount, category.',
  CSV_READ: 'Failed to read CSV file.',
  CSV_NO_VALID_ROWS: 'No valid rows found.',
}
