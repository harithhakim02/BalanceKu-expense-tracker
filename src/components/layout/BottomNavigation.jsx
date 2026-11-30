import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Tags,
  Wallet,
  Settings,
} from "lucide-react";

// Keep every main application page reachable on small screens.
const items = [
  ["/dashboard", "Home", LayoutDashboard],
  ["/transactions", "History", ArrowLeftRight],
  ["/analytics", "Analytics", ChartNoAxesCombined],
  ["/categories", "Categories", Tags],
  ["/budget", "Budget", Wallet],
  ["/settings", "Settings", Settings],
];

export default function BottomNavigation() {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-1 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex w-full min-w-0 max-w-xl items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              `flex min-w-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-md px-1 py-1.5 text-center text-[9px] leading-tight transition-colors sm:min-w-[60px] sm:text-[10px] ${
                isActive
                  ? "font-semibold text-accent"
                  : "text-muted hover:text-foreground"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.25 : 1.8}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
