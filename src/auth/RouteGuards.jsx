import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function RequireAuth({ children }) {
  const { user, loading, configured } = useAuth();
  const location = useLocation();
  if (!configured) return <SetupRequired />;
  if (loading) return <AuthLoading />;
  return user ? (
    children
  ) : (
    <Navigate to="/login" replace state={{ from: location.pathname }} />
  );
}
export function GuestOnly({ children }) {
  const { user, loading, configured } = useAuth();
  if (!configured) return <SetupRequired />;
  if (loading) return <AuthLoading />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}
function AuthLoading() {
  return (
    <div className="grid min-h-screen place-items-center bg-background text-sm text-secondary">
      Preparing your BalanceKu account…
    </div>
  );
}
function SetupRequired() {
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6">
      <div className="max-w-lg rounded-2xl border border-border bg-surface p-7">
        <img src="/balanceku-logo.svg" className="mb-6 w-44" />
        <h1 className="text-xl font-semibold">Connect your Supabase project</h1>
        <p className="mt-2 text-sm leading-6 text-secondary">
          Add <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to your{" "}
          <code>.env.local</code> file, then restart Vite.
        </p>
      </div>
    </div>
  );
}
