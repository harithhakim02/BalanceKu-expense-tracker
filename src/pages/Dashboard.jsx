import CategoryIcon from "../components/CategoryIcon";
import { useMemo, useState } from "react";
import { Plus, ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";
import { formatShortDate, monthKey } from "../utils/date";
import { Button, Card, Modal, EmptyState } from "../components/ui";
import TransactionForm from "../components/TransactionForm";
import { useCurrentDate } from "../hooks/useCurrentDate";

const axisStyle = { fontSize: 11, fill: "var(--color-muted)" };

function ChartTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs text-secondary">{label}</p>
      <p className="text-sm font-semibold text-accent">
        {formatCurrency(payload[0].value, currency)}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const {
    transactions,
    categories,
    settings,
    ready,
    addTransaction,
    convertAmount,
    exchangeRateError,
  } = useApp();
  const [open, setOpen] = useState(false);
  const prefs = settings.find((x) => x.id === "preferences") || {};
  const currency = prefs.currency || "IDR";
  const now = useCurrentDate();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const current = transactions.filter((t) => monthKey(t.date) === currentMonth);
  const income = current
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + convertAmount(t.amount, t.currency || currency), 0);
  const expense = current
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + convertAmount(t.amount, t.currency || currency), 0);
  const balance = transactions.reduce(
    (s, t) =>
      s +
      (t.type === "income" ? 1 : -1) *
        convertAmount(t.amount, t.currency || currency),
    0,
  );
  const chart = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        return {
          month: d.toLocaleDateString("en-EN", { month: "short" }),
          expense: transactions
            .filter((t) => monthKey(t.date) === key && t.type === "expense")
            .reduce(
              (s, t) => s + convertAmount(t.amount, t.currency || currency),
              0,
            ),
        };
      }),
    [transactions, now.getFullYear(), now.getMonth(), currency, convertAmount],
  );
  const recent = [...transactions]
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        (b.createdAt || "").localeCompare(a.createdAt || ""),
    )
    .slice(0, 5);
  const hasChartData = chart.some((item) => item.expense > 0);
  const submit = async (values) => {
    await addTransaction(values);
    setOpen(false);
  };

  if (!ready)
    return (
      <div className="py-20 text-center text-sm text-secondary">
        Loading your account data…
      </div>
    );

  return (
    <div className="page-enter space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-secondary">
            {now.toLocaleDateString("en-EN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Your money, in focus.
          </h2>
          <p className="mt-1 text-sm text-secondary">
            A simple overview of your finances this month.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={17} /> Add transaction
        </Button>
      </div>

      {exchangeRateError && (
        <p className="text-xs text-expense">
          Live exchange rate unavailable. Amounts in other currencies may be
          shown without conversion until rates are available.
        </p>
      )}
      <Card className="dashboard-balance-card">
        <div className="flex items-center gap-2 text-sm text-white/75">
          <Wallet size={17} /> Total balance
        </div>
        <p className="mt-3 break-words text-3xl font-semibold sm:text-4xl">
          {formatCurrency(balance, currency)}
        </p>
        <p className="mt-2 text-xs text-white/70">
          All-time balance from your recorded transactions
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <Card>
          <div className="flex items-center gap-2 text-sm text-secondary">
            <span className="rounded-lg bg-income-light p-2 text-income">
              <ArrowDownRight size={17} />
            </span>{" "}
            Income this month
          </div>
          <p className="mt-4 break-words text-lg font-semibold sm:text-2xl">
            {formatCurrency(income, currency)}
          </p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 text-sm text-secondary">
            <span className="rounded-lg bg-expense-light p-2 text-expense">
              <ArrowUpRight size={17} />
            </span>{" "}
            Expenses this month
          </div>
          <p className="mt-4 break-words text-lg font-semibold sm:text-2xl">
            {formatCurrency(expense, currency)}
          </p>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Spending overview</h3>
              <p className="mt-1 text-xs text-secondary">
                Your expenses over the last six months
              </p>
            </div>
            <Link
              className="shrink-0 text-xs font-medium text-accent hover:underline"
              to="/analytics"
            >
              View analytics
            </Link>
          </div>
          {hasChartData ? (
            <div
              className="h-64 min-w-0 w-full"
              role="img"
              aria-label="Area chart showing expenses over the last six months"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chart}
                  margin={{ top: 8, right: 8, left: 2, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="balancekuSpendFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--color-accent)"
                        stopOpacity={0.22}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-accent)"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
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
                    width={48}
                    tickFormatter={(v) =>
                      new Intl.NumberFormat("id-ID", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(v)
                    }
                  />
                  <Tooltip
                    content={<ChartTooltip currency={currency} />}
                    cursor={{
                      stroke: "var(--color-border-hover)",
                      strokeDasharray: "4 4",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="var(--color-accent)"
                    strokeWidth={2.5}
                    fill="url(#balancekuSpendFill)"
                    activeDot={{
                      r: 4,
                      strokeWidth: 0,
                      fill: "var(--color-accent)",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/60 px-5 py-8 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-accent-light text-accent">
                <Wallet size={20} />
              </span>
              <p className="text-sm font-semibold">No spending data yet</p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-secondary">
                Your spending chart will appear here after you record your first
                expense.
              </p>
              <Button className="mt-4" onClick={() => setOpen(true)}>
                <Plus size={15} /> Add expense
              </Button>
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Recent transactions</h3>
            <Link
              to="/transactions"
              className="text-xs font-medium text-accent hover:underline"
            >
              See all
            </Link>
          </div>
          {recent.length ? (
            <div className="space-y-4">
              {recent.map((t) => {
                const c = categories.find((x) => x.id === t.categoryId);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                        style={{
                          background: `${c?.color || "#85877F"}18`,
                          color: c?.color || "#85877F",
                        }}
                      >
                        <CategoryIcon name={c?.icon} size={17} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {t.title}
                        </p>
                        <p className="text-xs text-secondary">
                          {c?.name || "Uncategorized"} ·{" "}
                          {formatShortDate(t.date)}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`shrink-0 text-sm font-semibold ${t.type === "income" ? "text-income" : "text-foreground"}`}
                    >
                      {t.type === "income" ? "+" : "−"}
                      {formatCurrency(
                        convertAmount(t.amount, t.currency || currency),
                        currency,
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No transactions yet"
              text="Add your first record to see your activity here."
            />
          )}
        </Card>
      </div>
      <Modal open={open} title="Add transaction" onClose={() => setOpen(false)}>
        <TransactionForm onCancel={() => setOpen(false)} onSubmit={submit} />
      </Modal>
    </div>
  );
}
