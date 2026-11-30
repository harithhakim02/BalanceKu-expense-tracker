import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const styles =
    variant === "primary"
      ? "bg-accent text-white hover:bg-accent-hover border border-transparent"
      : variant === "danger"
        ? "bg-expense-light text-expense border border-transparent hover:opacity-80"
        : "bg-surface text-foreground border border-border hover:bg-surface-hover";
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-button px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
export function Card({ children, className = "" }) {
  return (
    <section
      className={`rounded-card border border-border bg-surface p-5 ${className}`}
    >
      {children}
    </section>
  );
}
export function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}
export function Input(props) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-accent ${props.className || ""}`}
    />
  );
}
export function Select(props) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent ${props.className || ""}`}
    />
  );
}
export function Modal({ open, title, onClose, children, wide = false }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0)
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`modal-panel ${wide ? "modal-panel-wide" : ""}`}
      >
        <header className="modal-header">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-secondary">BalanceKu</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-secondary transition hover:border-border-hover hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </header>
        <div className="modal-content">{children}</div>
      </section>
    </div>,
    document.body,
  );
}
export function EmptyState({
  title = "Nothing here yet",
  text = "Your records will appear here when you add them.",
}) {
  return (
    <div className="rounded-card border border-dashed border-border px-5 py-12 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-secondary">{text}</p>
    </div>
  );
}
