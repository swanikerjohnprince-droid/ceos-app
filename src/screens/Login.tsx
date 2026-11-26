import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ChartPieSlice,
  Eye,
  EyeSlash,
  ShieldCheck,
  ArrowLeft,
} from "@phosphor-icons/react";
import { useSession, prototypeAccounts } from "../state/SessionContext";

function BrandLockup() {
  return (
    <div className="auth-lockup">
      <span className="brand-mark" aria-hidden="true">
        <ChartPieSlice size={17} weight="fill" color="#ffffff" />
      </span>
      <div>
        <div className="brand-name">The CEO&apos;s App</div>
        <div className="brand-sub">Meridian Media Group</div>
      </div>
    </div>
  );
}

export function Login() {
  const { signIn, requestMfa } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [workspace, setWorkspace] = useState("Meridian Media Group");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* Where the user was heading before the app sent them here. It is carried
     through the sign in step to the verification screen. */
  const from = (location.state as { from?: string } | null)?.from;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const result = signIn(email, password);
    if (!result.ok) {
      setError(result.error ?? "We could not sign you in.");
      return;
    }
    requestMfa(email);
    navigate("/mfa", { state: { from } });
  };

  const fillDemoAccount = (address: string) => {
    setEmail(address);
    setPassword("meridian2026");
    setError(null);
  };

  return (
    <div className="auth">
      <main className="auth-main">
        <BrandLockup />
        <h1>Sign in to your workspace</h1>
        <p
          className="body-sm"
          style={{
            color: "rgba(255,255,255,0.62)",
            marginTop: "var(--space-100)",
            marginBottom: "var(--space-300)",
          }}
        >
          Workforce intelligence for Meridian Media Group.
        </p>

        <form onSubmit={onSubmit} noValidate>
          <div className="stack stack-200">
            <div className="field">
              <label className="field-label" htmlFor="workspace">
                Workspace
              </label>
              <select
                id="workspace"
                className="input select"
                value={workspace}
                onChange={(event) => setWorkspace(event.target.value)}
              >
                <option>Meridian Media Group</option>
                <option>Kakum Trading Company</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="email">
                Work email
              </label>
              <input
                id="email"
                className="input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@meridianmedia.gh"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={error ? "true" : undefined}
                aria-describedby={error ? "login-error" : undefined}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              <div className="input-wrap">
                <input
                  id="password"
                  className="input"
                  type={reveal ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={error ? "true" : undefined}
                  aria-describedby={error ? "login-error" : undefined}
                />
                <button
                  type="button"
                  className="input-affix"
                  onClick={() => setReveal((value) => !value)}
                  aria-label={reveal ? "Hide password" : "Show password"}
                >
                  {reveal ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error ? (
              <p className="field-error" id="login-error" role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn btn-primary btn-block">
              Sign in
            </button>

            <button
              type="button"
              className="auth-link"
              onClick={() => navigate("/forgot-password")}
            >
              Forgot your password?
            </button>
          </div>
        </form>

        <div className="auth-note">
          <strong style={{ color: "rgba(255,255,255,0.9)" }}>
            Prototype accounts
          </strong>
          <div className="stack stack-75" style={{ marginTop: "var(--space-75)" }}>
            {prototypeAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemoAccount(account.email)}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  textAlign: "left",
                  color: "rgba(255,255,255,0.78)",
                  cursor: "pointer",
                  fontSize: "var(--text-xs)",
                  lineHeight: 1.5,
                }}
              >
                <span style={{ color: "#ffffff", fontWeight: 700 }}>
                  {account.name}
                </span>
                <span style={{ display: "block", opacity: 0.72 }}>
                  {account.hint}
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>
      <p className="auth-foot">Protected by Meridian identity services</p>
    </div>
  );
}

export function Mfa() {
  const { verifyMfa, mfaEmail, requestMfa } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  /* The page the user was trying to reach before signing in. It arrives from
     the sign in screen, which carries it over from the route that sent them
     to the login screen in the first place. */
  const from = (location.state as { from?: string } | null)?.from;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = verifyMfa(code);
    if (!result.ok) {
      setError(result.error ?? "We could not verify that code.");
      return;
    }
    /* Only a path inside the app is a valid destination, so a tampered state
       value cannot send the user off site. */
    const destination = from && from.startsWith("/") && !from.startsWith("//")
      ? from
      : "/";
    navigate(destination, { replace: true });
  };

  return (
    <div className="auth">
      <main className="auth-main">
        <BrandLockup />
        <h1>Two factor verification</h1>
        <p
          className="body-sm"
          style={{
            color: "rgba(255,255,255,0.62)",
            marginTop: "var(--space-100)",
            marginBottom: "var(--space-200)",
          }}
        >
          Enter the six digit code from your authenticator app
          {mfaEmail ? ` for ${mfaEmail}` : ""}.
        </p>

        <form onSubmit={onSubmit}>
          <div className="field">
            <label className="field-label" htmlFor="code">
              Verification code
            </label>
            <input
              id="code"
              className="input"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              aria-invalid={error ? "true" : undefined}
            />
            {error ? (
              <p className="field-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            style={{ marginTop: "var(--space-200)" }}
          >
            <ShieldCheck size={18} aria-hidden="true" />
            Verify and continue
          </button>
        </form>

        <div
          className="row-between"
          style={{ marginTop: "var(--space-200)" }}
        >
          <button
            type="button"
            className="auth-link"
            onClick={() => navigate("/login")}
          >
            <ArrowLeft size={14} style={{ verticalAlign: "-2px" }} /> Back to sign in
          </button>
          <button
            type="button"
            className="auth-link"
            onClick={() => {
              if (mfaEmail) requestMfa(mfaEmail);
              setSent(true);
              setError(null);
            }}
          >
            {sent ? "Code resent" : "Resend code"}
          </button>
        </div>

        <div className="auth-note">
          For this prototype any six digits are accepted. In production the code
          is verified against the identity service before the session starts.
        </div>
      </main>
      <p className="auth-foot">Protected by Meridian identity services</p>
    </div>
  );
}

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="auth">
      <main className="auth-main">
        <BrandLockup />
        <h1>Reset your password</h1>
        <p
          className="body-sm"
          style={{
            color: "rgba(255,255,255,0.62)",
            marginTop: "var(--space-100)",
            marginBottom: "var(--space-300)",
          }}
        >
          Enter the work email on your account. We will send a reset link that
          expires in thirty minutes.
        </p>

        {sent ? (
          <div className="stack stack-200">
            <div className="notice" style={{ background: "rgba(57,134,255,0.16)", color: "#dbe8ff" }}>
              <ShieldCheck size={18} aria-hidden="true" />
              If an account exists for {email}, a reset link is on its way.
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => navigate("/login")}
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <div className="field">
              <label className="field-label" htmlFor="reset-email">
                Work email
              </label>
              <input
                id="reset-email"
                className="input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@meridianmedia.gh"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-block"
              style={{ marginTop: "var(--space-200)" }}
            >
              Send reset link
            </button>
            <button
              type="button"
              className="auth-link"
              onClick={() => navigate("/login")}
            >
              <ArrowLeft size={14} style={{ verticalAlign: "-2px" }} /> Back to sign in
            </button>
          </form>
        )}
      </main>
      <p className="auth-foot">Protected by Meridian identity services</p>
    </div>
  );
}
