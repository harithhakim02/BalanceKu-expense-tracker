import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useApp } from "../context/AppContext";
import { Card, Select, EmptyState } from "../components/ui";
import { formatCurrency } from "../utils/formatCurrency";
import { monthKey } from "../utils/date";
import { useCurrentDate } from "../hooks/useCurrentDate";

const axisStyle = { fontSize: 11, fill: "var(--color-muted)" };
const categoryPalette = [
  "#78836A",
  "#C47B72",
  "#B18A62",
  "#8A927E",
  "#9B8FAD",
  "#6F9290",
  "#C0A16B",
];

function MoneyTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs text-secondary">{label}</p>
      {payload.map((item) => (
        <p
          key={item.dataKey}
          className="text-sm font-semibold"
          style={{ color: item.color }}
        >
          {item.name}: {formatCurrency(item.value, currency)}
        </p>
      ))}
    </div>
  );
}

export default function Analytics() {
  const { transactions, categories, settings, convertAmount } = useApp();
  const now = useCurrentDate();
  const currentYear = now.getFullYear();
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [period, setPeriod] = useState("6");
  useEffect(() => setSelectedYear(String(currentYear)), [currentYear]);
  const currency =
    settings.find((x) => x.id === "preferences")?.currency || "IDR";
  const transactionYears = [
    ...new Set(
      transactions
        .map((t) => Number(String(t.date || "").slice(0, 4)))
        .filter((year) => Number.isFinite(year) && year > 0),
    ),
  ].sort((a, b) => b - a);
  const hasMultipleYears = transactionYears.length > 1;
  const availableYears = [...new Set([currentYear, ...transactionYears])].sort(
    (a, b) => b - a,
  );
  const year = Number(selectedYear);
  const periodMonths = Number(period);
  const data = useMemo(() => {
    const months = hasMultipleYears
      ? Array.from({ length: 12 }, (_, i) => new Date(year, i, 1))
      : Array.from({ length: periodMonths }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth(), 1);
          d.setMonth(d.getMonth() - periodMonths + 1 + i);
          return d;
        });
    return months.map((d) => {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const items = transactions.filter((t) => monthKey(t.date) === key);
      return {
        month: d.toLocaleDateString("id-ID", {
          month: "short",
          ...(hasMultipleYears ? {} : { year: "2-digit" }),
        }),
        income: items
          .filter((t) => t.type === "income")
          .reduce(
            (s, t) => s + convertAmount(t.amount, t.currency || currency),
            0,
          ),
        expense: items
          .filter((t) => t.type === "expense")
          .reduce(
            (s, t) => s + convertAmount(t.amount, t.currency || currency),
            0,
          ),
      };
    });
  }, [
    transactions,
    year,
    periodMonths,
    hasMultipleYears,
    now,
    currency,
    convertAmount,
  ]);
  const yearTransactions = hasMultipleYears
    ? transactions.filter((t) => String(t.date || "").startsWith(`${year}-`))
    : transactions;
  const expenses = yearTransactions.filter((t) => t.type === "expense");
  const byCategory = categories
    .filter((c) => c.type === "expense")
    .map((c) => ({
      ...c,
      value: expenses
        .filter((t) => t.categoryId === c.id)
        .reduce(
          (s, t) => s + convertAmount(t.amount, t.currency || currency),
          0,
        ),
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const totalIncome = yearTransactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + convertAmount(t.amount, t.currency || currency), 0);
  const totalExpense = expenses.reduce(
    (s, t) => s + convertAmount(t.amount, t.currency || currency),
    0,
  );
  const rate =
    totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  const totalCategoryExpense = byCategory.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Analytics</h2>
          <p className="mt-1 text-sm text-secondary">
            {hasMultipleYears
              ? "Yearly overview of your income and expenses."
              : "Understand where your money comes from and goes."}
          </p>
        </div>
        {hasMultipleYears ? (
          <Select
            aria-label="Select year"
            className="w-auto min-w-36"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {availableYears.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        ) : (
          <Select
            aria-label="Select period"
            className="w-auto min-w-40"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="3">Last 3 months</option>
            <option value="6">Last 6 months</option>
            <option value="12">Last 12 months</option>
          </Select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Card>
          <p className="text-xs text-secondary">
            {hasMultipleYears ? `Income in ${year}` : "Total income"}
          </p>
          <p className="mt-2 break-words text-lg font-semibold text-income">
            {formatCurrency(totalIncome, currency)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-secondary">
            {hasMultipleYears ? `Expenses in ${year}` : "Total expenses"}
          </p>
          <p className="mt-2 break-words text-lg font-semibold">
            {formatCurrency(totalExpense, currency)}
          </p>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <p className="text-xs text-secondary">Savings rate</p>
          <p className="mt-2 text-lg font-semibold">
            {totalIncome > 0 ? `${rate.toFixed(1)}%` : "—"}
          </p>
          <p className="mt-1 text-xs text-muted">
            Income minus expenses, compared to income
          </p>
        </Card>
      </div>

      <Card>
        <div className="mb-5">
          <h3 className="font-semibold">Income vs expenses</h3>
          <p className="mt-1 text-xs text-secondary">
            {hasMultipleYears
              ? `Monthly comparison for ${year}`
              : `Monthly comparison for the last ${period} months`}
          </p>
        </div>
        <div
          className="h-80 w-full"
          role="img"
          aria-label="Bar chart comparing monthly income and expenses"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: 2, bottom: 0 }}
              barGap={6}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--color-border)"
                strokeDasharray="3 5"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={axisStyle}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={axisStyle}
                width={54}
                tickFormatter={(v) =>
                  new Intl.NumberFormat("id-ID", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(v)
                }
              />
              <Tooltip
                content={<MoneyTooltip currency={currency} />}
                cursor={{ fill: "var(--color-surface-hover)" }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#66866B"
                radius={[5, 5, 0, 0]}
                maxBarSize={34}
              />
              <Bar
                dataKey="expense"
                name="Expenses"
                fill="#C47B72"
                radius={[5, 5, 0, 0]}
                maxBarSize={34}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-secondary">
          <span className="inline-flex items-center gap-2">
            <i className="h-2.5 w-2.5 rounded-sm bg-income" /> Income
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="h-2.5 w-2.5 rounded-sm bg-expense" /> Expenses
          </span>
        </div>
      </Card>

      <Card>
        <div className="mb-4">
          <h3 className="font-semibold">Expenses by category</h3>
          <p className="mt-1 text-xs text-secondary">
            {hasMultipleYears
              ? `Distribution of expenses in ${year}`
              : "Distribution across all recorded expenses"}
          </p>
        </div>
        {byCategory.length ? (
          <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="relative mx-auto h-64 w-full max-w-sm">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="63%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="var(--color-surface)"
                    strokeWidth={3}
                  >
                    {byCategory.map((item, index) => (
                      <Cell
                        key={item.id}
                        fill={
                          item.color ||
                          categoryPalette[index % categoryPalette.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(value, currency)}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 10,
                      color: "var(--color-foreground)",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs text-secondary">Total expenses</span>
                <strong className="mt-1 max-w-[80%] truncate text-center text-sm font-semibold">
                  {formatCurrency(totalCategoryExpense, currency)}
                </strong>
              </div>
            </div>
            <div className="space-y-3">
              {byCategory.map((item, index) => {
                const percent = totalCategoryExpense
                  ? (item.value / totalCategoryExpense) * 100
                  : 0;
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-center gap-2">
                        <i
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              item.color ||
                              categoryPalette[index % categoryPalette.length],
                          }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-secondary">
                        {percent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-hover">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${percent}%`,
                          backgroundColor:
                            item.color ||
                            categoryPalette[index % categoryPalette.length],
                        }}
                      />
                    </div>
                    <p className="text-xs text-secondary">
                      {formatCurrency(item.value, currency)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <EmptyState
            title="No expense data"
            text="Add expenses to see your category breakdown."
          />
        )}
      </Card>
    </div>
  );
}
