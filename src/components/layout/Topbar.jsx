import { useLocation } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { Sun, Moon, Monitor } from "lucide-react";

const titles = {
  dashboard: "Overview",
  transactions: "Transactions",
  analytics: "Analytics",
  categories: "Categories",
  budget: "Budget",
  settings: "Settings",
};

export default function Topbar() {
  const location = useLocation();
  const { settings, saveSettings } = useApp();
  const prefs = settings.find((x) => x.id === "preferences") || {
    theme: "system",
  };
  const title = location.pathname.split("/")[1] || "dashboard";
  const cycleTheme = () => {
    const next =
      prefs.theme === "light"
        ? "dark"
        : prefs.theme === "dark"
          ? "system"
          : "light";
    saveSettings({ ...prefs, theme: next });
  };
  const Icon =
    prefs.theme === "light" ? Sun : prefs.theme === "dark" ? Moon : Monitor;
  return (
    <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur-sm lg:px-8">
      <div>
        <div className="mb-0.5 flex items-center gap-2">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            className="h-5 w-5 lg:hidden"
          />
          <p className="text-xs font-semibold tracking-[.12em] text-muted">
            BALANCEKU
          </p>
          <span className="text-xs text-muted">/ PERSONAL FINANCE</span>
        </div>
        <h1 className="text-sm font-semibold">
          {titles[title] || "BalanceKu"}
        </h1>
      </div>
      <button
        onClick={cycleTheme}
        className="rounded-lg border border-border bg-surface p-2 text-secondary hover:text-foreground"
        title={`Theme: ${prefs.theme}`}
      >
        <Icon size={17} />
      </button>
    </header>
  );
}
