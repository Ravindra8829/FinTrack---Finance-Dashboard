import { useMemo, useState } from 'react'
import type { Transaction, TransactionCategory, TransactionDraft, TransactionType } from '../types'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Select } from './ui/Select'

const categories: TransactionCategory[] = [
  'Salary',
  'Freelance',
  'Investments',
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Other',
]

function toDraft(tx?: Transaction | null): TransactionDraft {
  if (tx) {
    const { id, ...draft } = tx
    void id
    return draft
  }
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  return {
    date: `${yyyy}-${mm}-${dd}`,
    description: '',
    amount: 0,
    type: 'expense',
    category: 'Food',
  }
}

export function TransactionForm({
  initial,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  initial?: Transaction | null
  submitLabel: string
  onCancel: () => void
  onSubmit: (draft: TransactionDraft) => void
}) {
  const [draft, setDraft] = useState<TransactionDraft>(() => toDraft(initial))
  const [touched, setTouched] = useState(false)

  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    if (!draft.date) e.date = 'Date is required.'
    if (!draft.description.trim()) e.description = 'Description is required.'
    if (!Number.isFinite(draft.amount) || draft.amount <= 0) e.amount = 'Enter an amount > 0.'
    if (!draft.category) e.category = 'Category is required.'
    if (!draft.type) e.type = 'Type is required.'
    return e
  }, [draft])

  const canSubmit = Object.keys(errors).length === 0

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        if (!canSubmit) return
        onSubmit(draft)
      }}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Date</div>
          <Input
            type="date"
            value={draft.date}
            onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
          />
          {touched && errors.date ? (
            <div className="mt-1 text-xs text-[rgb(var(--danger))]">{errors.date}</div>
          ) : null}
        </div>
        <div>
          <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Type</div>
          <Select
            value={draft.type}
            onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as TransactionType }))}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
          {touched && errors.type ? (
            <div className="mt-1 text-xs text-[rgb(var(--danger))]">{errors.type}</div>
          ) : null}
        </div>
      </div>

      <div>
        <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Description</div>
        <Input
          value={draft.description}
          placeholder="e.g., Groceries, Salary, Rent"
          onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
        />
        {touched && errors.description ? (
          <div className="mt-1 text-xs text-[rgb(var(--danger))]">{errors.description}</div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Amount</div>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={Number.isFinite(draft.amount) ? String(draft.amount) : ''}
            onChange={(e) => setDraft((d) => ({ ...d, amount: Number(e.target.value) }))}
          />
          {touched && errors.amount ? (
            <div className="mt-1 text-xs text-[rgb(var(--danger))]">{errors.amount}</div>
          ) : null}
        </div>
        <div>
          <div className="mb-1 text-xs font-medium text-[rgb(var(--muted))]">Category</div>
          <Select
            value={draft.category}
            onChange={(e) =>
              setDraft((d) => ({ ...d, category: e.target.value as TransactionCategory }))
            }
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          {touched && errors.category ? (
            <div className="mt-1 text-xs text-[rgb(var(--danger))]">{errors.category}</div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={!canSubmit}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

