/**
 * Vela Studio — Human Editorial Landing Page & Pricing Controller
 * Built for instant 3-second clarity, zero fake stats, and a real interactive
 * approval preview right on the home page.
 */
(function () {
  "use strict";

  const landingEl = () => document.getElementById("landingPage");
  const authEl = () => document.getElementById("authShell");
  const studioEl = () => document.getElementById("studioApp");

  let billingCycle = "monthly"; // "monthly" | "yearly"
  let priceCurrency = "INR"; // INR first since user sells in India + USD toggle
  let demoStatus = "Pending Review"; // live interactive widget state!

  const CHECK_SVG = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8.3l3.1 3.1L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function formatPlanPrice(usdMonthly) {
    if (usdMonthly === 0) return priceCurrency === "INR" ? "₹0" : "$0";
    const inrMonthly = usdMonthly === 19 ? 1599 : 4116;
    if (priceCurrency === "INR") {
      const val = billingCycle === "yearly" ? Math.round(inrMonthly * 0.8) : inrMonthly;
      return `₹${val.toLocaleString("en-IN")}`;
    }
    const val = billingCycle === "yearly" ? Math.round(usdMonthly * 0.8) : usdMonthly;
    return `$${val}`;
  }

  function renderLanding() {
    const el = landingEl();
    if (!el) return;
    const theme = document.documentElement.getAttribute("data-theme") || "dark";

    const plans = [
      {
        id: "starter",
        name: "Starter",
        desc: "Good for trying Vela with your first clients.",
        usd: 0,
        cta: "Start free",
        features: [
          "Up to 2 client portals",
          "Project milestones & file approvals",
          "Printable PDF invoices",
          "Dark & light themes"
        ]
      },
      {
        id: "pro",
        name: "Pro Studio",
        desc: "For busy freelancers who want zero chasing.",
        usd: 19,
        featured: true,
        cta: "Get Pro Studio",
        features: [
          "Unlimited clients & projects",
          "Your own studio logo & brand color",
          "UPI & Card payment links on invoices",
          "1-tap WhatsApp & email reminders"
        ]
      },
      {
        id: "agency",
        name: "Agency",
        desc: "For small teams running multiple accounts.",
        usd: 49,
        cta: "Get Agency",
        features: [
          "Everything in Pro Studio",
          "Up to 8 team seats",
          "Custom domain support",
          "White-label client experience"
        ]
      }
    ];

    const demoPillClass =
      demoStatus === "Approved"
        ? "status--approved"
        : demoStatus === "Changes Requested"
        ? "status--changes"
        : "status--pending";

    el.innerHTML = `
      <header class="landing-nav">
        <a class="landing-brand" data-lp-top>
          <span class="brand-mark">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M4.5 18.75L12 4.25L19.5 18.75L12 14.35L4.5 18.75Z" fill="currentColor"/>
            </svg>
          </span>
          <span>Vela Studio</span>
        </a>
        <nav class="landing-links" aria-label="Main navigation">
          <a href="#how">How it works</a>
          <a href="#preview">See it live</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">Questions</a>
        </nav>
        <div class="landing-nav-actions">
          <button type="button" class="theme-toggle" data-lp-theme aria-label="Toggle color theme">
            ${theme === "dark" ? "Light" : "Dark"}
          </button>
          <button type="button" class="lp-nav-link-btn" data-open-auth="signin">Sign in</button>
          <button type="button" class="btn-sm-primary" data-lp-demo>Try demo</button>
        </div>
      </header>

      <section class="landing-hero">
        <div>
          <p class="lp-kicker-plain">Client portals for freelancers &amp; small studios</p>
          <h1 class="lp-h1">One clean link for <em>every client</em> project.</h1>
          <p class="lp-lead">
            Stop digging through WhatsApp messages and messy Drive folders. Send your client a single, calm page where they can see progress, approve your work, and pay invoices.
          </p>
          <div class="lp-cta-row">
            <button type="button" class="lp-btn-lg lp-btn-lg--primary" data-open-auth="signup">
              Create your free studio
            </button>
            <button type="button" class="lp-btn-lg lp-btn-lg--secondary" data-lp-demo>
              Open interactive demo →
            </button>
          </div>
          <p class="lp-footnote">Free to start · No card needed to try the demo · Works in ₹ and $</p>
        </div>

        <div class="lp-visual" aria-label="Vela Studio glass artwork">
          <img class="lp-img-dark" src="assets/hero-dark.jpg" alt="" />
          <img class="lp-img-light" src="assets/hero-light.jpg" alt="" />
          <div class="lp-visual-scrim"></div>
          <div class="lp-float-strip">
            <div class="lp-float-strip-left">
              <strong>Kova Coffee · Brand Portal</strong>
              <span>velastudio.app/?portal=kova-84f2</span>
            </div>
            <span class="lp-float-pill">No client login</span>
          </div>
        </div>
      </section>

      <section class="lp-band" id="how">
        <div class="lp-container">
          <div class="lp-sec-intro">
            <p class="lp-sec-kicker">How it works</p>
            <h2>Simple enough for your busiest client.</h2>
            <p>No training, no downloads, and clients don't even have to remember a password.</p>
          </div>
          <div class="lp-steps">
            <div class="lp-step">
              <span class="lp-step-num">01</span>
              <h3>Add a client &amp; project</h3>
              <p>Type their name, project milestones, and budget. Takes less than a minute from your phone or laptop.</p>
            </div>
            <div class="lp-step">
              <span class="lp-step-num">02</span>
              <h3>Share one private link</h3>
              <p>Send their personal portal link on WhatsApp or email. They see files, leave notes, and hit Approve directly.</p>
            </div>
            <div class="lp-step">
              <span class="lp-step-num">03</span>
              <h3>Send invoice &amp; get paid</h3>
              <p>Drop in your UPI ID or Razorpay/Stripe link, print clean PDFs with tax, and nudge overdue bills in one tap.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="lp-band" id="preview">
        <div class="lp-container">
          <div class="lp-sec-intro">
            <p class="lp-sec-kicker">See how it feels</p>
            <h2>Click the buttons below — this is what your client sees.</h2>
          </div>

          <div class="lp-showcase">
            <div class="lp-show-card">
              <div>
                <h3>One-click work approvals</h3>
                <p>No more "hey is v2 final or v3?" Upload a preview or paste a Figma/Drive link. Your client clicks Approve or asks for a tweak right there.</p>
              </div>
              <div class="lp-demo-widget">
                <div class="lp-dw-head">
                  <div>
                    <div class="lp-dw-title">Roast Bag Label · v2.1</div>
                    <div class="lp-dw-sub">Kova Coffee Co. · Packaging PDF</div>
                  </div>
                  <span class="status-pill ${demoPillClass}">${demoStatus}</span>
                </div>
                <div class="lp-dw-preview">
                  <span class="lp-dw-tag">v2.1 Final Check</span>
                  <span style="font-size:0.72rem;color:var(--text-muted)">Interactive preview</span>
                </div>
                <div class="lp-dw-actions">
                  <button type="button" class="btn-sm-success" data-lp-widget="Approved">${CHECK_SVG} Approve</button>
                  <button type="button" class="btn-sm-secondary" data-lp-widget="Changes Requested">Request changes</button>
                  ${demoStatus !== "Pending Review" ? `<button type="button" class="lp-nav-link-btn" style="font-size:0.74rem;margin-left:auto" data-lp-widget="Pending Review">Reset</button>` : ""}
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:18px;">
              <div class="lp-show-card" style="flex:1">
                <div>
                  <h3>Clean PDF invoices with GST &amp; UPI</h3>
                  <p>Your logo, tax rate, and payment link print cleanly every time.</p>
                </div>
                <div class="lp-mini-inv">
                  <div class="lp-mini-inv-row"><strong>INV-2041</strong><span style="color:#059669;font-weight:600">Due Jan 02</span></div>
                  <div class="lp-mini-inv-row" style="color:#52525b"><span>Brand Identity Deposit</span><span>₹45,000</span></div>
                  <div class="lp-mini-inv-row" style="color:#52525b"><span>GST (18%)</span><span>₹8,100</span></div>
                  <div class="lp-mini-inv-div"></div>
                  <div class="lp-mini-inv-row"><strong>Total</strong><strong>₹53,100</strong></div>
                  <div style="font-size:0.71rem;color:#71717a">UPI: yourstudio@upi · Cards accepted</div>
                </div>
              </div>

              <div class="lp-show-card">
                <div>
                  <h3>Polite reminders in one tap</h3>
                  <p>Ready-to-send follow-ups straight to WhatsApp or email.</p>
                </div>
                <div class="lp-wa-bubble">
                  "Hi Meera, quick reminder that INV-2041 is ready in your portal. Thank you!"
                  <div class="lp-wa-meta"><span>Ready for WhatsApp &amp; Email</span><span>Sent in 1 tap</span></div>
                </div>
              </div>
            </div>
          </div>

          <div class="lp-quiet-row">
            <div class="lp-quiet-item">
              <strong>Preview as client</strong>
              <span>Toggle Client View anytime to double-check what a client sees before you share the link.</span>
            </div>
            <div class="lp-quiet-item">
              <strong>Made for India &amp; abroad</strong>
              <span>Switch between INR (₹), USD ($), and EUR (€) instantly — with UPI and international card checkout.</span>
            </div>
            <div class="lp-quiet-item">
              <strong>Your data stays yours</strong>
              <span>Export all invoices as CSV or download a full JSON backup anytime from Settings.</span>
            </div>
          </div>
        </div>
      </section>

      <section class="lp-band">
        <div class="lp-container">
          <div class="lp-note-grid">
            <p class="lp-sec-kicker" style="margin-top:8px;">Why we built Vela</p>
            <div>
              <blockquote class="lp-note-quote">
                "Great work gets lost when it's buried between memes, voice notes, and 'just checking in' emails."
              </blockquote>
              <p class="lp-note-body">
                Vela Studio started with a simple idea: give independent designers, video editors, developers, and small studios the same calm client experience that big agencies charge extra for — without complicated software nobody wants to learn.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="lp-band" id="pricing">
        <div class="lp-container">
          <div class="lp-sec-intro lp-sec-intro--center">
            <p class="lp-sec-kicker">Pricing</p>
            <h2>Fair, simple plans.</h2>
            <p>Start free with your first two clients. Upgrade only when your studio grows.</p>
          </div>

          <div class="lp-pricing-controls">
            <div class="lp-bill-toggle" role="group" aria-label="Billing cycle">
              <button type="button" class="${billingCycle === "monthly" ? "is-active" : ""}" data-bill="monthly">Monthly</button>
              <button type="button" class="${billingCycle === "yearly" ? "is-active" : ""}" data-bill="yearly">Yearly <span class="lp-save-chip">-20%</span></button>
            </div>
            <div class="lp-bill-toggle" role="group" aria-label="Currency">
              <button type="button" class="${priceCurrency === "INR" ? "is-active" : ""}" data-pcur="INR">INR ₹</button>
              <button type="button" class="${priceCurrency === "USD" ? "is-active" : ""}" data-pcur="USD">USD $</button>
            </div>
          </div>

          <div class="lp-price-grid">
            ${plans
              .map(
                (pl) => `
              <article class="lp-plan ${pl.featured ? "lp-plan--featured" : ""}">
                ${pl.featured ? `<span class="lp-plan-badge">Most chosen</span>` : ""}
                <div>
                  <h3 class="lp-plan-name">${pl.name}</h3>
                  <p class="lp-plan-desc">${pl.desc}</p>
                </div>
                <div class="lp-price">
                  <strong>${formatPlanPrice(pl.usd)}</strong>
                  <span>${pl.usd === 0 ? "free forever" : billingCycle === "yearly" ? "/ mo, billed yearly" : "/ month"}</span>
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
          <p style="text-align:center;font-size:0.78rem;color:var(--text-muted);margin:20px 0 0;">
            Paid plans support UPI (GPay, PhonePe, Paytm) &amp; Cards (Visa, Mastercard, RuPay).
          </p>
        </div>
      </section>

      <section class="lp-band" id="faq">
        <div class="lp-container">
          <div class="lp-sec-intro lp-sec-intro--center">
            <p class="lp-sec-kicker">Questions</p>
            <h2>A few quick answers.</h2>
          </div>
          <div class="lp-faq">
            <details class="lp-faq-item" open>
              <summary>Do my clients need to create an account?<span>+</span></summary>
              <p>No. You send them one private portal link and it opens straight to their project, files, messages, and invoices — even on a phone.</p>
            </details>
            <details class="lp-faq-item">
              <summary>Can I look around before signing up?<span>+</span></summary>
              <p>Yes — hit "Try demo" at the top of the page. It opens a full sample workspace with pretend clients so you can click everything safely.</p>
            </details>
            <details class="lp-faq-item">
              <summary>Will other freelancers ever see my clients or invoices?<span>+</span></summary>
              <p>Never. Every studio account is isolated with row-level database security in Supabase. Only you see your workspace, and each client only sees their own link.</p>
            </details>
            <details class="lp-faq-item">
              <summary>How can clients pay me?<span>+</span></summary>
              <p>Add your UPI ID or Razorpay/Stripe payment link once in Settings, and it shows up automatically on every invoice and PDF you send.</p>
            </details>
          </div>
        </div>
      </section>

      <section class="lp-end-cta">
        <h2>Give your next client a better first impression.</h2>
        <p>Set up your first client portal in about a minute — free forever on Starter.</p>
        <div class="lp-cta-row" style="justify-content:center">
          <button type="button" class="lp-btn-lg lp-btn-lg--primary" data-open-auth="signup">Create free studio</button>
          <button type="button" class="lp-btn-lg lp-btn-lg--secondary" data-lp-demo>Try the demo →</button>
        </div>
      </section>

      <footer class="lp-footer">
        <span>© 2027 Vela Studio</span>
        <div style="display:flex;gap:18px">
          <a href="#how">How it works</a>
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
    document.title = "Vela Studio — One clean link for every client project";
    renderLanding();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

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
        name: "Akshay Studio",
        email: "demo@velastudio.app",
        provider: "Demo",
        initials: "AS",
        isNew: false
      });
      if (window.VelaUI) window.VelaUI.showToast("Sample workspace opened — feel free to click around!", "success");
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
    const widgetBtn = t.closest("[data-lp-widget]");
    if (widgetBtn) {
      demoStatus = widgetBtn.dataset.lpWidget;
      renderLanding();
      if (window.VelaUI && demoStatus !== "Pending Review") {
        window.VelaUI.showToast(
          demoStatus === "Approved" ? "Marked Approved — your dashboard updates instantly." : "Changes requested — client adds a quick note.",
          demoStatus === "Approved" ? "success" : "info"
        );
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
    if (t.closest("[data-back-landing]")) {
      showLanding();
    }
  });

  window.VelaLanding = { show: showLanding, openAuth, launchDemo };

  // Boot: respect ?portal=<slug> and active sessions before showing landing
  window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("portal")) {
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
