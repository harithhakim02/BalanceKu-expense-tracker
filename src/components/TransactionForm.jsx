import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApp } from "../context/AppContext";
import { todayISO } from "../utils/date";
import { Button, Field, Input, Select } from "./ui";

const schema = z.object({
  title: z.string().trim().min(1, "Enter a transaction name."),
  amount: z.coerce
    .number()
    .int("Use whole numbers for the amount.")
    .positive("Amount must be greater than zero."),
  type: z.enum(["income", "expense"]),
  categoryId: z.string().min(1, "Choose a category."),
  date: z.string().min(1, "Choose a date."),
  note: z.string().max(500).optional(),
  currency: z.string().default("IDR"),
});

const formatAmountInput = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits
    ? new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
        Number(digits),
      )
    : "";
};

export default function TransactionForm({ initial, onCancel, onSubmit }) {
  const { categories, settings } = useApp();
  const currentCurrency =
    settings.find((x) => x.id === "preferences")?.currency || "IDR";
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          ...initial,
          currency: initial.currency || currentCurrency,
          amount: String(initial.amount ?? ""),
        }
      : {
          title: "",
          amount: "",
          type: "expense",
          categoryId: "",
          date: todayISO(),
          note: "",
          currency: currentCurrency,
        },
  });
  const type = watch("type");
  const filtered = categories.filter((c) => c.type === type);
  const transactionCurrency = watch("currency") || currentCurrency;

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        onSubmit({ ...values, amount: Number(values.amount) }),
      )}
    >
      <Field label="Transaction name">
        <Input
          placeholder="e.g. Lunch, monthly salary"
          {...register("title")}
        />
        {errors.title && (
          <small className="text-expense">{errors.title.message}</small>
        )}
      </Field>
      <Field label="Transaction currency">
        <Select {...register("currency")}>
          {["IDR", "USD", "MYR", "SGD", "EUR", "GBP"].map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={`Amount (${transactionCurrency})`}>
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <Input
              ref={field.ref}
              name={field.name}
              value={formatAmountInput(field.value)}
              onBlur={field.onBlur}
              onChange={(event) =>
                field.onChange(event.target.value.replace(/\D/g, ""))
              }
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              aria-label={`Amount in ${transactionCurrency}`}
            />
          )}
        />
        {errors.amount && (
          <small className="text-expense">{errors.amount.message}</small>
        )}
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <Select {...register("type")}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
        </Field>
        <Field label="Category">
          <Select {...register("categoryId")}>
            <option value="">Select category</option>
            {filtered.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          {errors.categoryId && (
            <small className="text-expense">{errors.categoryId.message}</small>
          )}
        </Field>
      </div>
      <Field label="Date">
        <Input type="date" {...register("date")} />
        {errors.date && (
          <small className="text-expense">{errors.date.message}</small>
        )}
      </Field>
      <Field label="Note (optional)">
        <textarea
          rows="3"
          placeholder="Add a note..."
          {...register("note")}
          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {initial ? "Save changes" : "Add transaction"}
        </Button>
      </div>
    </form>
  );
}
