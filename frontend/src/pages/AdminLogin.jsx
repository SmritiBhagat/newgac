import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Scale, ArrowRight } from "lucide-react";
import { api, formatApiErrorDetail } from "../lib/api";
import { useLang } from "../lib/i18n";

export default function AdminLogin() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/login", { email, password });
      navigate("/admin/dashboard");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || t.admin.loginError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background">
      <div className="hidden lg:block relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1704655295066-681e61ecca6b" alt="office"
          className="w-full h-full object-cover img-editorial" />
        <div className="absolute inset-0 bg-primary/70" />
        <div className="absolute bottom-0 inset-x-0 p-12">
          <p className="font-serif text-primary-foreground text-4xl leading-none">{t.brandFull}</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8 lg:p-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="w-full max-w-md">
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5 mb-12">
            <Scale className="w-5 h-5 text-gold" strokeWidth={1.5} />
            <span className="font-serif text-2xl">{t.brand}</span>
          </button>
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{t.admin.login}</p>
          <h1 className="font-serif font-light text-5xl leading-none mb-10">{t.admin.dashboard}</h1>

          <form data-testid="login-form" onSubmit={submit} className="space-y-8">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.admin.email}</label>
              <input data-testid="login-email" type="email" className="editorial-input" value={email}
                onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.admin.password}</label>
              <input data-testid="login-password" type="password" className="editorial-input" value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            {error && <p data-testid="login-error" className="text-sm text-destructive">{error}</p>}
            <button data-testid="login-submit" type="submit" disabled={loading}
              className="group w-full inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground py-4 text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-black transition-colors duration-500 disabled:opacity-60">
              {loading ? t.admin.signingin : t.admin.signin}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
