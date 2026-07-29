import React from "react";
import { motion } from "framer-motion";
import { useLang } from "../../lib/i18n";

export const Stats = () => {
  const { t } = useLang();
  return (
    <section data-testid="stats-section" className="bg-primary text-primary-foreground py-24 md:py-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 grid grid-cols-2 lg:grid-cols-4 gap-y-14 gap-x-8">
        {t.stats.items.map((s, i) => (
          <motion.div
            key={i}
            data-testid={`stat-${i}`}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
            className="border-s border-primary-foreground/15 ps-6"
          >
            <div className="font-serif font-light text-6xl md:text-7xl lg:text-8xl leading-none text-gold">{s.v}</div>
            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-primary-foreground/60">{s.l}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export const Testimonials = () => {
  const { t } = useLang();
  return (
    <section data-testid="testimonials-section" className="py-28 md:py-40 bg-background">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.25em] text-gold">{t.testimonials.label}</p>
          </div>
          <div className="md:col-span-7 md:col-start-5">
            <h2 className="font-serif font-light text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
              {t.testimonials.title}
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-s border-border">
          {t.testimonials.items.map((item, i) => (
            <motion.figure
              key={i}
              data-testid={`testimonial-${i}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
              className="border-b border-e border-border p-8 lg:p-10 flex flex-col justify-between min-h-[320px]"
            >
              <span className="font-serif text-6xl text-gold leading-none">“</span>
              <blockquote className="font-serif text-xl md:text-2xl leading-snug mt-4 flex-1">{item.q}</blockquote>
              <figcaption className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-8">— {item.a}</figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
};
