import React from "react";
import { motion } from "framer-motion";
import { useLang } from "../../lib/i18n";

const PORTRAITS = [
  "https://images.pexels.com/photos/38643224/pexels-photo-38643224.jpeg",
  "https://images.pexels.com/photos/36168070/pexels-photo-36168070.jpeg",
  "https://images.unsplash.com/photo-1704655295066-681e61ecca6b",
];

export const Team = () => {
  const { t } = useLang();
  return (
    <section id="team" data-testid="team-section" className="py-28 md:py-40 bg-background">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 md:mb-24">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-5">{t.team.label}</p>
            <h2 className="font-serif font-light text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-tight max-w-xl">
              {t.team.title}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {t.team.members.map((m, i) => (
            <motion.div
              key={i}
              data-testid={`team-${i}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
              className="group"
            >
              <div className="relative overflow-hidden aspect-[3/4] bg-muted">
                <img
                  src={PORTRAITS[i]}
                  alt={m.name}
                  className="w-full h-full object-cover img-editorial grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 border border-black/5" />
              </div>
              <div className="pt-6 border-t border-border mt-6">
                <h3 className="font-serif text-2xl md:text-3xl">{m.name}</h3>
                <p className="text-xs uppercase tracking-[0.2em] text-gold mt-2">{m.role}</p>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{m.bio}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
