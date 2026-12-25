# Vela Studio — Freelancer & Agency Client Portal

**Live Demo:** https://akshayloq.github.io/vela-app/

A calm, editorial **Client Portal SaaS** for freelancers, designers, video editors, developers, and small agencies. Replace messy WhatsApp chats and scattered Drive links with one branded workspace for milestones, deliverable approvals, feedback, and printable invoices.

> **Status:** Interactive v1 MVP is live! Sign in with any email + 6-character password (or click Google/Apple/GitHub) to explore the full studio and switch into **Client View**.

## What's Live Now
### Editorial Auth Experience
- Matched **Dark Obsidian** & **Warm Alabaster** sculptural glass hero that crossfades on theme toggle (`hero-dark.jpg` / `hero-light.jpg`) with pointer parallax.
- Sign In, Create Account (with live 4-segment password strength meter), Forgot Password (with 30s resend countdown), Caps Lock warning, and show/hide password toggle.
- Session persistence in `localStorage` so refreshing keeps you inside your studio.

### Vela Studio Client Portal (5 Full Screens)
- **Overview Dashboard** — Live KPI cards (Total Collected, Pending Invoices, Active Projects, Awaiting Approval), 6-month interactive revenue bar chart, Needs Attention action queue, Active Projects progress table, and live Activity timeline.
- **Projects & Milestones Drawer** — Status filters (`All`, `Active`, `In Review`, `Completed`), live search, slide-over drawer with checkable milestones (auto-calculates progress %), linked deliverables, and a real-time **Client Feedback Message Thread**.
- **Deliverables & Approvals Hub** — Visual deliverable cards with version tags (`v2.1`), one-click **Approve**, **Request Changes** modal with revision notes, and **Upload Deliverable** flow.
- **Invoices & Printable PDFs** — Collected/Pending/Overdue summary, **Create Invoice** modal, one-click **Mark Paid / Pay Now**, copy share link, and crisp **white-paper Printable / Save PDF** invoice view.
- **Clients Directory** — Branded client cards with total projects, total billed, copy portal link, and **Add Client** modal.
- **Freelancer ↔ Client Preview Mode** — Toggle instantly to see exactly what each paying client sees (scoped projects, deliverables, approvals, and invoices — no private revenue metrics!).
- **Multi-Currency Support** — Switch live between **USD `$`**, **INR `₹`**, and **EUR `€`** across every KPI, chart, project budget, and invoice.

## Planned Roadmap (Path to Real SaaS)
- [x] Editorial dual-theme login, sign-up & forgot-password UI
- [x] Rebrand to **Vela Studio** (`config.js`)
- [x] Full 5-screen interactive Client Portal MVP (`localStorage` persisted)
- [x] Freelancer / Client Preview Mode + Multi-currency (`USD / INR / EUR`)
- [x] Live deployment via GitHub Pages
- [ ] Real authentication & database backend (Supabase / Firebase Auth + Postgres)
- [ ] Real file uploads (PDFs, Figma embeds, video previews)
- [ ] Real payment links (Stripe / Razorpay checkout integration)
- [ ] Custom agency branding (logo, accent color, custom domain per freelancer)
- [ ] Automated email reminders for pending approvals & overdue invoices

## Run Locally
Double-click `index.html`, or run:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
