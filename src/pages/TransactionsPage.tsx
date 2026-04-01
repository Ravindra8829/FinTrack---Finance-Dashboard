import { Download, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { TransactionForm } from '../components/TransactionForm'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { useAppStore } from '../store/useAppStore'
import type {
  SortDir,
  SortKey,
  Transaction,
  TransactionCategory,
  TransactionDraft,
  TransactionType,
} from '../types'
import { CATEGORY_COLORS, ERROR_MESSAGES } from '../utils/constants'
import { byFilters, formatCurrency, formatDate } from '../utils/transactions'

type Feedback = {
  type: 'success' | 'warning' | 'error'
  message: string
}

type CsvParseResult = {
  rows: TransactionDraft[]
  stats: {
    invalid: number
    duplicates: number
  }
  error: 'header' | null
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const SAMPLE_CSV = `date,type,description,amount,category
2025-06-01,income,Salary payment,3200,Salary
2025-06-03,expense,Uber ride,18.5,Transport
2025-06-05,expense,Coffee,4.5,Food`

const KNOWN_CATEGORIES: Record<string, TransactionCategory> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investments: 'Investments',
  food: 'Food',
  transport: 'Transport',
  shopping: 'Shopping',
  bills: 'Bills',
  health: 'Health',
  entertainment: 'Entertainment',
  other: 'Other',
}

function parseCsvLine(line: string) {
  if (!line.includes(',')) return []

  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function normalizeCategory(raw: string) {
  const key = raw.trim().toLowerCase()
  return KNOWN_CATEGORIES[key] ?? 'Other'
}

function isValidDate(value: string) {
  if (!value) return false
  const parsed = new Date(value)
  return !Number.isNaN(parsed.getTime())
}

function isValidAmount(value: string) {
  if (!value) return false
  return !Number.isNaN(Number(value))
}

function parseCsvText(text: string, existing: Transaction[]): CsvParseResult {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    return { rows: [], stats: { invalid: 0, duplicates: 0 }, error: 'header' }
  }

  const header = parseCsvLine(lines[0]).map((value) => value.toLowerCase())
  const required = ['date', 'type', 'description', 'amount', 'category']
  const missing = required.filter((field) => !header.includes(field))

  if (missing.length > 0) {
    return { rows: [], stats: { invalid: 0, duplicates: 0 }, error: 'header' }
  }

  const headerIndex = header.reduce<Record<string, number>>((acc, field, index) => {
    acc[field] = index
    return acc
  }, {})

  const seen = new Set(
    existing.map((tx) => `${tx.date}|${tx.type}|${tx.description}|${tx.amount}|${tx.category}`),
  )
  const rows: TransactionDraft[] = []
  let invalid = 0
  let duplicates = 0

  for (let index = 1; index < lines.length; index += 1) {
    const row = parseCsvLine(lines[index])
    const rawDate = row[headerIndex.date] ?? ''
    const rawType = (row[headerIndex.type] ?? '').trim().toLowerCase()
    const rawAmount = row[headerIndex.amount] ?? ''
    const rawDescription = row[headerIndex.description] ?? ''
    const rawCategory = row[headerIndex.category] ?? ''

    if (!isValidDate(rawDate) || !isValidAmount(rawAmount)) {
      invalid += 1
      continue
    }

    if (rawType !== 'income' && rawType !== 'expense') {
      invalid += 1
      continue
    }

    const description = rawDescription.trim() || 'Untitled'
    const category = normalizeCategory(rawCategory || 'Other')
    const date = new Date(rawDate).toISOString().slice(0, 10)
    const amount = Number(rawAmount)
    const duplicateKey = `${date}|${rawType}|${description}|${amount}|${category}`

    if (seen.has(duplicateKey)) {
      duplicates += 1
      continue
    }

    seen.add(duplicateKey)
    rows.push({ date, type: rawType as TransactionType, description, amount, category })
  }

  return { rows, stats: { invalid, duplicates }, error: null }
}

function toCsv(rows: Transaction[]) {
  const escape = (s: string) => `"${s.replaceAll('"', '""')}"`
  const header = ['date', 'description', 'amount', 'type', 'category']
  const lines = rows.map((t) =>
    [t.date, t.description, String(t.amount), t.type, t.category].map(escape).join(','),
  )
  return [header.join(','), ...lines].join('\n')
}

export function TransactionsPage() {
  const role = useAppStore((s) => s.role)
  const transactions = useAppStore((s) => s.transactions)
  const filters = useAppStore((s) => s.filters)
  const setFilters = useAppStore((s) => s.setFilters)
  const addTransaction = useAppStore((s) => s.addTransaction)
  const updateTransaction = useAppStore((s) => s.updateTransaction)
  const deleteTransaction = useAppStore((s) => s.deleteTransaction)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [openAdd, setOpenAdd] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const importCsvFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const result = parseCsvText(text, transactions)

      if (result.error === 'header') {
        setFeedback({
          type: 'error',
          message: ERROR_MESSAGES.CSV_HEADER,
        })
        return
      }

      if (result.rows.length > 0) {
        result.rows.forEach(addTransaction)
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      if (result.rows.length === 0) {
        const errorParts = []
        if (result.stats.invalid) errorParts.push(`${result.stats.invalid} row(s) skipped due to invalid data`)
        if (result.stats.duplicates) errorParts.push(`${result.stats.duplicates} duplicate(s) ignored`)
        setFeedback({
          type: 'error',
          message: `No transactions imported. ${errorParts.join(', ') || ERROR_MESSAGES.CSV_NO_VALID_ROWS}`,
        })
        return
      }

      const summaryParts = [`${result.rows.length} transactions imported successfully`]
      if (result.stats.invalid) summaryParts.push(`${result.stats.invalid} row(s) skipped due to invalid data`)
      if (result.stats.duplicates) summaryParts.push(`${result.stats.duplicates} duplicate(s) ignored`)
      setFeedback({
        type: result.stats.invalid || result.stats.duplicates ? 'warning' : 'success',
        message: summaryParts.join(', ') + '.',
      })
    }
    reader.onerror = () => {
      setFeedback({
        type: 'error',
        message: ERROR_MESSAGES.CSV_READ,
      })
    }
    reader.readAsText(file)
  }

  const handleCsvInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    importCsvFile(file)
  }

  useEffect(() => {
    if (!feedback) return
    const next = window.setTimeout(() => setFeedback(null), 3200)
    return () => window.clearTimeout(next)
  }, [feedback])

  const categories = useMemo(() => {
    const set = new Set<TransactionCategory>()
    for (const t of transactions) set.add(t.category)
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [transactions])

  const { query, type, category, sortKey, sortDir } = filters

  const rows = useMemo(
    () => byFilters(transactions, { query, type, category, sortKey, sortDir }),
    [transactions, query, type, category, sortKey, sortDir],
  )

  const handleExportJSON = () =>
    downloadText('fintrack-transactions.json', JSON.stringify(rows, null, 2))

  const handleExportCSV = () => downloadText('fintrack-transactions.csv', toCsv(rows))

  const handleSampleCsvDownload = () => downloadText('sample-transactions.csv', SAMPLE_CSV)

  const handleImportClick = () => fileInputRef.current?.click()

  const confirmDelete = (id: string) => {
    if (!window.confirm('Delete this transaction?')) return
    deleteTransaction(id)
    setFeedback({ type: 'success', message: 'Transaction deleted.' })
  }

  const filteredSummary = useMemo(() => {
    return rows.reduce(
      (acc, tx) => {
        if (tx.type === 'income') acc.income += tx.amount
        else acc.expenses += tx.amount
        return acc
      },
      { income: 0, expenses: 0 },
    )
  }, [rows])

  const filterChips = [
    filters.query
      ? { label: `Search: ${filters.query}`, key: 'query' }
      : null,
    filters.type !== 'all'
      ? { label: `Type: ${filters.type}`, key: 'type' }
      : null,
    filters.category !== 'all'
      ? { label: `Category: ${filters.category}`, key: 'category' }
      : null,
  ].filter((chip): chip is { label: string; key: string } => Boolean(chip))

  const canEdit = role === 'admin'
  const hasTransactions = transactions.length > 0
  const noResults = hasTransactions && rows.length === 0
  const noData = !hasTransactions

  const sortOptions: Array<{ label: string; value: `${SortKey}:${SortDir}` }> = [
    { value: 'date:desc', label: 'Date (new → old)' },
    { value: 'date:asc', label: 'Date (old → new)' },
    { value: 'amount:desc', label: 'Amount (high → low)' },
    { value: 'amount:asc', label: 'Amount (low → high)' },
    { value: 'category:asc', label: 'Category (A → Z)' },
    { value: 'category:desc', label: 'Category (Z → A)' },
  ]

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
        <div>
          <div className="text-sm uppercase tracking-[0.18em] text-[rgb(var(--muted))]">Transactions</div>
          <div className="text-2xl font-semibold tracking-tight md:text-3xl">
            View and manage your transactions
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto md:items-center md:flex-wrap" role="group" aria-label="Transaction data actions">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              title="Download JSON export"
              onClick={handleExportJSON}
              disabled={rows.length === 0}
            >
              <Download size={16} />
              Export JSON
            </Button>
            <Button
              variant="secondary"
              size="sm"
              title="Download CSV export"
              onClick={handleExportCSV}
              disabled={rows.length === 0}
            >
              <Download size={16} />
              Export CSV
            </Button>
          </div>
          {canEdit ? (
            <div className="flex flex-wrap items-center gap-2 border-l border-[rgb(var(--border))] pl-3 sm:ml-2">
              <Button
                variant="secondary"
                size="sm"
                className="opacity-90 transition hover:opacity-100"
                title="Upload CSV to add multiple transactions"
                onClick={handleImportClick}
              >
                <Upload size={16} />
                Import CSV
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="opacity-60 transition hover:opacity-90 text-[rgb(var(--muted))]"
                title="Download a sample CSV file"
                onClick={handleSampleCsvDownload}
              >
                <Download size={16} />
                Download Sample CSV
              </Button>
            </div>
          ) : null}
          {canEdit ? (
            <Button
              variant="primary"
              className="min-w-[170px] rounded-2xl shadow-md sm:ml-2"
              title="Add a new transaction"
              onClick={() => setOpenAdd(true)}
            >
              <Plus size={16} />
              Add transaction
            </Button>
          ) : null}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCsvInput}
          />
        </div>
      </div>

<div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 shadow-card">
            <div className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--muted))]">Transactions</div>
            <div className="mt-3 text-3xl font-semibold">{rows.length}</div>
            <div className="mt-2 text-sm text-[rgb(var(--muted))]">Filtered transactions</div>
          </div>
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 shadow-card">
            <div className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--muted))]">Income</div>
            <div className="mt-3 text-3xl font-semibold text-[rgb(var(--success))]">
              {formatCurrency(filteredSummary.income)}
            </div>
            <div className="mt-2 text-sm text-[rgb(var(--muted))]">Income total</div>
          </div>
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 shadow-card">
            <div className="text-xs uppercase tracking-[0.2em] text-[rgb(var(--muted))]">Expenses</div>
            <div className="mt-3 text-3xl font-semibold text-[rgb(var(--danger))]">
              {formatCurrency(filteredSummary.expenses)}
            </div>
            <div className="mt-2 text-sm text-[rgb(var(--muted))]">Expense total</div>
          </div>
        </div>

      {feedback ? (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-[rgb(var(--success))] bg-[rgb(220,249,237)] text-[rgb(15,81,44)]'
              : feedback.type === 'warning'
              ? 'border-[rgb(var(--warning))] bg-[rgb(255,249,230)] text-[rgb(120,61,8)]'
              : 'border-[rgb(var(--danger))] bg-[rgb(254,226,226)] text-[rgb(127,29,29)]'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <Card className="p-4 md:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
          <div className="md:col-span-5">
            <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Search</div>
            <Input
              value={filters.query}
              placeholder="Search description, category, date…"
              onChange={(e) => setFilters({ query: e.target.value })}
            />
          </div>
          <div className="md:col-span-2">
            <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Type</div>
            <Select
              value={filters.type}
              onChange={(e) => setFilters({ type: e.target.value as 'all' | TransactionType })}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Category</div>
            <Select
              value={filters.category}
              onChange={(e) =>
                setFilters({ category: e.target.value as 'all' | TransactionCategory })
              }
            >
              <option value="all">All</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Sort</div>
            <Select
              value={`${filters.sortKey}:${filters.sortDir}`}
              onChange={(e) => {
                const value = e.target.value as `${SortKey}:${SortDir}`
                const [sortKey, sortDir] = value.split(':') as [SortKey, SortDir]
                setFilters({ sortKey, sortDir })
              }}
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {filterChips.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] p-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {filterChips.map((chip) => (
                <span
                  key={chip.key}
                  className="rounded-full border border-[rgb(var(--border))] bg-white px-3 py-1 text-xs font-medium text-[rgb(var(--text))]"
                >
                  {chip.label}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFilters({ query: '', type: 'all', category: 'all' })}
              className="text-xs font-semibold text-[rgb(var(--primary))] hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : null}

        <div className="mt-4 overflow-x-auto rounded-xl border border-[rgb(var(--border))]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[rgb(var(--surface))] text-xs uppercase text-[rgb(var(--muted))]">
              <tr>
                <th className="sticky top-0 z-10 bg-[rgb(var(--surface))] px-4 py-3">Date</th>
                <th className="sticky top-0 z-10 bg-[rgb(var(--surface))] px-4 py-3">Description</th>
                <th className="sticky top-0 z-10 bg-[rgb(var(--surface))] px-4 py-3">Category</th>
                <th className="sticky top-0 z-10 bg-[rgb(var(--surface))] px-4 py-3">Type</th>
                <th className="sticky top-0 z-10 bg-[rgb(var(--surface))] px-4 py-3 text-right">Amount</th>
                {canEdit ? (
                  <th className="sticky top-0 z-10 bg-[rgb(var(--surface))] px-4 py-3 text-right">
                    Actions
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-sm text-[rgb(var(--muted))]" colSpan={canEdit ? 6 : 5}>
                    {noData ? (
                      'No transactions yet. Switch to Admin and add your first transaction.'
                    ) : noResults ? (
                      'No matching transactions. Try a different filter or search term.'
                    ) : (
                      'No transactions available.'
                    )}
                  </td>
                </tr>
              ) : (
                rows.map((t) => (
                  <tr
                    key={t.id}
                    className="border-t border-[rgb(var(--border))] transition-colors duration-200 hover:bg-[rgb(var(--surface))]"
                  >
                    <td className="whitespace-nowrap px-4 py-4">{formatDate(t.date)}</td>
                    <td className="min-w-[260px] px-4 py-4">
                      <div className="font-medium">{t.description}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <Badge
                        className="capitalize"
                        style={{
                          backgroundColor: CATEGORY_COLORS[t.category].bg,
                          color: CATEGORY_COLORS[t.category].text,
                          borderColor: 'transparent',
                        }}
                      >
                        {t.category}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Badge tone={t.type === 'income' ? 'success' : 'danger'}>
                        {t.type === 'income' ? 'Income' : 'Expense'}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-base tabular-nums">
                      {t.type === 'income' ? (
                        <span className="text-[rgb(var(--success))]">
                          +{formatCurrency(t.amount)}
                        </span>
                      ) : (
                        <span className="text-[rgb(var(--danger))]">
                          −{formatCurrency(t.amount)}
                        </span>
                      )}
                    </td>
                    {canEdit ? (
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Edit transaction"
                            aria-label="Edit transaction"
                            className="rounded-xl transition-colors duration-200 hover:bg-[rgb(var(--surface))] hover:text-[rgb(var(--primary))]"
                            onClick={() => setEditTx(t)}
                          >
                            <Pencil size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Delete transaction"
                            aria-label="Delete transaction"
                            className="rounded-xl transition-colors duration-200 hover:bg-[rgb(var(--surface))] hover:text-[rgb(var(--danger))]"
                            onClick={() => confirmDelete(t.id)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!canEdit ? (
          <div className="mt-3 rounded-2xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-[rgb(var(--muted))]">
            You’re in <span className="font-medium">Viewer</span> mode — add/edit actions are hidden.
            Switch to <span className="font-medium">Admin</span> to manage transactions.
          </div>
        ) : null}
      </Card>

      <Modal
        open={openAdd}
        title="Add transaction"
        description="Admin-only demo action. Data is stored in localStorage."
        onClose={() => setOpenAdd(false)}
      >
        <TransactionForm
          submitLabel="Add"
          onCancel={() => setOpenAdd(false)}
          onSubmit={(draft) => {
            addTransaction(draft)
            setOpenAdd(false)
            setFeedback({ type: 'success', message: 'Transaction added successfully.' })
          }}
        />
      </Modal>

      <Modal
        open={!!editTx}
        title="Edit transaction"
        description={editTx ? `Editing “${editTx.description}”.` : undefined}
        onClose={() => setEditTx(null)}
      >
        {editTx ? (
          <TransactionForm
            initial={editTx}
            submitLabel="Save"
            onCancel={() => setEditTx(null)}
            onSubmit={(draft) => {
              updateTransaction(editTx.id, draft)
              setEditTx(null)
              setFeedback({ type: 'success', message: 'Transaction updated successfully.' })
            }}
          />
        ) : null}
      </Modal>
    </div>
  )
}

