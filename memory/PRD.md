# PRD — IT Asset Management (ASSET/OPS)

## Original problem statement
"assest management" — user picked IT/Hardware assets track.

## Personas
- **Admin (IT manager)**: full CRUD on assets, employees, categories; assigns/checks-in devices; logs maintenance.
- **User (staff)**: read-only visibility into inventory & their own assignments.

## Core requirements (static)
- Auth: JWT bearer, admin seeding, admin & user roles.
- Assets: CRUD, category, brand/model/serial, cost, warranty, image, notes, status (available/assigned/in_repair/retired).
- Assign / check-in flow tied to Employee entity.
- Maintenance logs per asset.
- Categories management.
- Dashboard: KPIs, status breakdown, category breakdown, recent activity.
- Reports: value-by-category, distribution, activity log.

## Implemented (Feb 2026)
- Backend: FastAPI + Motor, JWT auth, seeded admin (bhagat.smriti@gmail.com), 12 default categories, full assets / employees / categories / maintenance / activities / dashboard endpoints under /api.
- Frontend: React + Tailwind + shadcn, Swiss Brutalist dark theme (#0A0A0A + #FF5500), Chivo / IBM Plex Sans / JetBrains Mono, left sidebar, all pages: Login, Register, Dashboard, Assets list/new/detail/edit, Employees, Categories, Reports.
- Recharts pie + bar charts wired to /api/dashboard/stats.
- Sonner toasts, protected routing, role-based UI gating (admin-only edit/delete).

## Backlog
- P1: CSV import/export of assets; barcode/QR tag generation.
- P1: Warranty-expiry email reminders (crons).
- P2: Depreciation calculator & lifecycle projection chart.
- P2: Attach photos/receipts (object storage).
- P2: Audit trail per asset (history diff).
- P3: AI-powered "predict next maintenance" from history.
