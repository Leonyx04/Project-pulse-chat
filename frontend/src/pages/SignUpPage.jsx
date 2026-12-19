import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import AuthPanel from "../components/AuthPanel.jsx";
import ServerNotice from "../components/ServerNotice.jsx";
import { useAuthStore } from "../store/useAuthStore.js";

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const signup = useAuthStore((s) => s.signup);
  const isSigningUp = useAuthStore((s) => s.isSigningUp);

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return toast.error("Enter your name");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    signup({ ...form, fullName: form.fullName.trim() });
  };

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-base-content/70">It takes a minute, then you can start talking.</p>

          <ServerNotice />

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <div>
              <label htmlFor="fullName" className="mb-1 block text-sm font-medium">
                Full name
              </label>
              <div className="input input-bordered flex items-center gap-2">
                <User className="size-4 opacity-60" aria-hidden="true" />
                <input
                  id="fullName"
                  type="text"
                  className="grow"
                  placeholder="Ada Lovelace"
                  autoComplete="name"
                  maxLength={60}
                  value={form.fullName}
                  onChange={update("fullName")}
                />
              </div>
            </div>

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
                  autoComplete="new-password"
                  aria-describedby="password-hint"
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
              <p id="password-hint" className="mt-1 text-xs text-base-content/60">
                Use at least 6 characters.
              </p>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={isSigningUp}>
              {isSigningUp ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Creating account
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-base-content/70">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary font-medium">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <AuthPanel title="Your people, one tap away.">
        Share messages and photos, and see right away who’s online.
      </AuthPanel>
    </div>
  );
}
