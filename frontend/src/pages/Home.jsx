import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import Marquee from "react-fast-marquee";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Hero } from "../components/sections/Hero";
import { Practice } from "../components/sections/Practice";
import { Manifesto } from "../components/sections/Manifesto";
import { Team } from "../components/sections/Team";
import { Stats, Testimonials } from "../components/sections/Social";
import { BookingForm } from "../components/BookingForm";
import { useLang } from "../lib/i18n";

const EditorialMarquee = () => {
  const { t } = useLang();
  return (
    <div data-testid="marquee" className="bg-muted border-y border-border py-5">
      <Marquee speed={40} gradient={false} autoFill>
        <span className="font-serif text-xl md:text-2xl text-foreground/40 tracking-wide px-2">
          {t.marquee}
        </span>
      </Marquee>
    </div>
  );
};

export default function Home() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)) });
    let raf;
    const loop = (time) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);

  return (
    <div className="bg-background text-foreground min-h-screen">
      <Navbar />
      <main>
        <Hero onBook={() => scrollTo("contact")} onExplore={() => scrollTo("practice")} />
        <EditorialMarquee />
        <Practice />
        <Manifesto />
        <Stats />
        <Team />
        <Testimonials />
        <BookingForm />
      </main>
      <Footer />
    </div>
  );
}
