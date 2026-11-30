import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Tags,
  Wallet,
  Settings,
  CircleHelp,
  LogOut,
} from "lucide-react";

const links = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/transactions", "Transactions", ArrowLeftRight],
  ["/analytics", "Analytics", ChartNoAxesCombined],
  ["/categories", "Categories", Tags],
  ["/budget", "Budget", Wallet],
  ["/settings", "Settings", Settings],
];

export default function Sidebar() {
  const navigate = useNavigate();
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert(error.message);
      return;
    }
    navigate("/login", { replace: true });
  };
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-border bg-surface px-5 py-6 lg:flex">
      <NavLink
        to="/dashboard"
        aria-label="BalanceKu dashboard"
        className="mb-10 block"
      >
        <span className="brand-logo-wrap">
          <img
            src="/balanceku-logo.svg"
            alt="BalanceKu"
            className="brand-logo-light h-auto w-[174px]"
          />
          <img
            src="/balanceku-logo-dark.svg"
            alt=""
            aria-hidden="true"
            className="brand-logo-dark h-auto w-[174px]"
          />
        </span>
        <div className="mt-1 pl-1 text-[11px] tracking-wide text-secondary">
          Your money, in balance.
        </div>
      </NavLink>
      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-muted">
        Workspace
      </p>
      <nav className="space-y-1">
        {links.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? "bg-accent-light font-semibold text-accent" : "text-secondary hover:bg-surface-hover hover:text-foreground"}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-border pt-5">
        <button
          onClick={signOut}
          className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-secondary hover:bg-surface-hover hover:text-foreground"
        >
          <LogOut size={17} /> Sign out
        </button>
      </div>
    </aside>
  );
}
