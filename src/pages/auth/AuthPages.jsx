import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from "lucide-react";
import { supabase } from "../../lib/supabase";

function AuthShell({ mode, title, description, children, footer }) {
  return (
    <main className="auth-page">
      <div className="auth-wrap">
        <Link to="/login" className="auth-brand" aria-label="BalanceKu home">
          <img src="/balanceku-logo.svg" alt="BalanceKu" />
        </Link>
        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-heading">
            <span className="auth-kicker">
              {mode === "login" ? "WELCOME BACK" : "GET STARTED"}
            </span>
            <h1 id="auth-title">{title}</h1>
            <p>{description}</p>
          </div>
          {children}
          <div className="auth-footer">{footer}</div>
        </section>
        <p className="auth-note">
          Your money, in balance.{" "}
          <span>© {new Date().getFullYear()} BalanceKu</span>
        </p>
      </div>
    </main>
  );
}

function AuthInput({ label, ...props }) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}

function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  autoComplete = "current-password",
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="auth-field">
      <span>{label}</span>
      <span className="auth-password-wrap">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
          minLength={8}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}

function AuthError({ children }) {
  return children ? (
    <p role="alert" className="auth-error">
      {children}
    </p>
  ) : null;
}

function AuthSubmit({ busy, children }) {
  return (
    <button disabled={busy} className="auth-submit">
      {busy ? "Please wait…" : children}
      <ArrowRight size={17} />
    </button>
  );
}

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      mode="login"
      title="Sign in"
      description="Welcome back. Enter your details to continue."
      footer={
        <>
          Don’t have an account? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form onSubmit={submit} className="auth-form">
        <AuthError>{error}</AuthError>
        <AuthInput
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <PasswordInput
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />
        <AuthSubmit busy={busy}>Sign in</AuthSubmit>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (authError) throw authError;
      if (data.session) {
        window.location.assign("/dashboard");
        return;
      }
      setSuccess(true);
    } catch (err) {
      setError(
        err.message || "Unable to create your account. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      mode="register"
      title="Create your account"
      description="Set up your account to keep your finances in one place."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      {success ? (
        <div className="auth-success">
          <CheckCircle2 size={22} />
          <div>
            <h2>Check your email</h2>
            <p>
              We sent a confirmation link to <strong>{email}</strong>. Confirm
              your email, then sign in to BalanceKu.
            </p>
          </div>
          <Link to="/login">
            Return to sign in <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="auth-form auth-form-register">
          <AuthError>{error}</AuthError>
          <AuthInput
            label="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            autoComplete="name"
            required
          />
          <AuthInput
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <PasswordInput
            label="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter your password"
            autoComplete="new-password"
          />
          <AuthSubmit busy={busy}>Create account</AuthSubmit>
          <p className="auth-privacy">
            Your account and finance records are stored securely with Supabase.
          </p>
        </form>
      )}
    </AuthShell>
  );
}
