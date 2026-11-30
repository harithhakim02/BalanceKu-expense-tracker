import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, FileQuestion } from "lucide-react";
export default function NotFound() {
  const navigate = useNavigate();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <section className="w-full max-w-lg text-center">
        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface">
          <FileQuestion size={30} strokeWidth={1.5} className="text-accent" />
        </div>
        <p className="mb-3 text-sm font-semibold tracking-[.25em] text-accent">
          ERROR 404
        </p>
        <h1 className="mb-4 text-5xl font-semibold tracking-tight sm:text-7xl">
          Page not found<span className="text-accent">.</span>
        </h1>
        <p className="mx-auto mb-9 max-w-sm text-sm leading-7 text-secondary">
          Sorry, the page you're looking for doesn't exist or may have been
          moved.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-hover"
          >
            Back to Dashboard <ArrowUpRight size={16} />
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-border bg-surface px-5 py-3 text-sm font-medium"
          >
            <ArrowLeft size={16} /> Go Back
          </button>
        </div>
        <div className="mt-16 border-t border-border pt-6">
          <span className="text-sm font-semibold tracking-[.18em]">
            BALANCEKU
          </span>
          <p className="mt-2 text-xs text-muted">Your money, in balance.</p>
        </div>
      </section>
    </main>
  );
}
