import { useEffect, useRef, useState } from "react";
import {
  Trash2,
  FileDown,
  CheckCircle2,
  AlertCircle,
  X,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Button, Card, Field, Input, Select, Modal } from "../components/ui";
import { useApp } from "../context/AppContext";

export default function Settings() {
  const { settings, saveSettings, transactions, categories, clearAllData } =
    useApp();
  const navigate = useNavigate();
  const prefs = settings.find((x) => x.id === "preferences") || {
    id: "preferences",
    name: "",
    currency: "IDR",
    dateFormat: "dd MMM yyyy",
    theme: "system",
  };
  const [form, setForm] = useState(prefs);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);
  const showNotice = (type, title, message) => {
    window.clearTimeout(noticeTimer.current);
    setNotice({ type, title, message });
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4200);
  };
  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);
  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await saveSettings(form);
      showNotice(
        "success",
        "Preferences saved",
        "Your settings have been updated successfully.",
      );
    } catch (error) {
      showNotice(
        "error",
        "Couldn't save preferences",
        error?.message || "Please try again in a moment.",
      );
    } finally {
      setSaving(false);
    }
  };
  const exportPDF = async () => {
    const { exportFinancialPDF } = await import("../utils/exportReports");
    exportFinancialPDF(transactions, categories, form.currency);
  };
  const exportCSV = async () => {
    const { exportTransactionsCSV } = await import("../utils/exportReports");
    exportTransactionsCSV(transactions, categories, form.currency);
  };
  const reset = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      await clearAllData();
      const defaults = {
        id: "preferences",
        name: "",
        currency: "IDR",
        dateFormat: "dd MMM yyyy",
        theme: "system",
      };
      await saveSettings(defaults);
      setForm(defaults);
      setResetOpen(false);
      showNotice(
        "success",
        "Data permanently deleted",
        "Your BalanceKu data has been cleared successfully.",
      );
    } catch (error) {
      showNotice(
        "error",
        "Couldn't delete data",
        error?.message || "Please try again in a moment.",
      );
    } finally {
      setResetting(false);
    }
  };
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert(error.message);
      return;
    }
    navigate("/login", { replace: true });
  };
  return (
    <div className="page-enter space-y-5">
      <div>
        <h2 className="text-2xl font-semibold">Settings</h2>
        <p className="mt-1 text-sm text-secondary">
          Manage your preferences and account data.
        </p>
      </div>
      <Card>
        <h3 className="mb-4 font-semibold">Personal preferences</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name">
            <Input
              value={form.name || ""}
              placeholder="Name (optional)"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Display currency">
            <Select
              value={form.currency || "IDR"}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            >
              {["IDR", "USD", "MYR", "SGD", "EUR", "GBP"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <small className="text-muted">
              Changing this converts displayed totals using the latest available
              exchange rate. Original transaction amounts stay unchanged.
            </small>
          </Field>
          <Field label="Theme">
            <Select
              value={form.theme || "system"}
              onChange={(e) => setForm({ ...form, theme: e.target.value })}
            >
              <option value="system">System default</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </Select>
          </Field>
          <Field label="Date format">
            <Select
              value={form.dateFormat || "dd MMM yyyy"}
              onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}
            >
              <option value="dd MMM yyyy">28 Nov 2026</option>
              <option value="MM/dd/yyyy">11/28/2026</option>
              <option value="yyyy-MM-dd">2026-11-28</option>
            </Select>
          </Field>
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </Card>
      <Card>
        <h3 className="font-semibold">Data management</h3>
        <p className="mt-1 text-sm text-secondary">
          Your records are securely stored in your Supabase account and sync
          when you sign in.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={exportCSV}>
            <FileDown size={16} /> Export transactions CSV
          </Button>
          <Button variant="secondary" onClick={exportPDF}>
            <FileDown size={16} /> Export PDF report
          </Button>
        </div>
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-sm font-medium text-expense">Danger zone</p>
          <p className="mt-1 text-xs text-secondary">
            Reset permanently removes your records from your BalanceKu account.
          </p>
          <Button
            variant="danger"
            className="mt-3"
            onClick={() => setResetOpen(true)}
          >
            <Trash2 size={16} /> Reset application data
          </Button>
        </div>
      </Card>
      <Card>
        <h3 className="font-semibold">Account</h3>
        <p className="mt-1 text-sm text-secondary">
          Sign out of your BalanceKu account on this device.
        </p>
        <Button variant="secondary" className="mt-4" onClick={signOut}>
          Sign out
        </Button>
      </Card>
      <Modal
        open={resetOpen}
        title="Permanently delete your data?"
        onClose={() => {
          if (!resetting) setResetOpen(false);
        }}
      >
        <div className="space-y-5">
          <div className="flex gap-3 rounded-xl border border-expense/25 bg-expense-light/50 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-expense/10 text-expense">
              <AlertTriangle size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                This action cannot be undone.
              </p>
              <p className="mt-1 text-sm leading-6 text-secondary">
                All data below will be permanently removed from your BalanceKu
                account:
              </p>
            </div>
          </div>
          <ul className="space-y-2 pl-1 text-sm text-secondary">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-expense" /> All
              income and expense transactions
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-expense" /> Custom
              categories and budgets
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-expense" />{" "}
              Preferences and display settings
            </li>
          </ul>
          <p className="text-xs leading-5 text-muted">
            This only clears your BalanceKu records. Your account login will
            remain active.
          </p>
          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              onClick={() => setResetOpen(false)}
              disabled={resetting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={reset} disabled={resetting}>
              <Trash2 size={16} />
              {resetting ? "Deleting…" : "Permanently delete data"}
            </Button>
          </div>
        </div>
      </Modal>
      {notice && (
        <div
          className={`settings-toast settings-toast-${notice.type}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          <span className="settings-toast-icon">
            {notice.type === "success" ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="settings-toast-title">{notice.title}</p>
            <p className="settings-toast-message">{notice.message}</p>
          </div>
          <button
            type="button"
            className="settings-toast-close"
            aria-label="Dismiss notification"
            onClick={() => {
              window.clearTimeout(noticeTimer.current);
              setNotice(null);
            }}
          >
            <X size={16} />
          </button>
          <span className="settings-toast-progress" />
        </div>
      )}
    </div>
  );
}
