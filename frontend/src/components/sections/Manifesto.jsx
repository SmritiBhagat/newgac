import React from "react";
import { motion } from "framer-motion";
import { useLang } from "../../lib/i18n";

export const Manifesto = () => {
  const { t } = useLang();
  return (
    <section id="firm" data-testid="firm-section" className="relative py-28 md:py-40 bg-muted overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.08] mix-blend-multiply pointer-events-none bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524207874394-5ec7c8c8e1a6')" }}
      />
      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.25em] text-gold">{t.manifesto.label}</p>
          </div>
          <div className="md:col-span-7 md:col-start-5">
            <h2 className="font-serif font-light text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
              {t.manifesto.title}
            </h2>
          </div>
        </div>

        <div className="space-y-px bg-border border border-border">
          {t.manifesto.chapters.map((c, i) => (
            <motion.div
              key={i}
              data-testid={`manifesto-${i}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="bg-muted grid grid-cols-1 md:grid-cols-12 gap-6 py-12 md:py-16 px-6 md:px-10"
            >
              <div className="md:col-span-3">
                <span className="font-serif text-7xl md:text-8xl lg:text-9xl leading-none text-foreground/15">{c.n}</span>
              </div>
              <div className="md:col-span-4">
                <h3 className="font-serif text-3xl md:text-4xl leading-none">{c.t}</h3>
              </div>
              <div className="md:col-span-4 md:col-start-9">
                <p className="text-base md:text-lg text-foreground/70 leading-relaxed">{c.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
