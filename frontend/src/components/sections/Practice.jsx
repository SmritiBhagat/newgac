import React from "react";
import { motion } from "framer-motion";
import { Building2, Home, Users, Gavel, Plane, Landmark } from "lucide-react";
import { useLang, PRACTICE_KEYS } from "../../lib/i18n";

const ICONS = {
  corporate: Building2,
  real_estate: Home,
  family: Users,
  criminal: Gavel,
  immigration: Plane,
  arbitration: Landmark,
};

export const Practice = () => {
  const { t } = useLang();
  return (
    <section id="practice" data-testid="practice-section" className="py-28 md:py-40 bg-background">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16 md:mb-24">
          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.25em] text-gold">{t.practice.label}</p>
          </div>
          <div className="md:col-span-8 md:col-start-5">
            <h2 className="font-serif font-light text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
              {t.practice.title}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-s border-border">
          {PRACTICE_KEYS.map((key, i) => {
            const Icon = ICONS[key];
            const a = t.practice.areas[key];
            return (
              <motion.div
                key={key}
                data-testid={`practice-${key}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: (i % 3) * 0.08 }}
                className="group relative border-b border-e border-border p-8 lg:p-10 min-h-[280px] flex flex-col justify-between hover:bg-primary transition-colors duration-500"
              >
                <div className="flex items-start justify-between">
                  <Icon className="w-7 h-7 text-gold" strokeWidth={1.25} />
                  <span className="font-serif text-2xl text-border group-hover:text-primary-foreground/30 transition-colors duration-500">
                    0{i + 1}
                  </span>
                </div>
                <div>
                  <h3 className="font-serif text-2xl md:text-3xl mb-3 group-hover:text-primary-foreground transition-colors duration-500">
                    {a.t}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-primary-foreground/70 transition-colors duration-500">
                    {a.d}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
