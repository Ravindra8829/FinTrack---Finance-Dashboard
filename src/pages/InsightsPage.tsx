import { Activity, PieChart, TrendingUp } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { useAppStore } from '../store/useAppStore'
import {
  formatCurrency,
  highestSpendingCategory,
  monthlyNetTrend,
  spendingByCategory,
  sumByType,
} from '../utils/transactions'

export function InsightsPage() {
  const transactions = useAppStore((s) => s.transactions)

  const summary = sumByType(transactions)
  const topCategory = highestSpendingCategory(transactions)
  const trend = monthlyNetTrend(transactions)
  const latest = trend.at(-1)
  const prev = trend.at(-2)

  const monthlyDelta = latest && prev ? latest.net - prev.net : null
  const monthlyDeltaPct =
    latest && prev && prev.net !== 0 ? ((latest.net - prev.net) / Math.abs(prev.net)) * 100 : null

  const categories = spendingByCategory(transactions).slice(0, 5)

  const overviewMessage = summary.balance >= 0
    ? 'Your cashflow is healthy. Keep an eye on top expenses and preserve this momentum.'
    : 'Your spending exceeds income. Reduce the largest categories to move toward positive cashflow.'

  const monthlyMessage = latest && prev
    ? monthlyDelta! >= 0
      ? `Net improved by ${formatCurrency(monthlyDelta!)} over ${prev.month}. Continue trimming weak categories to keep growth steady. (${monthlyDeltaPct?.toFixed(0)}%)`
      : `Net dropped by ${formatCurrency(Math.abs(monthlyDelta!))} since ${prev.month}. Review spending and cut one or two categories by 10%.`
    : 'Need at least two months of data to generate a reliable trend.'

  const actionMessage = topCategory
    ? latest && prev
      ? monthlyDelta! < 0
        ? `Your biggest expense bucket is ${topCategory.category}. Try reducing it by 10% next month to improve net flow.`
        : `Your top expense is ${topCategory.category}. Keep tracking it and aim to lower spending in the same bucket next month.`
      : `Add more transactions to see how ${topCategory.category} affects your month-over-month cash flow.`
    : 'Add a few expense transactions and we’ll surface the category that impacts your monthly net.'

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.24em] text-[rgb(var(--muted))]">
          Insights
        </div>
        <div className="text-2xl font-semibold tracking-tight md:text-3xl">
          Financial Insights
        </div>
        <div className="mt-2 text-sm text-[rgb(var(--muted))]">
          Understand your spending patterns and trends
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm text-[rgb(var(--muted))]">
            <PieChart size={16} />
            <span>Top spending category</span>
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {topCategory ? topCategory.category : '—'}
          </div>
          <div className="mt-2 text-sm text-[rgb(var(--muted))]">
            {topCategory ? `${formatCurrency(topCategory.value)} spent` : 'No expenses yet.'}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm text-[rgb(var(--muted))]">
            <Activity size={16} />
            <span>Monthly performance</span>
          </div>
          <div className="mt-2 flex items-end gap-3">
            {monthlyDelta === null ? (
              <div className="text-2xl font-semibold">—</div>
            ) : monthlyDelta >= 0 ? (
              <div className="text-2xl font-semibold text-[rgb(var(--success))]">
                +{formatCurrency(monthlyDelta)}
              </div>
            ) : (
              <div className="text-2xl font-semibold text-[rgb(var(--danger))]">
                {formatCurrency(monthlyDelta)}
              </div>
            )}
            {monthlyDeltaPct !== null ? (
              <div className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                (monthlyDelta ?? 0) >= 0
                  ? 'bg-[rgb(var(--success))]/[0.12] text-[rgb(var(--success))]'
                  : 'bg-[rgb(var(--danger))]/[0.12] text-[rgb(var(--danger))]'
              }`}>
                {monthlyDeltaPct >= 0 ? '+' : ''}{monthlyDeltaPct.toFixed(0)}%
              </div>
            ) : null}
          </div>
          <div className="mt-1 text-sm text-[rgb(var(--muted))]">
            {monthlyMessage}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm text-[rgb(var(--muted))]">
            <TrendingUp size={16} />
            <span>Financial health</span>
          </div>
          <div className="mt-2 text-2xl font-semibold text-[rgb(var(--text))]">
            {formatCurrency(summary.balance)}
          </div>
          <div className="mt-2 text-sm text-[rgb(var(--muted))]">
            {overviewMessage}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <Card className="p-5">
          <div className="text-sm text-[rgb(var(--muted))]">What’s driving expenses</div>
          <div className="mt-1 text-base font-semibold">Top 5 expense categories</div>
          <div className="mt-4 space-y-3">
            {categories.length === 0 ? (
              <div className="text-sm text-[rgb(var(--muted))]">
                No expenses yet — add an expense to see insights.
              </div>
            ) : (
              categories.map((c) => (
                <div key={c.category} className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium">{c.category}</div>
                  <div className="text-sm text-[rgb(var(--muted))]">{formatCurrency(c.value)}</div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm text-[rgb(var(--muted))]">Actionable observation</div>
          <div className="mt-1 text-base font-semibold">A simple next step</div>
          <div className="mt-4 text-sm leading-relaxed text-[rgb(var(--muted))]">
            {actionMessage}
          </div>
        </Card>
      </div>
    </div>
  )
}

