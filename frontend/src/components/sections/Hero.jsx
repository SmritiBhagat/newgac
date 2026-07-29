import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { useLang } from "../../lib/i18n";

const EASE = [0.16, 1, 0.3, 1];

const MaskLine = ({ children, delay }) => (
  <span className="hero-mask-line">
    <motion.span
      className="block"
      initial={{ y: "110%" }}
      animate={{ y: "0%" }}
      transition={{ duration: 1.3, ease: EASE, delay }}
    >
      {children}
    </motion.span>
  </span>
);

export const Hero = ({ onBook, onExplore }) => {
  const { t, isRTL } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section id="hero" ref={ref} data-testid="hero-section" className="relative min-h-[100svh] overflow-hidden bg-background">
      <motion.div style={{ y, scale }} className="absolute inset-0 z-0">
        <img
          src="https://images.pexels.com/photos/18889488/pexels-photo-18889488.jpeg"
          alt="Museum of the Future, Dubai"
          className="w-full h-full object-cover img-editorial"
        />
        <div className="absolute inset-0 bg-background/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </motion.div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10 min-h-[100svh] flex flex-col justify-end pb-20 pt-32">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-xs uppercase tracking-[0.3em] text-foreground/70 mb-8"
        >
          {t.hero.kicker}
        </motion.p>

        <h1 className="font-serif font-light text-foreground text-6xl md:text-8xl lg:text-[8.5vw] leading-[0.82] tracking-tighter max-w-[15ch]">
          <MaskLine delay={0.5}>{t.hero.line1}</MaskLine>
          <MaskLine delay={0.62}><span className="italic text-gold">{t.hero.line2}</span></MaskLine>
          <MaskLine delay={0.74}>{t.hero.line3}</MaskLine>
          <MaskLine delay={0.86}>{t.hero.line4}</MaskLine>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1.1 }}
          className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
        >
          <p className="text-lg md:text-xl text-foreground/75 max-w-xl leading-relaxed">{t.hero.sub}</p>
          <div className="flex flex-wrap gap-4">
            <button
              data-testid="hero-book-btn"
              onClick={onBook}
              className="group inline-flex items-center gap-3 bg-primary text-primary-foreground px-8 py-4 text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-black transition-colors duration-500"
            >
              {t.hero.cta}
              <Arrow className="w-4 h-4 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-300" />
            </button>
            <button
              data-testid="hero-explore-btn"
              onClick={onExplore}
              className="inline-flex items-center gap-3 border border-foreground/30 px-8 py-4 text-xs uppercase tracking-[0.2em] hover:border-foreground transition-colors duration-300"
            >
              {t.hero.cta2}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
