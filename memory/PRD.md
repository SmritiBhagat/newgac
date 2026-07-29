# PRD — Al Bayan Advocates & Legal Consultants (UAE Law Firm Website)

## Original Problem Statement
"Law firm UAE website to attract customers." Award-worthy (Awwwards-level) editorial design with kinetic hero, framer-motion reveals, lenis smooth scroll.

## User Choices
- Full marketing site + consultation booking system + admin dashboard.
- Standard UAE practice areas.
- Consultation form: saves to MongoDB + email notifications (Emergent-managed Resend).
- Languages: English + Arabic (RTL).
- Design/branding: user will change later (defaults chosen by design agent).

## Architecture
- Backend: FastAPI (`/app/backend/server.py`), MongoDB (motor). JWT admin auth (bcrypt), consultations CRUD + stats, Resend email via httpx proxy. Admin seeded on startup.
- Frontend: React + Tailwind + shadcn/ui + framer-motion + lenis + react-fast-marquee. Routes: `/`, `/admin/login`, `/admin/dashboard`. i18n EN/AR with RTL (`src/lib/i18n.js`).
- Design: "Desert's Edge" editorial — Cormorant Garamond + Outfit (Amiri/Tajawal for AR), bone-white bg, obsidian text, gold accent, sharp edges.

## Personas
- Prospective client (enterprise/individual) booking a consultation.
- Firm admin managing inquiries/appointments.

## Implemented (2026-07-29)
- Kinetic hero (masked line reveal + parallax), editorial marquee, 6 practice areas, numbered manifesto, stats, counsel/team, testimonials.
- Consultation booking form (shadcn Select + Calendar + sonner toast) → saves to DB + fires firm & client emails.
- Admin JWT login + dashboard: stat cards, status filters, table with status dropdown + delete, logout, protected routes.
- Full EN/AR RTL toggle.
- Tested: 17/17 backend pass, all frontend flows pass (iteration_1.json).

## Backlog
- P1: Real firm branding (name, logo, colors), replace stock imagery, real office contact + map.
- P1: Set FIRM_NOTIFY_EMAIL to the firm's real inbox (currently delivered@resend.dev placeholder).
- P2: Appointment calendar/availability slots, blog/insights section, brute-force login lockout, CSV export of inquiries, email templates polish.

## Credentials
See `/app/memory/test_credentials.md`.
