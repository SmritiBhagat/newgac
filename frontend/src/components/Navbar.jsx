import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Scale } from "lucide-react";
import { useLang } from "../lib/i18n";

const scrollTo = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
};

export const Navbar = () => {
  const { t, lang, toggle } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { id: "practice", label: t.nav.practice },
    { id: "firm", label: t.nav.firm },
    { id: "team", label: t.nav.team },
    { id: "contact", label: t.nav.contact },
  ];

  const go = (id) => { setOpen(false); scrollTo(id); };

  return (
    <motion.header
      data-testid="navbar"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-500 ${
        scrolled ? "bg-background/85 backdrop-blur-xl border-b border-border" : "bg-transparent"
      }`}
    >
      <nav className="max-w-[1400px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <button data-testid="brand-logo" onClick={() => go("hero")} className="flex items-center gap-2.5 group">
          <Scale className="w-5 h-5 text-gold" strokeWidth={1.5} />
          <span className="font-serif text-2xl tracking-tight">{t.brand}</span>
        </button>

        <div className="hidden lg:flex items-center gap-10">
          {links.map((l) => (
            <button
              key={l.id}
              data-testid={`nav-${l.id}`}
              onClick={() => go(l.id)}
              className="text-xs uppercase tracking-[0.2em] text-foreground/70 hover:text-foreground transition-colors duration-300"
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button
            data-testid="lang-toggle"
            onClick={toggle}
            className="text-xs uppercase tracking-[0.2em] border border-border px-3 py-2 hover:border-foreground transition-colors duration-300"
          >
            {lang === "en" ? "العربية" : "EN"}
          </button>
          <button
            data-testid="nav-book-btn"
            onClick={() => go("contact")}
            className="hidden sm:inline-flex bg-primary text-primary-foreground text-xs uppercase tracking-[0.2em] px-6 py-3 hover:bg-gold hover:text-black transition-colors duration-500"
          >
            {t.nav.book}
          </button>
          <button data-testid="mobile-menu-btn" className="lg:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-background border-b border-border"
          >
            <div className="px-6 py-6 flex flex-col gap-5">
              {links.map((l) => (
                <button key={l.id} data-testid={`nav-mobile-${l.id}`} onClick={() => go(l.id)}
                  className="text-start text-lg font-serif">{l.label}</button>
              ))}
              <button data-testid="nav-mobile-book" onClick={() => go("contact")}
                className="bg-primary text-primary-foreground py-3 text-xs uppercase tracking-[0.2em]">{t.nav.book}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
