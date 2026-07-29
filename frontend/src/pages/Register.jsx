import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Cpu } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    const r = await register(email, password, name);
    setLoading(false);
    if (r.ok) nav("/dashboard");
    else setError(r.error);
  };

  return (
    <div className="min-h-screen bg-ink text-white flex items-center justify-center px-6 relative">
      <div className="absolute inset-0 grid-lines opacity-40 pointer-events-none" />
      <div className="relative w-full max-w-sm border border-border bg-surface p-8 rounded-sm">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 bg-brand text-black flex items-center justify-center rounded-sm">
            <Cpu size={18} strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display font-black tracking-tight">ASSET/OPS</div>
            <div className="font-mono text-[10px] text-zinc-500">NEW ACCOUNT</div>
          </div>
        </div>

        <h1 className="font-display font-black text-2xl mb-6">Create account</h1>

        <form onSubmit={submit} className="space-y-4" data-testid="register-form">
          <div>
            <label className="block font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">Name</label>
            <input
              data-testid="register-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:border-brand outline-none rounded-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">Email</label>
            <input
              data-testid="register-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:border-brand outline-none rounded-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">Password (min 6)</label>
            <input
              data-testid="register-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:border-brand outline-none rounded-sm"
            />
          </div>
          {error && (
            <div data-testid="register-error" className="border border-red-500/40 bg-red-500/5 text-red-400 text-xs px-3 py-2 rounded-sm">
              {error}
            </div>
          )}
          <button
            data-testid="register-submit"
            type="submit"
            disabled={loading}
            className="w-full bg-brand hover:bg-brand-hover text-black font-mono uppercase tracking-wider text-sm py-3 rounded-sm transition-colors duration-150 disabled:opacity-60"
          >
            {loading ? "Creating…" : "Create account →"}
          </button>
        </form>

        <div className="mt-6 text-xs text-zinc-500">
          Have an account?{" "}
          <Link data-testid="link-login" to="/login" className="text-brand hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
