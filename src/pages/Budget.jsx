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

const supportedCurrencies = ["IDR", "USD", "MYR", "SGD", "EUR", "GBP"];

const formatAmountInput = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits
    ? new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
        Number(digits),
      )
    : "";
};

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
  const displayCurrency =
    settings.find((item) => item.id === "preferences")?.currency || "IDR";
  const [form, setForm] = useState({
    categoryId: "",
    amount: "",
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    currency: displayCurrency,
  });

  const openBudgetForm = () => {
    setForm({
      categoryId: "",
      amount: "",
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      currency: displayCurrency,
    });
    setOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    await saveBudget({
      ...form,
      amount: Number(form.amount),
      currency: form.currency,
    });
    setOpen(false);
    setForm((current) => ({ ...current, amount: "" }));
  };

  // Nilai budget dan transaksi dikonversi ke mata uang tampilan.
  // Nominal serta mata uang asli tetap disimpan seperti saat diinput.
  const rows = budgets.map((budget) => {
    const monthKey = `${budget.year}-${String(budget.month).padStart(2, "0")}`;
    const spent = transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          transaction.categoryId === budget.categoryId &&
          transaction.date.startsWith(monthKey),
      )
      .reduce(
        (total, transaction) =>
          total +
          convertAmount(
            transaction.amount,
            transaction.currency || displayCurrency,
          ),
        0,
      );
    const displayAmount = convertAmount(
      budget.amount,
      budget.currency || displayCurrency,
    );

    return {
      ...budget,
      spent,
      displayAmount,
      percent: displayAmount > 0 ? (spent / displayAmount) * 100 : 0,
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
          {rows.map((budget) => {
            const category = categories.find(
              (item) => item.id === budget.categoryId,
            );

            return (
              <Card key={budget.id}>
                <div className="flex justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                      style={{
                        background: `${category?.color || "#85877F"}18`,
                        color: category?.color || "#85877F",
                      }}
                    >
                      <CategoryIcon name={category?.icon} size={19} />
                    </span>
                    <div>
                      <p className="font-semibold">
                        {category?.name || "Removed category"}
                      </p>
                      <p className="mt-1 text-xs text-secondary">
                        {new Date(
                          budget.year,
                          budget.month - 1,
                        ).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      confirm("Delete this budget?") && deleteBudget(budget.id)
                    }
                    className="text-secondary hover:text-expense"
                    aria-label="Delete budget"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="mt-5 flex justify-between gap-3 text-sm">
                  <span>
                    {formatCurrency(budget.spent, displayCurrency)} spent
                  </span>
                  <span className="text-secondary">
                    of {formatCurrency(budget.displayAmount, displayCurrency)}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
                  <div
                    className={`h-full rounded-full ${budget.percent >= 100 ? "bg-expense" : "bg-accent"}`}
                    style={{ width: `${Math.min(100, budget.percent)}%` }}
                  />
                </div>
                <p
                  className={`mt-2 text-xs ${budget.percent >= 80 ? "text-expense" : "text-secondary"}`}
                >
                  {budget.percent.toFixed(0)}% used
                  {budget.percent >= 100
                    ? " · Budget exceeded"
                    : budget.percent >= 80
                      ? " · Approaching limit"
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
              onChange={(event) =>
                setForm({ ...form, categoryId: event.target.value })
              }
            >
              <option value="">Choose category</option>
              {categories
                .filter((category) => category.type === "expense")
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </Select>
          </Field>

          <Field label="Budget currency">
            <Select
              value={form.currency}
              onChange={(event) =>
                setForm({ ...form, currency: event.target.value })
              }
            >
              {supportedCurrencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={`Budget amount (${form.currency})`}>
            <Input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              required
              placeholder="0"
              value={formatAmountInput(form.amount)}
              onChange={(event) =>
                setForm({
                  ...form,
                  amount: event.target.value.replace(/\D/g, ""),
                })
              }
            />
            <small className="text-muted">
              Use numbers only. Thousands separators are added automatically.
            </small>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Month">
              <Select
                value={form.month}
                onChange={(event) =>
                  setForm({ ...form, month: Number(event.target.value) })
                }
              >
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {new Date(2000, index, 1).toLocaleDateString("en-US", {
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
                onChange={(event) =>
                  setForm({ ...form, year: Number(event.target.value) })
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
