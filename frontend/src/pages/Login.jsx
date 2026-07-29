import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Cpu } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    const r = await login(email, password);
    setLoading(false);
    if (r.ok) nav("/dashboard");
    else setError(r.error);
  };

  return (
    <div className="min-h-screen bg-ink text-white flex">
      {/* Left panel: form */}
      <div className="flex-1 flex flex-col items-start justify-center px-6 md:px-16 lg:px-24 relative">
        <div className="absolute inset-0 grid-lines opacity-40 pointer-events-none" />
        <div className="relative w-full max-w-sm">
          <div className="flex items-center gap-2 mb-10">
            <div className="w-9 h-9 bg-brand text-black flex items-center justify-center rounded-sm">
              <Cpu size={18} strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-black tracking-tight">ASSET/OPS</div>
              <div className="font-mono text-[10px] text-zinc-500">IT INVENTORY · SIGN IN</div>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black leading-[0.95] mb-3">
            Track every<br/>
            <span className="text-brand">endpoint.</span>
          </h1>
          <p className="text-sm text-zinc-400 mb-10 max-w-xs">
            Login to manage laptops, monitors and every device shipped to your team.
          </p>

          <form onSubmit={submit} className="space-y-4" data-testid="login-form">
            <div>
              <label className="block font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">Email</label>
              <input
                data-testid="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:border-brand outline-none rounded-sm"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">Password</label>
              <input
                data-testid="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:border-brand outline-none rounded-sm"
                placeholder="••••••••"
              />
            </div>
            {error && (
              <div data-testid="login-error" className="border border-red-500/40 bg-red-500/5 text-red-400 text-xs px-3 py-2 rounded-sm">
                {error}
              </div>
            )}
            <button
              data-testid="login-submit"
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-hover text-black font-mono uppercase tracking-wider text-sm py-3 rounded-sm transition-colors duration-150 disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in →"}
            </button>
          </form>

          <div className="mt-8 text-xs text-zinc-500">
            No account?{" "}
            <Link data-testid="link-register" to="/register" className="text-brand hover:underline">Create one</Link>
          </div>
        </div>
      </div>

      {/* Right panel: image */}
      <div className="hidden lg:block flex-1 relative border-l border-border">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-transparent to-ink/60" />
        <div className="absolute bottom-10 left-10 right-10 space-y-3">
          <div className="font-mono text-[10px] text-brand tracking-widest">// SYSTEM ONLINE</div>
          <div className="font-display font-black text-3xl tracking-tight max-w-md">
            One source of truth for every device.
          </div>
          <div className="font-mono text-xs text-zinc-500">$ ./assets --list --status=assigned</div>
        </div>
      </div>
    </div>
  );
}
