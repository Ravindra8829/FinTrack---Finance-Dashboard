import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMemo, useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useAppStore } from '../store/useAppStore'
import {
  formatCurrency,
  monthlyNetTrend,
  spendingByCategory,
  sumByType,
  weeklyNetTrend,
} from '../utils/transactions'

const PIE_COLORS = [
  '#6366F1',
  '#22C55E',
  '#F59E0B',
  '#EF4444',
  '#06B6D4',
  '#A855F7',
  '#84CC16',
  '#F97316',
]

function renderActiveShape(props: any) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
  } = props

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 8}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.2}
      />
    </g>
  )
}

export function DashboardPage() {
  const transactions = useAppStore((s) => s.transactions)

  const [range, setRange] = useState<'monthly' | 'weekly'>('monthly')
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number | null>(null)

  const summary = sumByType(transactions)
  const trend = useMemo(
    () => (range === 'weekly' ? weeklyNetTrend(transactions) : monthlyNetTrend(transactions)),
    [transactions, range],
  )
  const categories = useMemo(() => spendingByCategory(transactions).slice(0, 6), [transactions])
  const categoryTotal = useMemo(
    () => categories.reduce((sum, category) => sum + category.value, 0),
    [categories],
  )
  const activePieProps = useMemo(
    () => ({
      activeIndex: activeCategoryIndex ?? undefined,
      activeShape: renderActiveShape,
    }) as any,
    [activeCategoryIndex],
  )

  const rangeLabel = range === 'weekly' ? 'Weekly net' : 'Monthly net'
  const empty = transactions.length === 0

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-sm text-[rgb(var(--muted))]">Dashboard</div>
          <div>
            <div className="text-2xl font-semibold tracking-tight md:text-3xl">
              Finance Dashboard
            </div>
            <div className="mt-2 text-sm text-[rgb(var(--muted))]">
              A complete view of your financial activity
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        <Card className="p-6">
          <div className="text-sm text-[rgb(var(--muted))]">Total balance</div>
          <div className="mt-4 text-4xl font-semibold tracking-tight text-[rgb(var(--text))]">
            {formatCurrency(summary.balance)}
          </div>
          <div className="mt-3 text-sm text-[rgb(var(--muted))]">Income − expenses</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-[rgb(var(--muted))]">Income</div>
          <div className="mt-4 text-4xl font-semibold tracking-tight text-[rgb(var(--success))]">
            {formatCurrency(summary.income)}
          </div>
          <div className="mt-3 text-sm text-[rgb(var(--muted))]">Across all transactions</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-[rgb(var(--muted))]">Expenses</div>
          <div className="mt-4 text-4xl font-semibold tracking-tight text-[rgb(var(--danger))]">
            {formatCurrency(summary.expenses)}
          </div>
          <div className="mt-3 text-sm text-[rgb(var(--muted))]">Across all transactions</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-5 md:gap-4">
        <Card className="p-5 md:col-span-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-sm text-[rgb(var(--muted))]">Balance trend</div>
              <div className="mt-1 text-base font-semibold">{rangeLabel}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={range === 'monthly' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setRange('monthly')}
              >
                Monthly
              </Button>
              <Button
                variant={range === 'weekly' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setRange('weekly')}
              >
                Weekly
              </Button>
            </div>
          </div>
          <div className="mt-4 h-64">
            {trend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[rgb(var(--muted))]">
                No data yet — add a transaction to see the trend.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="netFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="rgb(var(--primary))" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="rgb(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="4 4" vertical={false} opacity={0.4} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'rgb(var(--muted))', fontSize: 12 }}
                    padding={{ left: 14, right: 14 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'rgb(var(--muted))', fontSize: 12 }}
                    tickFormatter={(v) => `$${Math.round(v)}`}
                    width={44}
                  />
                  <Tooltip
                    cursor={{ stroke: 'rgb(var(--primary))', strokeWidth: 2, strokeOpacity: 0.15 }}
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                    labelFormatter={(label) => `${rangeLabel}: ${String(label)}`}
                    contentStyle={{
                      background: 'rgb(var(--card))',
                      border: '1px solid rgb(var(--border))',
                      borderRadius: 14,
                      padding: '10px 14px',
                    }}
                    itemStyle={{ color: 'rgb(var(--text))' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="net"
                    stroke="rgb(var(--primary))"
                    strokeWidth={3}
                    fill="url(#netFill)"
                    activeDot={{ r: 6, stroke: 'rgb(var(--primary))', strokeWidth: 2, fill: '#fff' }}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5 md:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <div className="text-sm text-[rgb(var(--muted))]">Spending breakdown</div>
              <div className="mt-1 text-base font-semibold">Top categories</div>
            </div>
            <div className="text-xs text-[rgb(var(--muted))]">Categorical view</div>
          </div>
          <div className="mt-4 h-64">
            {categories.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[rgb(var(--muted))]">
                No expenses yet — add an expense to see categories.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                    contentStyle={{
                      background: 'rgb(var(--card))',
                      border: '1px solid rgb(var(--border))',
                      borderRadius: 12,
                    }}
                  />
                  <Pie
                    {...activePieProps}
                    data={categories}
                    dataKey="value"
                    nameKey="category"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    onMouseEnter={(_, index) => setActiveCategoryIndex(index)}
                    onMouseLeave={() => setActiveCategoryIndex(null)}
                    onClick={(_, index) => setActiveCategoryIndex(index)}
                  >
                    {categories.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {empty ? (
            <div className="mt-2 text-xs text-[rgb(var(--muted))]">
              Tip: switch to <span className="font-medium">Admin</span> to add demo transactions.
            </div>
          ) : (
            <div className="mt-2 space-y-3">
              <div className="text-xs text-[rgb(var(--muted))]">Showing up to 6 categories.</div>
              <div className="space-y-2">
                {categories.map((category, idx) => (
                  <button
                    key={category.category}
                    type="button"
                    onClick={() => setActiveCategoryIndex(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition ${
                      activeCategoryIndex === idx
                        ? 'bg-[rgb(var(--surface))]'
                        : 'hover:bg-[rgb(var(--surface))]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <div>
                        <div className="text-sm font-medium text-[rgb(var(--text))]">
                          {category.category}
                        </div>
                        <div className="text-xs text-[rgb(var(--muted))]">
                          {categoryTotal > 0
                            ? `${((category.value / categoryTotal) * 100).toFixed(0)}% of expenses`
                            : '0%'}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-[rgb(var(--text))]">
                      {formatCurrency(category.value)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

