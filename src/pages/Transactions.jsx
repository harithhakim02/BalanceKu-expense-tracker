import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Download } from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
} from "../components/ui";
import TransactionForm from "../components/TransactionForm";
import { formatCurrency } from "../utils/formatCurrency";
import { formatShortDate } from "../utils/date";
import CategoryIcon from "../components/CategoryIcon";

export default function Transactions() {
  const {
    transactions,
    categories,
    settings,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    convertAmount,
  } = useApp();
  const [modal, setModal] = useState(false),
    [editing, setEditing] = useState(null);
  const [search, setSearch] = useState(""),
    [type, setType] = useState("all"),
    [category, setCategory] = useState("all");
  const currency =
    settings.find((x) => x.id === "preferences")?.currency || "IDR";
  const filtered = useMemo(
    () =>
      transactions
        .filter(
          (t) =>
            (type === "all" || t.type === type) &&
            (category === "all" || t.categoryId === category) &&
            `${t.title} ${t.note || ""}`
              .toLowerCase()
              .includes(search.toLowerCase()),
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, type, category, search],
  );
  const submit = async (values) => {
    if (editing) await updateTransaction({ ...editing, ...values });
    else await addTransaction(values);
    setModal(false);
    setEditing(null);
  };
  const exportCSV = async () => {
    const { exportTransactionsCSV } = await import("../utils/exportReports");
    exportTransactionsCSV(filtered, categories, currency);
  };
  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Transactions</h2>
          <p className="mt-1 text-sm text-secondary">
            Manage your income and expenses.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCSV}>
            <Download size={16} /> CSV
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setModal(true);
            }}
          >
            <Plus size={17} /> Add new
          </Button>
        </div>
      </div>
      <Card>
        <div className="grid gap-3 md:grid-cols-[1fr_180px_200px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-muted" size={16} />
            <Input
              className="pl-9"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </Select>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </Card>
      {filtered.length ? (
        <Card className="overflow-hidden !p-0">
          <div className="divide-y divide-border">
            {filtered.map((t) => {
              const c = categories.find((x) => x.id === t.categoryId);
              return (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                        style={{
                          background: `${c?.color || "#85877F"}18`,
                          color: c?.color || "#85877F",
                        }}
                      >
                        <CategoryIcon name={c?.icon} size={19} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {t.title}
                        </p>
                        <p className="mt-1 text-xs text-secondary">
                          {c?.name || "Uncategorized"} ·{" "}
                          {formatShortDate(t.date)}
                          {t.note ? ` · ${t.note}` : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p
                    className={`text-sm font-semibold ${t.type === "income" ? "text-income" : "text-foreground"}`}
                  >
                    {t.type === "income" ? "+" : "−"}
                    {formatCurrency(
                      convertAmount(t.amount, t.currency || currency),
                      currency,
                    )}
                  </p>
                  <div className="flex gap-1">
                    <button
                      className="rounded-md p-2 text-secondary hover:bg-surface-hover"
                      onClick={() => {
                        setEditing(t);
                        setModal(true);
                      }}
                      aria-label="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="rounded-md p-2 text-secondary hover:bg-expense-light hover:text-expense"
                      onClick={async () => {
                        if (confirm("Delete this transaction?"))
                          await deleteTransaction(t.id);
                      }}
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No matching transactions"
          text="Try changing your filters or add a new transaction."
        />
      )}
      <p className="text-xs text-muted">
        Showing {filtered.length} of {transactions.length} transactions.
      </p>
      <Modal
        open={modal}
        title={editing ? "Edit transaction" : "Add transaction"}
        onClose={() => {
          setModal(false);
          setEditing(null);
        }}
      >
        <TransactionForm
          initial={editing || undefined}
          onCancel={() => {
            setModal(false);
            setEditing(null);
          }}
          onSubmit={submit}
        />
      </Modal>
    </div>
  );
}
