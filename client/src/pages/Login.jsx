import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from "../components/Icons";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const result = await login(form);

    setSubmitting(false);
    if (result.success) {
      navigate(redirectTo, { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <span className="inline-block w-fit rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        WELCOME BACK
      </span>
      <h1 className="mt-5 text-4xl text-asphalt dark:text-paper">Log in to CityFix</h1>
      <div className="route-line my-6 w-24" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="text-xs font-semibold uppercase tracking-signage text-concrete">
            Email
          </label>
          <div className="mt-1.5 flex items-center gap-2 rounded-md border border-concrete/35 bg-card px-3 dark:bg-surface">
            <MailIcon className="h-4 w-4 text-concrete" />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className="w-full bg-transparent py-2.5 text-sm text-asphalt outline-none dark:text-paper"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="text-xs font-semibold uppercase tracking-signage text-concrete">
            Password
          </label>
          <div className="mt-1.5 flex items-center gap-2 rounded-md border border-concrete/35 bg-card px-3 dark:bg-surface">
            <LockIcon className="h-4 w-4 text-concrete" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              className="w-full bg-transparent py-2.5 text-sm text-asphalt outline-none dark:text-paper"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-concrete hover:text-amber"
            >
              {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-amber px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt transition-opacity disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-asphalt/70 dark:text-paper/70">
        New to CityFix?{" "}
        <Link to="/register" className="font-semibold text-amber hover:underline">
          Create an account
        </Link>
      </p>
    </section>
  );
}
