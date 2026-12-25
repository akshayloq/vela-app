# Vela Studio — Freelancer & Agency Client Portal (v2.0)

**Live Demo:** https://akshayloq.github.io/vela-app/

A calm, premium **Client Portal SaaS** for freelancers, designers, video editors, developers, and small agencies. Replace messy WhatsApp chats, lost Drive links, and chased invoices with one branded workspace for milestones, deliverable approvals, file previews, reminders, and printable tax-ready PDF invoices.

> **Status:** Live **full-stack multi-user SaaS** powered by **Supabase** (Auth + Postgres 17 + RLS + Storage + Public `?portal=<slug>` Client Links) on **GitHub Pages**! Visitors can either **Explore interactive demo** (zero signup) or **Create a real cloud studio account**!

## Complete Feature Suite
### 1. Public SaaS Landing & Pricing Page
- Editorial Obsidian / Warm Alabaster marketing site with matched sculptural glass visuals.
- Features Bento Grid, *Before vs After* comparison, **Monthly/Yearly (Save 20%)** and **USD / INR** pricing toggles (*Starter Free / Pro \$19 / Agency \$49*), FAQ accordion, and 1-click **Live Demo** launch.

### 2. Editorial Auth Flow
- Sign In, Create Account (with 4-segment password strength meter), Forgot Password (with 30s resend countdown), Caps Lock indicator, show/hide toggle, and seamless session restore.

### 3. Vela Studio Client Portal (6 Full Screens)
- **Overview Dashboard** — Live KPI cards, 6-month revenue bar chart, Needs Attention action queue with 1-click Approve & Remind buttons, Active Projects table, and Activity timeline.
- **Projects & Milestones Drawer** — Status filters, live search, slide-over drawer with interactive milestones (auto-recalculates % & Completed status), linked deliverables, and live **Client ↔ Freelancer Message Thread**.
- **Deliverables & Approvals Hub** — Attach **real local preview images** (lightbox zoom preview) or external **Figma / Drive / Loom URLs**, version tags, 1-click Approve, Request Changes modal with notes, and client reminders.
- **Invoices & Printable PDFs** — Subtotal + **Tax / GST (%)** + Grand Total, custom **Logo & Address**, **UPI ID / Razorpay / Stripe payment link** printed right on every PDF receipt, Mark Paid, **Export Invoices CSV**, and 1-click reminders.
- **Clients Directory** — Branded client cards with WhatsApp contact info, total billed, copy portal link, and **Preview Portal** shortcut.
- **Settings & White-Label Branding** — Upload your studio **Logo**, change **Studio Name / Tagline / Accent Color**, configure **Tax %, UPI ID & Payment Link**, switch **Subscription Plans**, **Export / Import JSON Backups**, and plug in **Supabase URL + Anon Key** (`supabase-schema.sql` included!).
- **Freelancer ↔ Client Preview Mode** — Switch instantaneously to verify exactly what each paying client sees (scoped projects, deliverables, approvals, invoices — no private studio revenue!).
- **Multi-Currency Support** — Live conversion across **USD `$`**, **INR `₹`**, and **EUR `€`**.

## Roadmap
- [x] Editorial dual-theme login, sign-up & forgot-password UI
- [x] Rebrand to **Vela Studio** (`config.js`)
- [x] Full interactive Client Portal MVP (`localStorage` persisted)
- [x] Public SaaS Landing & Pricing Page (Monthly/Yearly + USD/INR)
- [x] White-label branding (logo upload, custom name, accent color)
- [x] Real deliverable image upload + lightbox preview + external URLs
- [x] 1-click WhatsApp & Email reminders for invoices & approvals
- [x] Tax / GST %, UPI / Razorpay / Stripe link printing, CSV & JSON export
- [x] Ready-to-run cloud schema ([supabase-schema.sql](supabase-schema.sql))
- [x] Live deployment via GitHub Pages
- [x] Connect live Supabase project (`vela-studio`, `ap-south-1` — Auth, Postgres 17, RLS, Storage, public `?portal=<slug>` RPCs)
- [ ] Activate live Stripe / Razorpay checkout webhooks

## Run Locally
Double-click `index.html`, or run:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
