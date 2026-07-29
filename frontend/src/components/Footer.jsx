import React from "react";
import { Scale } from "lucide-react";
import { useLang } from "../lib/i18n";

export const Footer = () => {
  const { t } = useLang();
  return (
    <footer data-testid="footer" className="bg-primary text-primary-foreground">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 mb-6">
            <Scale className="w-6 h-6 text-gold" strokeWidth={1.5} />
            <span className="font-serif text-3xl">{t.brand}</span>
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-primary-foreground/60">{t.footer.tag}</p>
          <p className="mt-6 font-serif text-3xl md:text-4xl leading-none max-w-md">{t.brandFull}</p>
        </div>

        <div className="md:col-span-3 md:col-start-7">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-5">{t.footer.offices}</p>
          <p className="text-primary-foreground/80 mb-2">{t.footer.dubai}</p>
          <p className="text-primary-foreground/80">{t.footer.abudhabi}</p>
          <p className="text-xs uppercase tracking-[0.25em] text-gold mt-8 mb-5">{t.footer.contact}</p>
          <p className="text-primary-foreground/80">+971 4 000 0000</p>
          <p className="text-primary-foreground/80">counsel@albayanlegal.ae</p>
        </div>

        <div className="md:col-span-2">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-5">{t.footer.nav}</p>
          {[
            { id: "practice", l: t.nav.practice },
            { id: "firm", l: t.nav.firm },
            { id: "team", l: t.nav.team },
            { id: "contact", l: t.nav.contact },
          ].map((x) => (
            <button key={x.id} onClick={() => document.getElementById(x.id)?.scrollIntoView({ behavior: "smooth" })}
              className="block text-start text-primary-foreground/80 hover:text-gold transition-colors duration-300 mb-2">
              {x.l}
            </button>
          ))}
          <a href="/admin/login" data-testid="footer-admin-link"
            className="block text-start text-primary-foreground/40 hover:text-gold transition-colors duration-300 mt-4 text-sm">
            {t.nav.admin}
          </a>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-primary-foreground/50">
          <span>© {new Date().getFullYear()} {t.brandFull}.</span>
          <span>{t.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
};
