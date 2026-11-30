import { useState } from "react";
import CategoryIcon from "../components/CategoryIcon";
import { Plus, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  Button,
  Card,
  Field,
  Input,
  Modal,
  Select,
  EmptyState,
} from "../components/ui";
import { formatCurrency } from "../utils/formatCurrency";
import { useCurrentDate } from "../hooks/useCurrentDate";

export default function Budget() {
  const {
    budgets,
    categories,
    transactions,
    settings,
    saveBudget,
    deleteBudget,
    convertAmount,
  } = useApp();
  const [open, setOpen] = useState(false);
  const now = useCurrentDate();
  const [form, setForm] = useState({
    categoryId: "",
    amount: "",
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    currency: settings.find((x) => x.id === "preferences")?.currency || "IDR",
  });
  const openBudgetForm = () => {
    setForm((current) => ({
      ...current,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }));
    setOpen(true);
  };
  const currency =
    settings.find((x) => x.id === "preferences")?.currency || "IDR";
  const currentCurrency = currency;
  const submit = async (e) => {
    e.preventDefault();
    await saveBudget({ ...form, currency: currentCurrency });
    setOpen(false);
    setForm({ ...form, amount: "" });
  };
  const rows = budgets.map((b) => {
    const spent = transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.categoryId === b.categoryId &&
          t.date.startsWith(`${b.year}-${String(b.month).padStart(2, "0")}`),
      )
      .reduce((s, t) => s + convertAmount(t.amount, t.currency || currency), 0);
    const convertedBudget = convertAmount(b.amount, b.currency || currency);
    return {
      ...b,
      spent,
      displayAmount: convertedBudget,
      percent: convertedBudget > 0 ? (spent / convertedBudget) * 100 : 0,
    };
  });
  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Budget</h2>
          <p className="mt-1 text-sm text-secondary">
            Set spending limits for each category and month.
          </p>
        </div>
        <Button onClick={openBudgetForm}>
          <Plus size={17} /> Create budget
        </Button>
      </div>
      {rows.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((b) => {
            const c = categories.find((x) => x.id === b.categoryId);
            return (
              <Card key={b.id}>
                <div className="flex justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                      style={{
                        background: `${c?.color || "#85877F"}18`,
                        color: c?.color || "#85877F",
                      }}
                    >
                      <CategoryIcon name={c?.icon} size={19} />
                    </span>
                    <div>
                      <p className="font-semibold">
                        {c?.name || "Removed category"}
                      </p>
                      <p className="mt-1 text-xs text-secondary">
                        {new Date(b.year, b.month - 1).toLocaleDateString(
                          "en-US",
                          { month: "long", year: "numeric" },
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      confirm("Delete this budget?") && deleteBudget(b.id)
                    }
                    className="text-secondary hover:text-expense"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
                <div className="mt-5 flex justify-between text-sm">
                  <span>{formatCurrency(b.spent, currency)} spent</span>
                  <span className="text-secondary">
                    of {formatCurrency(b.displayAmount, currency)}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
                  <div
                    className={`h-full rounded-full ${b.percent >= 100 ? "bg-expense" : "bg-accent"}`}
                    style={{ width: `${Math.min(100, b.percent)}%` }}
                  />
                </div>
                <p
                  className={`mt-2 text-xs ${b.percent >= 80 ? "text-expense" : "text-secondary"}`}
                >
                  {b.percent.toFixed(0)}% used{" "}
                  {b.percent >= 100
                    ? "· Budget exceeded"
                    : b.percent >= 80
                      ? "· Approaching limit"
                      : ""}
                </p>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No budgets set"
          text="Create a category budget to start tracking your spending limits."
        />
      )}
      <Modal open={open} title="Create budget" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Expense category">
            <Select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">Choose category</option>
              {categories
                .filter((c) => c.type === "expense")
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label={`Budget amount (${currentCurrency})`}>
            <Input
              type="number"
              min="1"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Month">
              <Select
                value={form.month}
                onChange={(e) =>
                  setForm({ ...form, month: Number(e.target.value) })
                }
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2000, i, 1).toLocaleDateString("en-US", {
                      month: "long",
                    })}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Year">
              <Input
                type="number"
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: Number(e.target.value) })
                }
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save budget</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
