import React, { useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { CalendarIcon, Check } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { useLang, PRACTICE_KEYS } from "../lib/i18n";
import { api, formatApiErrorDetail } from "../lib/api";

const EASE = [0.16, 1, 0.3, 1];

const empty = { name: "", email: "", phone: "", practice_area: "", preferred_time: "", message: "" };

export const BookingForm = () => {
  const { t } = useLang();
  const [form, setForm] = useState(empty);
  const [date, setDate] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.practice_area || !form.message) {
      toast.error(t.booking.required);
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/consultations", {
        ...form,
        preferred_date: date ? format(date, "yyyy-MM-dd") : null,
      });
      setDone(true);
      setForm(empty);
      setDate(null);
      toast.success(t.booking.success);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || t.booking.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" data-testid="contact-section" className="relative py-28 md:py-40 bg-background overflow-hidden">
      <div
        className="absolute top-0 end-0 w-1/2 h-full opacity-[0.06] mix-blend-multiply bg-cover bg-center hidden lg:block pointer-events-none"
        style={{ backgroundImage: "url('https://images.pexels.com/photos/4709477/pexels-photo-4709477.jpeg')" }}
      />
      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-5">{t.booking.label}</p>
          <h2 className="font-serif font-light text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
            {t.booking.title}
          </h2>
          <p className="mt-6 text-base md:text-lg text-foreground/70 leading-relaxed max-w-md">{t.booking.sub}</p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {done ? (
            <motion.div
              data-testid="booking-success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-border p-12 flex flex-col items-start gap-6"
            >
              <div className="w-14 h-14 flex items-center justify-center bg-gold text-black rounded-none">
                <Check className="w-7 h-7" />
              </div>
              <p className="font-serif text-2xl md:text-3xl leading-snug">{t.booking.success}</p>
              <button
                data-testid="booking-again-btn"
                onClick={() => setDone(false)}
                className="text-xs uppercase tracking-[0.2em] border-b border-foreground pb-1 hover:text-gold hover:border-gold transition-colors duration-300"
              >
                {t.booking.submit}
              </button>
            </motion.div>
          ) : (
            <form data-testid="booking-form" onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
              <div className="md:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.name}</label>
                <input data-testid="booking-name" className="editorial-input" value={form.name}
                  onChange={(e) => set("name", e.target.value)} />
              </div>
              <div className="md:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.email}</label>
                <input data-testid="booking-email" type="email" className="editorial-input" value={form.email}
                  onChange={(e) => set("email", e.target.value)} />
              </div>
              <div className="md:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.phone}</label>
                <input data-testid="booking-phone" className="editorial-input" value={form.phone}
                  onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div className="md:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.area}</label>
                <Select value={form.practice_area} onValueChange={(v) => set("practice_area", v)}>
                  <SelectTrigger data-testid="booking-area" className="editorial-input h-auto [&>span]:text-lg">
                    <SelectValue placeholder={t.booking.selectArea} />
                  </SelectTrigger>
                  <SelectContent>
                    {PRACTICE_KEYS.map((k) => (
                      <SelectItem key={k} value={k} data-testid={`area-opt-${k}`}>{t.practice.areas[k].t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.date}</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button type="button" data-testid="booking-date"
                      className="editorial-input flex items-center justify-between text-start">
                      <span className={date ? "text-foreground" : "text-muted-foreground/60"}>
                        {date ? format(date, "PPP") : t.booking.date}
                      </span>
                      <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={date} onSelect={setDate}
                      disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="md:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.time}</label>
                <Select value={form.preferred_time} onValueChange={(v) => set("preferred_time", v)}>
                  <SelectTrigger data-testid="booking-time" className="editorial-input h-auto [&>span]:text-lg">
                    <SelectValue placeholder={t.booking.selectTime} />
                  </SelectTrigger>
                  <SelectContent>
                    {t.times.map((tm) => (
                      <SelectItem key={tm} value={tm}>{tm}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.booking.message}</label>
                <textarea data-testid="booking-message" rows={3} className="editorial-input resize-none" value={form.message}
                  onChange={(e) => set("message", e.target.value)} />
              </div>
              <div className="md:col-span-2 mt-2">
                <button
                  data-testid="booking-submit"
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-10 py-4 text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-black transition-colors duration-500 disabled:opacity-60"
                >
                  {submitting ? t.booking.submitting : t.booking.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
