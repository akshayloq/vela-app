/**
 * Vela Studio — Editorial SaaS Landing & Pricing Page Controller
 * Appears for first-time visitors with 1-click transition to Auth or Live Demo.
 */
(function () {
  "use strict";

  const landingEl = () => document.getElementById("landingPage");
  const authEl = () => document.getElementById("authShell");
  const studioEl = () => document.getElementById("studioApp");

  let billingCycle = "monthly"; // "monthly" | "yearly"
  let priceCurrency = "INR"; // "INR" | "USD"
  let calcMonthlyInr = 60000;
  let activePreviewTab = "jobs"; // "jobs" | "approvals" | "diary"

  const CHECK_SVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3 8.3l3.1 3.1L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const PLAN_PRICING = {
    starter: { monthly: { INR: "₹0", USD: "$0" }, yearly: { INR: "₹0", USD: "$0" } },
    pro: { monthly: { INR: "₹1,599", USD: "$19" }, yearly: { INR: "₹1,279", USD: "$15" } },
    agency: { monthly: { INR: "₹4,116", USD: "$49" }, yearly: { INR: "₹3,293", USD: "$39" } }
  };

  function formatPlanPrice(planId) {
    const row = PLAN_PRICING[planId] || PLAN_PRICING.starter;
    return row[billingCycle][priceCurrency];
  }

  function renderLanding() {
    const el = landingEl();
    if (!el) return;
    const theme = document.documentElement.getAttribute("data-theme") || "dark";

    const plans = [
      {
        id: "starter",
        name: "Starter",
        desc: "For solo freelancers getting started.",
        usd: 0,
        cta: "Start free",
        features: [
          "Up to 2 active client portals",
          "Deliverable approvals & feedback notes",
          "Printable PDF invoices",
          "Dark & warm alabaster themes"
        ]
      },
      {
        id: "pro",
        name: "Pro Studio",
        desc: "Everything you need to scale to $1k–$10k/mo.",
        usd: 19,
        featured: true,
        cta: "Start 14-day free trial",
        features: [
          "Unlimited clients & projects (0% commission)",
          "Custom studio logo, name & brand color",
          "Razorpay / Stripe / UPI payment links",
          "1-click WhatsApp & Email reminders",
          "Live Client Preview Mode + CSV export"
        ]
      },
      {
        id: "agency",
        name: "Agency",
        desc: "For small studios & creative teams.",
        usd: 49,
        cta: "Launch Agency",
        features: [
          "Everything in Pro Studio",
          "Up to 8 team member seats & task roles",
          "Branded studio URL (?studio=name) + domain config",
          "Studio API key & automation webhooks",
          "100% white-label invoices & portals"
        ]
      }
    ];

    el.innerHTML = `
      <header class="landing-nav">
        <a class="landing-brand" data-lp-top>
          <span class="brand-mark">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d="M4.5 18.75L12 4.25L19.5 18.75L12 14.35L4.5 18.75Z" fill="currentColor"/>
            </svg>
          </span>
          <span>Vela Workshop</span>
        </a>
        <nav class="landing-links" aria-label="Landing navigation">
          <a href="#features">Features</a>
          <a href="#compare">Why Vela Workshop</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div class="landing-nav-actions">
          <button type="button" class="theme-toggle" data-lp-theme aria-label="Toggle color theme">
            ${theme === "dark" ? "Light" : "Dark"}
          </button>
          <button type="button" class="btn-sm-secondary" data-open-auth="signin">Sign in</button>
          <button type="button" class="btn-sm-primary" data-lp-demo>Live demo →</button>
        </div>
      </header>

      <section class="landing-hero">
        <div>
          <div class="lp-eyebrow">
            <span class="lp-eyebrow-dot"></span>
            Built for Designers, Editors, Developers &amp; Agencies
          </div>
          <h1 class="lp-h1">Client portals that look like a <em>$10k studio.</em></h1>
          <p class="lp-lead">
            Replace messy WhatsApp chats, lost Drive links, and chased invoices with one calm, branded portal for milestones, 1-click approvals, file previews, and clean PDF billing.
          </p>
          <div class="lp-cta-row">
            <button type="button" class="lp-btn-lg lp-btn-lg--primary" data-open-auth="signup">
              Start free — no card needed →
            </button>
            <button type="button" class="lp-btn-lg lp-btn-lg--secondary" data-lp-demo>
              Explore interactive demo
            </button>
          </div>
          <div class="lp-trust">
            <span>${CHECK_SVG} USD · INR · EUR ready</span>
            <span>${CHECK_SVG} Custom logo &amp; branding</span>
            <span>${CHECK_SVG} Printable PDF invoices</span>
          </div>
        </div>

        <div class="lp-visual" aria-label="Vela Workshop glass sculpture preview">
          <img class="lp-img-dark" src="assets/hero-dark.jpg" alt="" />
          <img class="lp-img-light" src="assets/hero-light.jpg" alt="" />
          <div class="lp-visual-scrim"></div>
          <div class="lp-float-card">
            <div class="lp-float-top">
              <strong>Kova Coffee Co. · Portal</strong>
              <span class="lp-float-pill">Approved ✓</span>
            </div>
            <div class="lp-float-stats">
              <div class="lp-float-stat"><span>Progress</span><strong>75%</strong></div>
              <div class="lp-float-stat"><span>Collected</span><strong>₹2,73,000</strong></div>
              <div class="lp-float-stat"><span>Commission</span><strong>0% Fee</strong></div>
            </div>
          </div>
        </div>
      </section>

      <div class="lp-proof-bar" aria-label="Platform highlights">
        <span>✓ 0 Connects Tax — Free to Apply</span>
        <span>✓ 0% Fee on Pro Studios</span>
        <span>✓ Instant GPay / PhonePe UPI + Cards</span>
        <span>✓ Anti-Spam Max-Bids Cap</span>
      </div>

      <section class="landing-section" id="lpShowcase" style="padding-bottom:10px;">
        <div class="lp-sec-head" style="margin-bottom:28px;">
          <div class="lp-sec-kicker">Interactive Product Preview</div>
          <h2>One calm studio replacing 4 clunky tools.</h2>
        </div>
        <div class="lp-browser-frame">
          <div class="lp-browser-bar">
            <div style="display:flex;align-items:center;gap:12px;">
              <div class="lp-dots"><span></span><span></span><span></span></div>
              <span style="font-size:.76rem;color:var(--text-muted);font-weight:500;">vela-workshop.app/workspace</span>
            </div>
            <div class="lp-bill-toggle" role="tablist" aria-label="Workspace preview tabs">
              <button type="button" class="${activePreviewTab === "jobs" ? "is-active" : ""}" data-lp-preview="jobs">0-Connects Jobs</button>
              <button type="button" class="${activePreviewTab === "approvals" ? "is-active" : ""}" data-lp-preview="approvals">Client Approvals</button>
              <button type="button" class="${activePreviewTab === "diary" ? "is-active" : ""}" data-lp-preview="diary">Work Diary &amp; UPI</button>
            </div>
          </div>
          <div class="lp-preview-body">
            ${
              activePreviewTab === "jobs"
                ? `<div>
                     <span class="lp-float-pill" style="display:inline-block;margin-bottom:10px;">0 Connects Required · Free Bid</span>
                     <h3 style="margin:0 0 8px;font-size:1.35rem;">SaaS Dashboard &amp; Website Redesign</h3>
                     <p style="margin:0 0 16px;color:var(--text-secondary);font-size:.88rem;line-height:1.6;">Nori Labs · 94% Client Hire Rate · Verified Payment ✓. Capped at 10 proposals so real specialists never compete against 100 copy-paste bots.</p>
                     <button type="button" class="btn-sm-primary" data-lp-demo>Try Job Marketplace live →</button>
                   </div>
                   <div class="lp-preview-card">
                     <div style="font-size:.74rem;color:var(--text-muted);margin-bottom:6px;">Your Earnings Breakdown (Pro Studio)</div>
                     <strong style="font-size:1.5rem;display:block;margin-bottom:6px;">Keep ₹65,000 (100%)</strong>
                     <div style="font-size:.8rem;color:var(--accent-success);">Saves ~₹9,900 vs Upwork (15% + Connects)</div>
                   </div>`
                : activePreviewTab === "approvals"
                ? `<div>
                     <span class="lp-float-pill" style="display:inline-block;margin-bottom:10px;">Client Portal · No Client Login Needed</span>
                     <h3 style="margin:0 0 8px;font-size:1.35rem;">One shareable link for files, sign-off &amp; contracts</h3>
                     <p style="margin:0 0 16px;color:var(--text-secondary);font-size:.88rem;line-height:1.6;">Upload Figma links, Reel cuts or packaging previews with version tags. Clients approve or request revisions in one tap alongside dual-signed Escrow agreements.</p>
                     <button type="button" class="btn-sm-primary" data-lp-demo>Open Client Preview Mode →</button>
                   </div>
                   <div class="lp-preview-card">
                     <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                       <strong>Homepage Hero UI · v1.4</strong>
                       <span class="lp-float-pill">Approved ✓</span>
                     </div>
                     <div style="font-size:.78rem;color:var(--text-secondary);">🛡 Escrow Agreement signed Dec 26 · +₹8,000 scope change approved</div>
                   </div>`
                : `<div>
                     <span class="lp-float-pill" style="display:inline-block;margin-bottom:10px;">India-First Billing</span>
                     <h3 style="margin:0 0 8px;font-size:1.35rem;">Log hourly work sessions &amp; bill on WhatsApp UPI</h3>
                     <p style="margin:0 0 16px;color:var(--text-secondary);font-size:.88rem;line-height:1.6;">Track hours worked per project with transparent work memos, convert unbilled hours into a GST-ready invoice in 1 click, and send a direct GPay/PhonePe UPI link.</p>
                     <button type="button" class="btn-sm-primary" data-lp-demo>Open Work Diary Demo →</button>
                   </div>
                   <div class="lp-preview-card">
                     <div style="font-size:.76rem;color:var(--text-muted);margin-bottom:6px;">Unbilled Work Diary · Reels Pack</div>
                     <strong style="font-size:1.35rem;display:block;margin-bottom:6px;">5.5 hrs = ₹6,600</strong>
                     <div style="font-size:.78rem;color:var(--accent-amber);">1-Click Bill → Print PDF + Pay UPI Deep Link</div>
                   </div>`
            }
          </div>
        </div>
      </section>

      <section class="landing-section" id="features">
        <div class="lp-sec-head">
          <div class="lp-sec-kicker">Everything In One Portal</div>
          <h2>Less chasing. Faster sign-offs. Paid on time.</h2>
          <p>Every screen is designed to earn client trust on the very first click.</p>
        </div>
        <div class="lp-bento">
          <article class="lp-feature">
            <div class="lp-feature-icon">${CHECK_SVG}</div>
            <h3>1-Click Deliverable Approvals</h3>
            <p>Upload design mockups or external Figma/Drive links with version tags. Clients approve or leave revision notes in one click.</p>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" stroke="currentColor" stroke-width="1.8"/></svg>
            </div>
            <h3>Branded PDF Invoices + Tax</h3>
            <p>Add GST/Tax %, UPI ID, or Razorpay/Stripe payment link once. Every invoice prints cleanly to PDF with your studio logo.</p>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v4l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            </div>
            <h3>WhatsApp &amp; Email Reminders</h3>
            <p>One tap generates a polite, ready-to-send payment or approval reminder for WhatsApp Web or email — zero awkward follow-ups.</p>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.8"/></svg>
            </div>
            <h3>Client Preview Mode</h3>
            <p>Switch between Freelancer Mode and Client View instantly to verify exactly what each paying client sees before sharing.</p>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v10M9 10h6M9 14h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </div>
            <h3>Multi-Currency Billing</h3>
            <p>Switch live between USD ($), INR (₹), and EUR (€) across KPIs, charts, budgets, and invoices — ideal for global freelancers.</p>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 3l2.2 5.5L20 10l-4.5 3.6L17 20l-5-3.2L7 20l1.5-6.4L4 10l5.8-1.5L12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
            </div>
            <h3>White-Label Branding</h3>
            <p>Customize your studio name, logo, and accent color directly in Settings — plus CSV invoice export and JSON backup.</p>
          </article>
        </div>
      </section>

      <section class="landing-section" id="compare">
        <div class="lp-sec-head">
          <div class="lp-sec-kicker">Why Creators &amp; Agencies Switch From Upwork</div>
          <h2>Keep 100% of your earnings. Zero Connects tax.</h2>
        </div>
        <div class="lp-compare" style="margin-bottom:28px;">
          <div class="lp-cmp-card">
            <h3>Upwork &amp; Scattered Tools</h3>
            <ul class="lp-cmp-list">
              <li><span>×</span> Up to 15% service fee + paid Connects just to apply</li>
              <li><span>×</span> 50–100 copy-paste spam bids on every job post</li>
              <li><span>×</span> Feedback buried across WhatsApp &amp; lost Drive links</li>
              <li><span>×</span> Slow international payouts &amp; no branded client portal</li>
            </ul>
          </div>
          <div class="lp-cmp-card lp-cmp-card--good">
            <h3>Vela Workshop</h3>
            <ul class="lp-cmp-list">
              <li><span style="color:var(--accent-success)">✓</span> 0 Connects to apply &amp; 0% marketplace fee on Pro Studio</li>
              <li><span style="color:var(--accent-success)">✓</span> Niche jobs (Reels, Web/Next.js, Brand) with anti-spam bid caps</li>
              <li><span style="color:var(--accent-success)">✓</span> White-label portal with Work Diary, Escrow Contracts &amp; Approvals</li>
              <li><span style="color:var(--accent-success)">✓</span> Instant UPI Pay-Links, Card checkout, &amp; GST PDF invoices</li>
            </ul>
          </div>
        </div>

        <div class="lp-calc">
          <div>
            <div class="lp-sec-kicker" style="margin-bottom:6px;">Upwork vs Vela Savings Calculator</div>
            <h3 style="margin:0 0 8px;font-size:1.3rem;">If you earn <strong id="lpCalcIncome">₹${calcMonthlyInr.toLocaleString("en-IN")}/mo</strong></h3>
            <p style="margin:0 0 14px;font-size:.84rem;color:var(--text-secondary);">Drag to see how much Upwork's ~15% fee + Connects takes every year vs Vela Pro (0% commission).</p>
            <input type="range" class="lp-calc-range" id="lpCalcSlider" min="15000" max="300000" step="5000" value="${calcMonthlyInr}" aria-label="Monthly freelance earnings" />
            <div style="display:flex;justify-content:space-between;font-size:.73rem;color:var(--text-muted);margin-top:6px;"><span>₹15,000/mo</span><span>₹1,50,000/mo</span><span>₹3,00,000/mo</span></div>
          </div>
          <div class="lp-calc-stats">
            <div class="lp-calc-card">
              <div style="font-size:.74rem;color:var(--text-muted);">Upwork annual fee (~15%+Connects)</div>
              <strong id="lpCalcUpwork" style="font-size:1.25rem;color:var(--accent-danger);display:block;margin-top:4px;">-₹${Math.round(calcMonthlyInr * 12 * 0.15 + 4800).toLocaleString("en-IN")}/yr</strong>
            </div>
            <div class="lp-calc-card" style="border-color:rgba(45,212,167,0.35);background:rgba(45,212,167,0.08);">
              <div style="font-size:.74rem;color:var(--text-secondary);">You save per year on Vela Pro</div>
              <strong id="lpCalcSave" style="font-size:1.25rem;color:var(--accent-success);display:block;margin-top:4px;">+₹${Math.max(0, Math.round(calcMonthlyInr * 12 * 0.15 + 4800 - 15350)).toLocaleString("en-IN")}/yr</strong>
            </div>
          </div>
        </div>
      </section>

      <section class="landing-section" id="explore">
        <div class="lp-sec-head">
          <div class="lp-sec-kicker">Explore Verified Specialists Before Signup</div>
          <h2>Hire niche creators &amp; agencies with 0% client fee.</h2>
        </div>
        <div class="lp-bento">
          <article class="lp-feature">
            <div class="lp-feature-icon">${CHECK_SVG}</div>
            <h3>Reels &amp; Video Editors</h3>
            <p>Rohan Deshmukh · ₹1,400/hr · Replies ~30 mins · 8 launch reels pack from ₹22,000.</p>
            <div style="margin-top:12px;"><a href="?talent=tal_rohan" class="btn-sm-secondary">Preview Bio &amp; Reel →</a></div>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">${CHECK_SVG}</div>
            <h3>Web &amp; SaaS Client Portals</h3>
            <p>Akshay Kumar · ₹1,800/hr · Verified ✓ · Custom landing &amp; portal packages from ₹18,000.</p>
            <div style="margin-top:12px;"><a href="?talent=usr_akshay" class="btn-sm-secondary">Preview Bio &amp; Work →</a></div>
          </article>
          <article class="lp-feature">
            <div class="lp-feature-icon">${CHECK_SVG}</div>
            <h3>D2C Brand &amp; Packaging</h3>
            <p>Ananya Verma · ₹2,200/hr · Verified ✓ · Full packaging dielines &amp; identity from ₹15,000.</p>
            <div style="margin-top:12px;"><a href="?talent=tal_ananya" class="btn-sm-secondary">Preview Showcase →</a></div>
          </article>
        </div>
      </section>

      <section class="landing-section" id="pricing">
        <div class="lp-sec-head">
          <div class="lp-sec-kicker">Simple Pricing</div>
          <h2>One saved client pays for an entire year.</h2>
          <p>Start free today. Upgrade only when your studio grows.</p>
        </div>

        <div class="lp-pricing-controls">
          <div class="lp-bill-toggle" role="group" aria-label="Billing cycle">
            <button type="button" class="${billingCycle === "monthly" ? "is-active" : ""}" data-bill="monthly">Monthly</button>
            <button type="button" class="${billingCycle === "yearly" ? "is-active" : ""}" data-bill="yearly">Yearly <span class="lp-save-chip">Save 20%</span></button>
          </div>
          <div class="lp-bill-toggle" role="group" aria-label="Pricing currency">
            <button type="button" class="${priceCurrency === "USD" ? "is-active" : ""}" data-pcur="USD">USD $</button>
            <button type="button" class="${priceCurrency === "INR" ? "is-active" : ""}" data-pcur="INR">INR ₹</button>
          </div>
        </div>

        <div class="lp-price-grid">
          ${plans
            .map(
              (pl) => `
            <article class="lp-plan ${pl.featured ? "lp-plan--featured" : ""}">
              ${pl.featured ? `<span class="lp-plan-badge">Most Popular</span>` : ""}
              <div>
                <h3 class="lp-plan-name">${pl.name}</h3>
                <p class="lp-plan-desc">${pl.desc}</p>
              </div>
              <div class="lp-price">
                <strong>${formatPlanPrice(pl.id)}</strong>
                <span>${pl.usd === 0 ? "/ forever" : billingCycle === "yearly" ? "/ mo, billed yearly" : "/ month"}</span>
              </div>
              <ul class="lp-plan-features">
                ${pl.features.map((f) => `<li>${CHECK_SVG}<span>${f}</span></li>`).join("")}
              </ul>
              <button type="button" class="lp-btn-lg ${pl.featured ? "lp-btn-lg--primary" : "lp-btn-lg--secondary"}" style="width:100%;justify-content:center" data-pick-plan="${pl.id}">
                ${pl.cta}
              </button>
            </article>`
            )
            .join("")}
        </div>
      </section>

      <section class="landing-section" id="faq">
        <div class="lp-sec-head">
          <div class="lp-sec-kicker">FAQ</div>
          <h2>Common questions</h2>
        </div>
        <div class="lp-faq">
          <details class="lp-faq-item" open>
            <summary>Can I test the full portal without signing up?<span>+</span></summary>
            <p>Yes! Click "Explore interactive demo" anywhere on this page to jump straight into Vela Workshop with realistic sample clients, projects, deliverables, and printable invoices.</p>
          </details>
          <details class="lp-faq-item">
            <summary>Does it work for Indian and international clients?<span>+</span></summary>
            <p>Yes — switch between USD ($), INR (₹), and EUR (€), configure GST/Tax %, add your UPI ID or Razorpay/Stripe link, and send WhatsApp reminders in one click.</p>
          </details>
          <details class="lp-faq-item">
            <summary>Where is my data stored right now?<span>+</span></summary>
            <p>This live beta saves everything locally in your browser (with JSON backup &amp; CSV export inside Settings) and ships with a ready-to-run Supabase SQL schema for cloud sync.</p>
          </details>
        </div>
      </section>

      <section class="landing-section">
        <div class="lp-cta-banner">
          <h2>Ready to impress your next client?</h2>
          <p>Launch your calm, branded studio portal in under 30 seconds — no credit card required.</p>
          <div class="lp-cta-row" style="justify-content:center">
            <button type="button" class="lp-btn-lg lp-btn-lg--primary" data-open-auth="signup">Create free studio →</button>
            <button type="button" class="lp-btn-lg lp-btn-lg--secondary" data-lp-demo>Try live demo</button>
          </div>
        </div>
      </section>

      <footer class="lp-footer">
        <span>© 2027 Vela Workshop — Client Portal for Freelancers &amp; Agencies</span>
        <div style="display:flex;gap:16px">
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="https://github.com/akshayloq/vela-app" target="_blank" rel="noopener">GitHub</a>
        </div>
      </footer>
    `;
  }

  function showLanding() {
    if (landingEl()) landingEl().hidden = false;
    if (authEl()) authEl().hidden = true;
    if (studioEl()) studioEl().hidden = true;
    document.title = "Vela Workshop — Client Portals for Freelancers & Agencies";
    renderLanding();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "lpCalcSlider") {
      calcMonthlyInr = Number(e.target.value) || 60000;
      const incEl = document.getElementById("lpCalcIncome");
      const upEl = document.getElementById("lpCalcUpwork");
      const svEl = document.getElementById("lpCalcSave");
      const upFee = Math.round(calcMonthlyInr * 12 * 0.15 + 4800);
      if (incEl) incEl.textContent = `₹${calcMonthlyInr.toLocaleString("en-IN")}/mo`;
      if (upEl) upEl.textContent = `-₹${upFee.toLocaleString("en-IN")}/yr`;
      if (svEl) svEl.textContent = `+₹${Math.max(0, upFee - 15350).toLocaleString("en-IN")}/yr`;
    }
  });

  function openAuth(mode = "signin", selectedPlan = null) {
    if (selectedPlan) {
      try { localStorage.setItem("vela_selected_plan", selectedPlan); } catch (e) {}
    }
    if (landingEl()) landingEl().hidden = true;
    if (studioEl()) studioEl().hidden = true;
    if (authEl()) authEl().hidden = false;
    const btn = document.querySelector(`[data-switch-view="${mode}"]`);
    if (btn) btn.click();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function launchDemo() {
    if (landingEl()) landingEl().hidden = true;
    if (authEl()) authEl().hidden = true;
    if (window.VelaStudio && typeof window.VelaStudio.open === "function") {
      window.VelaStudio.open({
        name: "Vela Workshop",
        email: "demo@velaworkshop.app",
        provider: "Demo",
        initials: "VW",
        isNew: false
      });
      if (window.VelaUI) window.VelaUI.showToast("Live demo loaded — try Client View & Settings!", "success");
    }
  }

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("[data-lp-top]")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (t.closest("[data-lp-theme]")) {
      if (window.VelaUI) {
        window.VelaUI.setTheme(window.VelaUI.getTheme() === "dark" ? "light" : "dark");
        renderLanding();
      }
      return;
    }
    const authTrigger = t.closest("[data-open-auth]");
    if (authTrigger) {
      openAuth(authTrigger.dataset.openAuth);
      return;
    }
    const planTrigger = t.closest("[data-pick-plan]");
    if (planTrigger) {
      openAuth("signup", planTrigger.dataset.pickPlan);
      return;
    }
    if (t.closest("[data-lp-demo]")) {
      launchDemo();
      return;
    }
    const billBtn = t.closest("[data-bill]");
    if (billBtn) {
      billingCycle = billBtn.dataset.bill;
      renderLanding();
      return;
    }
    const curBtn = t.closest("[data-pcur]");
    if (curBtn) {
      priceCurrency = curBtn.dataset.pcur;
      renderLanding();
      return;
    }
    const prevBtn = t.closest("[data-lp-preview]");
    if (prevBtn) {
      activePreviewTab = prevBtn.dataset.lpPreview;
      renderLanding();
      return;
    }
    if (t.closest("[data-back-landing]")) {
      showLanding();
    }
  });

  window.VelaLanding = { show: showLanding, openAuth, launchDemo };

  // Boot: respect ?portal=<slug>, ?talent=<id>, ?studio=<slug> and active sessions before showing landing
  window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("portal") || params.get("talent") || params.get("studio")) {
      if (landingEl()) landingEl().hidden = true;
      return;
    }
    let hasSession = false;
    try { hasSession = Boolean(localStorage.getItem("vela_studio_session_v1")); } catch (e) {}
    if (!hasSession) {
      showLanding();
    }
  });
})();
