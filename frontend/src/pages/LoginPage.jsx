import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import AuthPanel from "../components/AuthPanel.jsx";
import ServerNotice from "../components/ServerNotice.jsx";
import { useAuthStore } from "../store/useAuthStore.js";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const login = useAuthStore((s) => s.login);
  const isLoggingIn = useAuthStore((s) => s.isLoggingIn);

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    login(form);
  };

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-base-content/70">Log in to pick up your conversations.</p>

          <ServerNotice />

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium">
                Email
              </label>
              <div className="input input-bordered flex items-center gap-2">
                <Mail className="size-4 opacity-60" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  className="grow"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={update("email")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium">
                Password
              </label>
              <div className="input input-bordered flex items-center gap-2">
                <Lock className="size-4 opacity-60" aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="grow"
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={update("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="opacity-60 hover:opacity-100"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={isLoggingIn}>
              {isLoggingIn ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Logging in
                </>
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-base-content/70">
            New to Pulse?{" "}
            <Link to="/signup" className="link link-primary font-medium">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <AuthPanel title="Say it as it happens.">
        Messages land the moment they’re sent, and you can see who’s around.
      </AuthPanel>
    </div>
  );
}
