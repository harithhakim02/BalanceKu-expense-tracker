import { useState } from "react";
import { Plus, Pencil, Trash2, Check, Sparkles } from "lucide-react";
import CategoryIcon, { categoryIconOptions } from "../components/CategoryIcon";
import { useApp } from "../context/AppContext";
import { Button, Card, Field, Input, Modal, Select } from "../components/ui";

export default function Categories() {
  const { categories, transactions, saveCategory, deleteCategory } = useApp();
  const [open, setOpen] = useState(false),
    [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    type: "expense",
    color: "#78836A",
    icon: "Tag",
  });
  const begin = (item = null) => {
    setEditing(item);
    setForm(
      item
        ? { ...item }
        : { name: "", type: "expense", color: "#78836A", icon: "Tag" },
    );
    setOpen(true);
  };
  const submit = async (e) => {
    e.preventDefault();
    await saveCategory(form);
    setOpen(false);
  };
  const remove = async (item) => {
    if (item.isDefault) {
      alert(
        "Default categories are kept to preserve the starter category set.",
      );
      return;
    }
    const linked = transactions.some((t) => t.categoryId === item.id);
    let replacement;
    if (linked) {
      replacement = categories.find(
        (c) => c.id !== item.id && c.type === item.type,
      )?.id;
      if (!replacement) {
        alert("Create another category of the same type first.");
        return;
      }
      if (
        !confirm(
          `Transactions using this category will move to ${categories.find((c) => c.id === replacement)?.name}. Continue?`,
        )
      )
        return;
    } else if (!confirm("Delete this category?")) return;
    try {
      await deleteCategory(item.id, replacement);
    } catch (err) {
      alert(err.message);
    }
  };
  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Categories</h2>
          <p className="mt-1 text-sm text-secondary">
            Organize your income and spending.
          </p>
        </div>
        <Button onClick={() => begin()}>
          <Plus size={17} /> Add category
        </Button>
      </div>
      {["income", "expense"].map((type) => (
        <Card key={type}>
          <h3 className="mb-4 font-semibold capitalize">{type} categories</h3>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {categories
              .filter((c) => c.type === type)
              .map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-border px-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                      style={{
                        background: `${c.color || "#78836A"}18`,
                        color: c.color || "#78836A",
                      }}
                    >
                      <CategoryIcon name={c.icon} size={19} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-muted">
                        {
                          transactions.filter((t) => t.categoryId === c.id)
                            .length
                        }{" "}
                        transactions
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    <button
                      className="p-2 text-secondary"
                      onClick={() => begin(c)}
                      aria-label="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="p-2 text-secondary hover:text-expense"
                      onClick={() => remove(c)}
                      aria-label="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      ))}
      <Modal
        open={open}
        title={editing ? "Edit category" : "New category"}
        onClose={() => setOpen(false)}
      >
        <form className="space-y-4" onSubmit={submit}>
          <Field label="Name">
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Type">
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </Select>
          </Field>
          <Field label="Color">
            <Input
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
          </Field>
          <Field label="Choose an icon">
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="mb-3 flex items-center gap-3 rounded-lg bg-accent-light/60 px-3 py-2.5">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg"
                  style={{ background: `${form.color}22`, color: form.color }}
                >
                  <CategoryIcon name={form.icon} size={21} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-secondary">Selected icon</p>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {categoryIconOptions.find(
                      ([key]) => key === form.icon,
                    )?.[1] || "Other"}
                  </p>
                </div>
              </div>
              <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {categoryIconOptions.map(([icon, label]) => (
                  <button
                    key={icon}
                    type="button"
                    title={label}
                    aria-pressed={form.icon === icon}
                    onClick={() => setForm({ ...form, icon })}
                    className={`flex min-h-[66px] flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2 text-center transition ${form.icon === icon ? "border-accent bg-accent-light text-accent" : "border-border bg-surface text-secondary hover:border-border-hover hover:bg-surface-hover"}`}
                  >
                    <CategoryIcon name={icon} size={19} />
                    <span className="line-clamp-1 text-[11px] font-medium">
                      {label}
                    </span>
                    {form.icon === icon && (
                      <span className="text-[10px] font-semibold">
                        Selected
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted">
                Choose an icon that best represents this category.
              </p>
            </div>
          </Field>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save category</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
