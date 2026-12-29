/**
 * Vela Workshop (Akshay Kumar's Workshop) — Marketplace, Messaging, Reviews,
 * Trust & Safety, Support, Notifications, & Exclusive Admin Dashboard Module.
 */
(function () {
  "use strict";

  const UI = {
    jobCategory: "All",
    jobType: "All",
    jobLevel: "All",
    jobMinBudget: 0,
    jobVerifiedOnly: false,
    niche: "All",
    savedOnly: false,
    talentSubTab: "services", // "services" | "freelancers"
    talentAvailableOnly: false,
    talentVerifiedOnly: false,
    profileSubTab: "profile", // "profile" | "portfolio" | "reviews" | "safety"
    activeThreadId: null,
    adminSubTab: "overview",
    adminData: null,
    notifOpen: false,
    selectedServiceTiers: {},
    selectedServiceAddons: {}
  };

  const NICHES = [
    { id: "All", label: "All Niches", cats: [], skills: [] },
    { id: "Reels & Video Editors", label: "Reels & Video Editors", cats: ["Video & Motion"], skills: ["reels", "premiere", "after effects", "motion"] },
    { id: "Webflow & Next.js Devs", label: "Webflow & Next.js Devs", cats: ["Development"], skills: ["next.js", "shopify", "razorpay", "javascript", "webflow", "node.js"] },
    { id: "Brand & Packaging", label: "Brand & Packaging", cats: ["Branding"], skills: ["branding", "packaging", "illustration", "figma"] },
    { id: "Web & Portals", label: "Web & Portals", cats: ["Web Design"], skills: ["ui/ux", "supabase", "html/css"] }
  ];

  function matchesNiche(nicheId, catOrNiche, skills) {
    if (!nicheId || nicheId === "All") return true;
    if (catOrNiche === nicheId) return true;
    const rule = NICHES.find((n) => n.id === nicheId);
    if (!rule) return true;
    if (rule.cats.includes(catOrNiche)) return true;
    const low = (skills || []).map((s) => String(s).toLowerCase());
    return rule.skills.some((k) => low.some((s) => s.includes(k)));
  }

  function renderNicheStrip(active) {
    return `
      <div class="niche-strip" role="group" aria-label="Specialist niche">
        ${NICHES.map((n) => `<button type="button" class="filter-pill ${active === n.id ? "is-active" : ""}" data-ws-niche="${n.id}">${n.label}</button>`).join("")}
      </div>
    `;
  }

  function feeSavingsSummary(bidInr, ctx) {
    const bid = Math.max(0, Number(bidInr) || 0);
    const isPro = Boolean(ctx && ctx.planInfo ? ctx.planInfo.isPro : true);
    const velaFee = isPro ? 0 : Math.round(bid * 0.05);
    const upworkFee = Math.round(bid * 0.15 + (bid > 0 ? 150 : 0)); // 15% service fee + avg Connects
    const netSavings = Math.max(0, upworkFee - velaFee);
    return {
      isPro,
      velaFeeLabel: isPro ? "0% Pro fee" : "5% Starter fee (0% on Pro)",
      keep: inr(Math.max(0, bid - velaFee), ctx),
      upworkCut: inr(netSavings, ctx),
      netUpwork: inr(Math.max(0, bid - upworkFee), ctx)
    };
  }

  function buildSmartProposalDraft(job, profile, bidInr, days) {
    const d = Math.max(3, Number(days) || 10);
    const bid = Math.max(1000, Number(bidInr) || job.budgetInr || 15000);
    const d1 = Math.max(1, Math.floor(d * 0.3));
    const d2 = Math.max(2, Math.floor(d * 0.45));
    const d3 = Math.max(1, d - d1 - d2);
    const m1 = Math.round(bid * 0.3);
    const m2 = Math.round(bid * 0.4);
    const m3 = bid - m1 - m2;
    const skills = (profile && profile.skills && profile.skills.length) ? profile.skills.slice(0, 3).join(", ") : job.category;
    const cover = `Hi ${job.clientName || "there"} — I read the brief for "${job.title}" (${job.companyName}) and I'm an exact fit using ${skills}. Instead of bloated back-and-forth, I run delivery inside a branded Vela Workshop client portal with 1-click deliverable approvals and transparent milestones so you track every stage cleanly over ${d} days.`;
    const milestones = `1. Discovery & First Draft (${d1}d · ₹${m1.toLocaleString("en-IN")}) | 2. Core Build & Review (${d2}d · ₹${m2.toLocaleString("en-IN")}) | 3. Revisions & Final Handover (${d3}d · ₹${m3.toLocaleString("en-IN")})`;
    return { cover, milestones };
  }

  function inr(amtInr, ctx) {
    const usdEquiv = (Number(amtInr) || 0) / 84;
    return ctx.money(usdEquiv);
  }

  function renderStars(rating) {
    const r = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    return `<span class="stars" aria-label="${r} out of 5 stars">${"★".repeat(r)}${"☆".repeat(5 - r)}</span>`;
  }

  /* ======================================================================
     1. JOB MARKETPLACE ("Find Work")
     ====================================================================== */
  function renderJobs(ctx) {
    const { data, esc, searchQuery, roleMode } = ctx;
    const w = data.workshop;
    const q = searchQuery.trim().toLowerCase();
    const categories = ["All", "Web Design", "Branding", "Video & Motion", "Development"];
    const levels = ["All", "Beginner", "Intermediate", "Expert"];

    const list = (w.jobs || []).filter((j) => {
      if (!matchesNiche(UI.niche, j.category, j.skillsRequired)) return false;
      if (UI.jobCategory !== "All" && j.category !== UI.jobCategory) return false;
      if (UI.jobType !== "All" && j.pricingType !== UI.jobType) return false;
      if (UI.jobLevel !== "All" && j.experienceLevel !== UI.jobLevel) return false;
      if (UI.jobVerifiedOnly && j.verifiedPayment === false) return false;
      const effBudget = j.pricingType === "hourly" ? (Number(j.budgetInr) || 0) * 20 : (Number(j.budgetInr) || 0);
      if (UI.jobMinBudget > 0 && effBudget < UI.jobMinBudget) return false;
      if (UI.savedOnly && !j.saved) return false;
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        j.companyName.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        (j.skillsRequired || []).some((s) => s.toLowerCase().includes(q))
      );
    });

    return `
      <div class="beat-banner">
        <div><strong>0 Connects Tax · Free to Apply:</strong> Keep <strong>100% of every payout</strong> on Vela Pro (Upwork cuts up to 15% + Connects). Anti-spam caps prevent 100-bid floods.</div>
        <button type="button" class="btn-sm-secondary" data-ws-modal="post-job">Post Escrow Job →</button>
      </div>

      ${renderNicheStrip(UI.niche)}

      <div class="filter-bar">
        <div class="filter-pills">
          ${categories.map((c) => `<button class="filter-pill ${UI.jobCategory === c ? "is-active" : ""}" data-ws-job-cat="${c}">${c}</button>`).join("")}
          <select class="currency-select" id="jobTypeFilter" aria-label="Job pricing type">
            <option value="All" ${UI.jobType === "All" ? "selected" : ""}>Fixed &amp; Hourly</option>
            <option value="fixed" ${UI.jobType === "fixed" ? "selected" : ""}>Fixed Price</option>
            <option value="hourly" ${UI.jobType === "hourly" ? "selected" : ""}>Hourly</option>
          </select>
          <select class="currency-select" id="jobLevelFilter" aria-label="Experience level">
            ${levels.map((l) => `<option value="${l}" ${UI.jobLevel === l ? "selected" : ""}>${l === "All" ? "All Levels" : l}</option>`).join("")}
          </select>
          <select class="currency-select" id="jobBudgetFilter" aria-label="Minimum budget">
            <option value="0" ${UI.jobMinBudget === 0 ? "selected" : ""}>Any Budget</option>
            <option value="10000" ${UI.jobMinBudget === 10000 ? "selected" : ""}>₹10k+ equiv</option>
            <option value="35000" ${UI.jobMinBudget === 35000 ? "selected" : ""}>₹35k+ equiv</option>
            <option value="75000" ${UI.jobMinBudget === 75000 ? "selected" : ""}>₹75k+ equiv</option>
          </select>
          <button class="filter-pill ${UI.jobVerifiedOnly ? "is-active" : ""}" data-ws-job-verified>✓ Verified Payers</button>
          <button class="filter-pill ${UI.savedOnly ? "is-active" : ""}" data-ws-saved-only>Saved (${(w.jobs || []).filter((j) => j.saved).length})</button>
        </div>
        <button class="btn-sm-primary" data-ws-modal="post-job">+ Post a job</button>
      </div>

      ${
        list.length
          ? `<div class="card-grid">
              ${list
                .map((j) => {
                  const applied = (w.proposals || []).some((p) => p.jobId === j.id && p.freelancerId === (w.profile && w.profile.id));
                  const bidCount = (w.proposals || []).filter((p) => p.jobId === j.id).length;
                  const maxBids = Number(j.maxBids) || 12;
                  const sav = feeSavingsSummary(j.pricingType === "hourly" ? (j.budgetInr * 20) : j.budgetInr, ctx);
                  return `
                  <article class="project-card" style="cursor:default;">
                    <div class="card-head-row">
                      <div>
                        <div class="card-eyebrow">${esc(j.companyName)} · ${esc(j.category)} · ${esc(j.experienceLevel)}</div>
                        <h3 class="card-title">${esc(j.title)}</h3>
                      </div>
                      <button type="button" class="bookmark-btn ${j.saved ? "is-saved" : ""}" data-ws-save-job="${esc(j.id)}" title="${j.saved ? "Remove bookmark" : "Save job"}" aria-label="Bookmark job">
                        ${j.saved ? "★" : "☆"}
                      </button>
                    </div>
                    <div class="trust-row">
                      <span class="trust-chip trust-chip--emerald">0 Connects · Free</span>
                      <span class="trust-chip">${j.clientHireRate || 92}% Hire Rate</span>
                      <span class="trust-chip trust-chip--amber">${bidCount}/${maxBids} Bids Cap</span>
                      ${j.verifiedPayment !== false ? `<span class="trust-chip">✓ Payment Verified</span>` : ""}
                    </div>
                    <p class="card-desc">${esc(j.description)}</p>
                    <div class="tag-row">
                      ${(j.skillsRequired || []).map((s) => `<span class="skill-tag">${esc(s)}</span>`).join("")}
                    </div>
                    <div style="font-size:.73rem;color:var(--accent-success);">
                      ${sav.isPro ? `Keep 100% on Pro · Saves ~<strong>${sav.upworkCut}</strong> vs Upwork` : `5% Starter fee · Pro saves ~<strong>${sav.upworkCut}</strong> more`}
                    </div>
                    <div class="card-meta-row">
                      <span>${j.pricingType === "hourly" ? `${inr(j.budgetInr, ctx)}/hr` : `Fixed ${inr(j.budgetInr, ctx)}`} · ${esc(j.createdAt || "New")}</span>
                      ${
                        roleMode === "client"
                          ? `<button class="btn-sm-secondary" data-nav="proposals">View bids (${bidCount})</button>`
                          : applied
                          ? `<span class="status-pill status--approved">Applied</span>`
                          : bidCount >= maxBids
                          ? `<span class="status-pill status--pending">Bid Cap Full</span>`
                          : `<button class="btn-sm-primary" data-ws-apply-job="${esc(j.id)}">Apply Free (0 Connects)</button>`
                      }
                    </div>
                  </article>`;
                })
                .join("")}
            </div>`
          : `<div class="empty-state">
               <p style="margin:0 0 12px;">No jobs match your filters right now.</p>
               <button class="btn-sm-secondary" data-ws-reset-job-filters>Clear filters</button>
             </div>`
      }
    `;
  }

  /* ======================================================================
     2. PROPOSAL SYSTEM (Apply, Bids, Negotiate Terms, Accept / Reject)
     ====================================================================== */
  function renderProposals(ctx) {
    const { data, esc, roleMode } = ctx;
    const w = data.workshop;
    const props = w.proposals || [];
    const totalBidInr = props.filter((p) => p.status !== "Rejected" && p.status !== "Withdrawn").reduce((s, p) => s + (Number(p.bidInr) || 0), 0);
    const savedVsUpwork = feeSavingsSummary(totalBidInr, ctx).upworkCut;
    const acceptedCount = props.filter((p) => p.status === "Accepted").length;
    const winPct = props.length ? Math.round((acceptedCount / props.length) * 100) : 0;

    return `
      <div class="beat-banner">
        <div><strong>Pipeline Value: ${inr(totalBidInr, ctx)}</strong> · Win Rate: <strong>${winPct}%</strong> · Commission Saved vs Upwork (15% + Connects): <strong>${savedVsUpwork}</strong></div>
        <button class="btn-sm-secondary" data-nav="jobs">Browse open jobs</button>
      </div>

      <div class="filter-bar">
        <div style="font-size:.86rem;color:var(--text-secondary);">
          ${props.length} proposal${props.length === 1 ? "" : "s"} · Accept converts straight into an active Project + Escrow Contract
        </div>
      </div>

      ${
        props.length
          ? `<div class="panel" style="padding:8px 16px;">
              <div class="table-wrap">
                <table class="studio-table">
                  <thead>
                    <tr>
                      <th>Job &amp; Applicant</th>
                      <th>Bid &amp; Timeline</th>
                      <th>Cover Letter &amp; Terms</th>
                      <th>Status</th>
                      <th style="text-align:right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${props
                      .map((p) => {
                        const job = (w.jobs || []).find((j) => j.id === p.jobId) || { title: "Client Project", companyName: "Client" };
                        const pill =
                          p.status === "Accepted"
                            ? "status--approved"
                            : p.status === "Rejected" || p.status === "Withdrawn"
                            ? "status--changes"
                            : p.status === "Shortlisted"
                            ? "status--active"
                            : "status--pending";
                        const openForActions = p.status !== "Accepted" && p.status !== "Rejected" && p.status !== "Withdrawn";
                        return `
                        <tr>
                          <td>
                            <div style="font-weight:600">${esc(job.title)}</div>
                            <div style="font-size:.74rem;color:var(--text-muted)">${esc(p.freelancerName)} · ${esc(job.companyName)}</div>
                          </td>
                          <td>
                            <strong>${inr(p.bidInr, ctx)}</strong>
                            <div style="font-size:.73rem;color:var(--text-muted)">${p.deliveryDays} days · ${ctx.planInfo && ctx.planInfo.isPro ? "0% Pro fee" : "5% Starter fee"}</div>
                          </td>
                          <td style="max-width:300px;">
                            <div style="font-size:.8rem;color:var(--text-secondary)">${esc(p.coverLetter)}</div>
                            ${p.milestonesPlan ? `<div style="font-size:.72rem;color:var(--text-muted);margin-top:4px;">Milestones: ${esc(p.milestonesPlan)}</div>` : ""}
                            ${p.termsNotes ? `<div style="font-size:.72rem;color:var(--accent-amber);margin-top:4px;">Terms: ${esc(p.termsNotes)}</div>` : ""}
                            ${ctx.safeUrl(p.introVideoUrl) ? `<a class="text-link text-link--sm" style="display:inline-block;margin-top:4px;" href="${esc(ctx.safeUrl(p.introVideoUrl))}" target="_blank" rel="noopener">▶ Watch 30s Intro Reel</a>` : ""}
                          </td>
                          <td><span class="status-pill ${pill}">${esc(p.status)}</span></td>
                          <td>
                            <div class="row-actions">
                              <button class="btn-sm-secondary" data-ws-interview="${esc(p.id)}">Chat</button>
                              ${openForActions ? `<button class="btn-sm-secondary" data-ws-negotiate="${esc(p.id)}">Negotiate</button>` : ""}
                              ${
                                openForActions
                                  ? `<button class="btn-sm-success" data-ws-prop-status="${esc(p.id)}:Accepted">Accept &amp; Hire</button>
                                     <button class="btn-sm-secondary" data-ws-prop-status="${esc(p.id)}:Withdrawn">Withdraw</button>
                                     <button class="btn-sm-danger" data-ws-prop-status="${esc(p.id)}:Rejected">Reject</button>`
                                  : ""
                              }
                            </div>
                          </td>
                        </tr>`;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>
            </div>`
          : `<div class="empty-state">
               <p style="margin:0 0 12px;">No proposals submitted yet.</p>
               <button class="btn-sm-primary" data-nav="jobs">Find a job to apply</button>
             </div>`
      }
    `;
  }

  /* ======================================================================
     3. TALENT & SERVICE MARKETPLACE (Packages, Add-ons, Hire, Portfolios)
     ====================================================================== */
  function renderTalentAndServices(ctx) {
    const { data, esc, searchQuery } = ctx;
    const w = data.workshop;
    const q = searchQuery.trim().toLowerCase();

    const services = (w.services || []).filter((s) => {
      if (!q) return true;
      return s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.freelancerName.toLowerCase().includes(q);
    });

    const talent = (w.talent || []).filter((t) => {
      if ((w.blockedLabels || []).includes(t.fullName)) return false;
      if (!matchesNiche(UI.niche, t.niche || t.headline, t.skills)) return false;
      if (UI.talentVerifiedOnly && !t.verifiedBadge) return false;
      if (UI.talentAvailableOnly && t.availability === "Busy") return false;
      if (!q) return true;
      return (
        t.fullName.toLowerCase().includes(q) ||
        t.headline.toLowerCase().includes(q) ||
        (t.skills || []).some((sk) => sk.toLowerCase().includes(q))
      );
    });

    return `
      <div class="filter-bar">
        <div class="subtabs" style="margin-bottom:0;">
          <button class="subtab ${UI.talentSubTab === "services" ? "is-active" : ""}" data-ws-talent-tab="services">Service Packages (${services.length})</button>
          <button class="subtab ${UI.talentSubTab === "freelancers" ? "is-active" : ""}" data-ws-talent-tab="freelancers">Hire Freelancers (${talent.length})</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${UI.talentSubTab === "freelancers" ? `<button class="filter-pill ${UI.talentAvailableOnly ? "is-active" : ""}" data-ws-talent-avail>● Available Now</button><button class="filter-pill ${UI.talentVerifiedOnly ? "is-active" : ""}" data-ws-talent-verified>✓ Verified Only</button>` : ""}
          <button class="btn-sm-secondary" data-ws-modal="post-job">Post a job</button>
          <button class="btn-sm-primary" data-ws-modal="new-service">+ List a service</button>
        </div>
      </div>

      ${UI.talentSubTab === "freelancers" ? renderNicheStrip(UI.niche) : ""}

      ${
        UI.talentSubTab === "services"
          ? services.length
            ? `<div class="card-grid" style="grid-template-columns:repeat(auto-fill,minmax(350px,1fr));">
                ${services
                  .map((s) => {
                    const tierKey = UI.selectedServiceTiers[s.id] || "standard";
                    const pkgs = s.packages || {};
                    const activePkg = pkgs[tierKey] || pkgs.basic || { priceInr: 15000, days: 5, deliverables: "" };
                    const chosenAddons = UI.selectedServiceAddons[s.id] || [];
                    const addonSum = (s.addons || []).filter((a) => chosenAddons.includes(a.id)).reduce((sum, a) => sum + a.priceInr, 0);
                    const totalInr = (Number(activePkg.priceInr) || 0) + addonSum;

                    return `
                    <article class="project-card" style="cursor:default;">
                      <div class="card-head-row">
                        <div>
                          <div class="card-eyebrow">${esc(s.freelancerName)} · ${esc(s.category)}</div>
                          <h3 class="card-title">${esc(s.title)}</h3>
                        </div>
                        ${ctx.safeUrl(s.sampleUrl) ? `<a class="btn-sm-secondary" href="${esc(ctx.safeUrl(s.sampleUrl))}" target="_blank" rel="noopener">Sample</a>` : ""}
                      </div>
                      <p class="card-desc">${esc(s.summary)}</p>

                      <div class="tier-grid">
                        ${["basic", "standard", "premium"]
                          .filter((k) => pkgs[k])
                          .map(
                            (k) => `
                          <button type="button" class="tier-box ${tierKey === k ? "is-selected" : ""}" data-ws-tier="${esc(s.id)}:${k}">
                            <span>${esc(pkgs[k].label || k)}</span>
                            <strong>${inr(pkgs[k].priceInr, ctx)}</strong>
                            <small>${pkgs[k].days} days</small>
                          </button>`
                          )
                          .join("")}
                      </div>

                      <div style="font-size:.79rem;color:var(--text-secondary);padding:10px;border-radius:10px;background:var(--surface);border:1px solid var(--border);">
                        <strong>Includes:</strong> ${esc(activePkg.deliverables)}
                      </div>

                      ${
                        (s.addons || []).length
                          ? `<div style="display:flex;flex-direction:column;gap:5px;">
                               <span style="font-size:.72rem;color:var(--text-muted);font-weight:600;">Optional Add-ons</span>
                               ${s.addons
                                 .map(
                                   (a) => `
                                 <label style="display:flex;align-items:center;justify-content:space-between;font-size:.78rem;cursor:pointer;">
                                   <span><input type="checkbox" ${chosenAddons.includes(a.id) ? "checked" : ""} data-ws-addon="${esc(s.id)}:${esc(a.id)}" /> ${esc(a.name)}</span>
                                   <strong>+${inr(a.priceInr, ctx)}</strong>
                                 </label>`
                                 )
                                 .join("")}
                             </div>`
                          : ""
                      }

                      <div class="card-meta-row">
                        <div><span>Total (${activePkg.days}d)</span><br/><strong style="font-size:1rem;">${inr(totalInr, ctx)}</strong></div>
                        <button type="button" class="btn-sm-primary" data-ws-order-service="${esc(s.id)}:${tierKey}:${totalInr}">Book package</button>
                      </div>
                    </article>`;
                  })
                  .join("")}
              </div>`
            : `<div class="empty-state">No service packages match your search.</div>`
          : talent.length
          ? `<div class="card-grid">
              ${talent
                .map(
                  (t) => `
                <article class="client-card">
                  <div style="display:flex;align-items:center;gap:12px;">
                    <span class="avatar">${ctx.initials(t.fullName)}</span>
                    <div style="min-width:0;flex:1;">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <strong style="font-size:.96rem">${esc(t.fullName)}</strong>
                        ${t.verifiedBadge ? `<span class="verified-chip">✓ Verified</span>` : ""}
                      </div>
                      <div style="font-size:.78rem;color:var(--text-secondary)">${esc(t.headline)}</div>
                    </div>
                  </div>
                  <p class="card-desc">${esc(t.bio || "Experienced specialist available for client projects.")}</p>
                  <div class="tag-row">${(t.skills || []).map((sk) => `<span class="skill-tag">${esc(sk)}</span>`).join("")}</div>
                  <div class="trust-row">
                    <span class="availability-dot">${esc(t.availability || "Available Now")}</span>
                    <span class="trust-chip trust-chip--emerald">0% Direct Invite Fee</span>
                    <span class="trust-chip">Replies ${esc(t.responseTime || "~1 hr")}</span>
                    ${t.languages && t.languages.length ? `<span class="trust-chip">${esc(t.languages.slice(0, 2).join(" · "))}</span>` : ""}
                    ${ctx.safeUrl(t.introVideoUrl) ? `<a class="trust-chip trust-chip--amber" href="${esc(ctx.safeUrl(t.introVideoUrl))}" target="_blank" rel="noopener">▶ 30s Intro</a>` : ""}
                  </div>
                  <div class="client-stats">
                    <div><span>Hourly Rate</span><strong>${inr(t.hourlyRateInr, ctx)}/hr</strong></div>
                    <div><span>Rating · Projects</span><strong>${t.rating} ★ (${t.completedProjects})</strong></div>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="btn-sm-primary" style="flex:1;justify-content:center;" data-ws-invite-job="${esc(t.id)}">Invite to Job</button>
                    <button class="btn-sm-secondary" data-ws-hire="${esc(t.id)}">Chat</button>
                    <button class="btn-sm-secondary" data-ws-shortlist="${esc(t.id)}">${t.shortlisted ? "★ Shortlisted" : "☆ Shortlist"}</button>
                    <button class="btn-sm-secondary" data-ws-view-talent="${esc(t.id)}">Portfolio</button>
                    <button class="btn-sm-secondary" data-ws-share-talent="${esc(t.id)}" title="Copy public showcase URL">Share Bio</button>
                  </div>
                </article>`
                )
                .join("")}
            </div>`
          : `<div class="empty-state">No freelancers match your search.</div>`
      }
    `;
  }

  /* ======================================================================
     4. REAL-TIME 1-TO-1 MESSAGING SYSTEM (Files, Unread, Report/Block)
     ====================================================================== */
  function renderMessages(ctx) {
    const { data, esc } = ctx;
    const w = data.workshop;
    const threads = (w.directThreads || []).filter((t) => !(w.blockedLabels || []).includes(t.partnerName));
    if (!UI.activeThreadId && threads[0]) UI.activeThreadId = threads[0].id;
    const active = threads.find((t) => t.id === UI.activeThreadId) || threads[0] || null;

    if (active && active.unread > 0) {
      active.unread = 0;
      ctx.saveData();
    }

    return `
      <div class="msg-layout">
        <aside class="msg-threads">
          <div style="font-size:.74rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);padding:4px 8px 6px;">Conversations (${threads.length})</div>
          ${
            threads.length
              ? threads
                  .map(
                    (t) => `
                  <button class="msg-thread-btn ${active && active.id === t.id ? "is-active" : ""}" data-ws-thread="${esc(t.id)}">
                    <span class="avatar" style="width:34px;height:34px;font-size:.74rem;">${ctx.initials(t.partnerName)}</span>
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:600;font-size:.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.partnerName)}</div>
                      <div style="font-size:.71rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.contextLabel)}</div>
                    </div>
                    ${t.unread ? `<span class="nav-badge">${t.unread}</span>` : ""}
                  </button>`
                  )
                  .join("")
              : `<div style="padding:16px;font-size:.8rem;color:var(--text-muted);">Start a chat from Clients or Hire Freelancers.</div>`
          }
        </aside>

        <section class="msg-window">
          ${
            active
              ? `<div class="msg-win-head">
                   <div>
                     <strong style="font-size:.95rem">${esc(active.partnerName)}</strong>
                     <div style="font-size:.74rem;color:var(--text-muted)">${esc(active.partnerCompany)} · ${esc(active.contextLabel)}</div>
                   </div>
                   <div style="display:flex;gap:8px;">
                     <button type="button" class="btn-sm-secondary" data-ws-report="${esc(active.partnerName)}">Report user</button>
                     <button type="button" class="btn-sm-danger" data-ws-block="${esc(active.partnerName)}">Block</button>
                   </div>
                 </div>
                 <div class="msg-win-body">
                   ${active.messages
                     .map(
                       (m) => `
                     <div class="chat-bubble chat-bubble--${m.from === "me" ? "freelancer" : "client"}">
                       <div class="chat-meta"><span>${esc(m.sender)}</span><span>${esc(m.time)}</span></div>
                       <div>${esc(m.body)}</div>
                       ${m.attachmentName ? `<div style="margin-top:6px;font-size:.73rem;opacity:.88;">📎 ${m.attachmentUrl && ctx.safeUrl(m.attachmentUrl) ? `<a href="${esc(ctx.safeUrl(m.attachmentUrl))}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(m.attachmentName)}</a>` : esc(m.attachmentName)}</div>` : ""}
                     </div>`
                     )
                     .join("")}
                 </div>
                 <form class="msg-win-foot" id="dmComposeForm" data-thread-id="${esc(active.id)}">
                   <label class="btn-sm-secondary" style="cursor:pointer;" title="Attach file">
                     📎 File <input type="file" id="dmAttachInput" hidden />
                   </label>
                   <span id="dmAttachLabel" style="font-size:.72rem;color:var(--text-muted);"></span>
                   <input class="modal-input" name="body" placeholder="Write a message…" style="flex:1;min-width:160px;" required />
                   <button type="submit" class="btn-sm-primary">Send</button>
                 </form>`
              : `<div class="empty-state" style="margin:auto;border:0;">Select or start a conversation to message in real time.</div>`
          }
        </section>
      </div>
    `;
  }

  /* ======================================================================
     5. PROFILE, PORTFOLIO, REVIEWS & TRUST/SAFETY
     ====================================================================== */
  function renderProfileHub(ctx) {
    const { data, esc } = ctx;
    const w = data.workshop;
    const p = w.profile || window.WORKSHOP_SEED.profile;
    const reviews = w.reviews || [];
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "5.0";

    return `
      <div class="subtabs">
        <button class="subtab ${UI.profileSubTab === "profile" ? "is-active" : ""}" data-ws-prof-tab="profile">My Profile &amp; Skills</button>
        <button class="subtab ${UI.profileSubTab === "portfolio" ? "is-active" : ""}" data-ws-prof-tab="portfolio">Portfolio Gallery (${(w.portfolio || []).length})</button>
        <button class="subtab ${UI.profileSubTab === "reviews" ? "is-active" : ""}" data-ws-prof-tab="reviews">Reviews &amp; Ratings (${reviews.length})</button>
        <button class="subtab ${UI.profileSubTab === "safety" ? "is-active" : ""}" data-ws-prof-tab="safety">Trust, Disputes &amp; Safety</button>
      </div>

      ${
        UI.profileSubTab === "profile"
          ? `<div class="settings-grid">
               <div class="panel">
                 <div class="panel-head"><div><h2 class="panel-title">Freelancer &amp; Company Profile</h2><p class="panel-sub">${p.verifiedBadge ? "✓ Verified Account" : "Standard Account"} · ${avg} ★ rating</p></div></div>
                 <form class="modal-form" id="wsProfileForm">
                   <div class="modal-grid-2">
                     <div class="field"><label class="field-label">Full name</label><input class="modal-input" name="fullName" value="${esc(p.fullName)}" required /></div>
                     <div class="field"><label class="field-label">Primary role</label>
                       <select class="modal-select" name="role">
                         <option value="freelancer" ${p.role === "freelancer" ? "selected" : ""}>Freelancer</option>
                         <option value="client" ${p.role === "client" ? "selected" : ""}>Client / Hirer</option>
                       </select>
                     </div>
                   </div>
                   <div class="field"><label class="field-label">Headline</label><input class="modal-input" name="headline" value="${esc(p.headline)}" /></div>
                   <div class="modal-grid-2">
                     <div class="field"><label class="field-label">Specialist niche</label>
                       <select class="modal-select" name="niche">
                         ${NICHES.filter((n) => n.id !== "All").map((n) => `<option value="${esc(n.id)}" ${(p.niche || "Web & Portals") === n.id ? "selected" : ""}>${esc(n.label)}</option>`).join("")}
                       </select>
                     </div>
                     <div class="field"><label class="field-label">Response time</label><input class="modal-input" name="responseTime" value="${esc(p.responseTime || "~1 hr")}" placeholder="~1 hr" /></div>
                   </div>
                   <div class="field"><label class="field-label">30s Intro Reel / Video Demo URL (optional)</label><input class="modal-input" name="introVideoUrl" type="url" value="${esc(p.introVideoUrl || "")}" placeholder="https://loom.com/share/... or YouTube unlisted" /></div>
                   <div class="modal-grid-2">
                     <div class="field"><label class="field-label">Availability</label>
                       <select class="modal-select" name="availability">
                         ${["Available Now", "30+ hrs/wk", "Part-Time", "Busy"].map((av) => `<option value="${av}" ${(p.availability || "Available Now") === av ? "selected" : ""}>${av}</option>`).join("")}
                       </select>
                     </div>
                     <div class="field"><label class="field-label">Languages</label><input class="modal-input" name="languages" value="${esc((p.languages || ["English", "Hindi"]).join(", "))}" /></div>
                   </div>
                   <div class="field"><label class="field-label">Bio</label><textarea class="modal-textarea" name="bio">${esc(p.bio)}</textarea></div>
                   <div class="modal-grid-2">
                     <div class="field"><label class="field-label">Skills (comma separated)</label><input class="modal-input" name="skills" value="${esc((p.skills || []).join(", "))}" /></div>
                     <div class="field"><label class="field-label">Hourly rate (INR)</label><input class="modal-input" name="hourlyRateInr" type="number" min="100" value="${Number(p.hourlyRateInr) || 1500}" /></div>
                   </div>
                   <div class="modal-grid-2">
                     <div class="field"><label class="field-label">Experience (years)</label><input class="modal-input" name="experienceYears" type="number" min="0" max="60" value="${Number(p.experienceYears) || 1}" /></div>
                     <div class="field"><label class="field-label">Company name</label><input class="modal-input" name="companyName" value="${esc(p.companyName)}" /></div>
                   </div>
                   <label class="checkbox">
                     <input type="checkbox" name="privacyPublicProfile" ${p.privacyPublicProfile !== false ? "checked" : ""} />
                     <span class="checkbox-box"><svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.2 6.2L4.8 8.8L9.8 3.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>
                     <span class="checkbox-label">Show my profile publicly in the Hire Freelancers directory</span>
                   </label>
                   <button type="submit" class="btn-sm-primary" style="align-self:flex-start;">Save profile</button>
                 </form>
               </div>
               <div class="panel">
                 <div class="panel-head"><div><h2 class="panel-title">Profile Photo &amp; Reputation</h2><p class="panel-sub">Verified work history summary</p></div></div>
                 <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">
                   <span class="avatar" style="width:60px;height:60px;font-size:1.1rem;">${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;" />` : ctx.initials(p.fullName)}</span>
                   <div>
                     <label class="btn-sm-secondary" style="cursor:pointer;">Upload Photo <input type="file" id="wsAvatarInput" accept="image/*" hidden /></label>
                     <div style="font-size:.72rem;color:var(--text-muted);margin-top:6px;">PNG/JPG up to 1MB</div>
                   </div>
                 </div>
                 <div class="client-stats" style="margin-bottom:14px;">
                   <div><span>Average Rating</span><strong>${avg} ★</strong></div>
                   <div><span>Completed Projects</span><strong>${data.projects.filter((pr) => pr.status === "Completed").length}</strong></div>
                 </div>
                 <div class="tag-row" style="margin-bottom:14px;">${(p.skills || []).map((sk) => `<span class="skill-tag">${esc(sk)}</span>`).join("")}</div>
                 <div class="invite-box">
                   <strong style="font-size:.84rem;">0% Fee Public Showcase &amp; Client Invite</strong>
                   <span style="font-size:.76rem;color:var(--text-secondary);">Share your Verified Profile, 30s Intro &amp; Service Packages anywhere with <strong>0% commission</strong> (vs Upwork's 5% Direct Contract fee).</span>
                   <div style="display:flex;gap:8px;flex-wrap:wrap;">
                     <button type="button" class="btn-sm-secondary" data-ws-copy-invite="${esc(p.id)}">Copy Bio Link</button>
                     <a class="btn-sm-primary" href="?talent=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">Preview Showcase →</a>
                   </div>
                 </div>
               </div>
             </div>`
          : UI.profileSubTab === "portfolio"
          ? `<div class="filter-bar">
               <div style="font-size:.86rem;color:var(--text-secondary)">Showcase verified samples for clients</div>
               <button class="btn-sm-primary" data-ws-modal="new-portfolio">+ Add portfolio item</button>
             </div>
             <div class="portfolio-grid">
               ${(w.portfolio || [])
                 .map(
                   (pf) => `
                 <article class="portfolio-tile">
                   <div class="portfolio-thumb">${pf.imageUrl ? `<img src="${esc(pf.imageUrl)}" alt="" />` : `<span style="font-size:.78rem;color:var(--text-muted)">Portfolio Sample</span>`}</div>
                   <div style="padding:14px;">
                     <div class="card-eyebrow">${esc(pf.category)}</div>
                     <strong style="font-size:.92rem;display:block;margin-bottom:4px;">${esc(pf.title)}</strong>
                     <p style="margin:0 0 10px;font-size:.77rem;color:var(--text-secondary);">${esc(pf.summary)}</p>
                     ${ctx.safeUrl(pf.projectUrl) ? `<a class="btn-sm-secondary" href="${esc(ctx.safeUrl(pf.projectUrl))}" target="_blank" rel="noopener">Open link</a>` : ""}
                   </div>
                 </article>`
                 )
                 .join("")}
             </div>`
          : UI.profileSubTab === "reviews"
          ? `<div class="filter-bar">
               <div style="font-size:.86rem;color:var(--text-secondary)">Two-way verified reviews (${avg} ★ average)</div>
               <button class="btn-sm-primary" data-ws-modal="new-review">+ Leave a review</button>
             </div>
             <div class="card-grid">
               ${reviews
                 .map(
                   (r) => `
                 <article class="project-card" style="cursor:default;">
                   <div class="card-head-row">
                     <div>
                       <div class="card-eyebrow">${r.reviewerRole === "client" ? "Client → Freelancer" : "Freelancer → Client"}</div>
                       <h3 class="card-title">${esc(r.projectTitle)}</h3>
                     </div>
                     ${renderStars(r.rating)}
                   </div>
                   <p class="card-desc" style="-webkit-line-clamp:4;">"${esc(r.comment)}"</p>
                   <div class="card-meta-row">
                     <span>By ${esc(r.reviewerName)} for ${esc(r.revieweeName)}</span>
                     ${r.verified ? `<span class="verified-chip">✓ Verified</span>` : ""}
                   </div>
                 </article>`
                 )
                 .join("")}
             </div>`
          : `<div class="settings-grid">
               <div class="panel">
                 <div class="panel-head"><div><h2 class="panel-title">Report User, Fraud or Dispute</h2><p class="panel-sub">Safety team reviews every report</p></div></div>
                 <form class="modal-form" id="wsSafetyForm">
                   <div class="field"><label class="field-label">Report type</label>
                     <select class="modal-select" name="kind">
                       <option value="report_user">Report abusive/spam user</option>
                       <option value="fraud">Report suspected fraud / scam</option>
                       <option value="dispute">Open project/payment dispute</option>
                     </select>
                   </div>
                   <div class="field"><label class="field-label">User email, name, or project</label><input class="modal-input" name="targetLabel" placeholder="e.g. client@example.com" required /></div>
                   <div class="field"><label class="field-label">Details</label><textarea class="modal-textarea" name="reason" placeholder="Describe what happened clearly…" required></textarea></div>
                   <button type="submit" class="btn-sm-danger" style="align-self:flex-start;">Submit safety report</button>
                 </form>
               </div>
               <div class="panel">
                 <div class="panel-head"><div><h2 class="panel-title">Verification, Blocked Users &amp; Cases</h2><p class="panel-sub">Account trust status</p></div></div>
                 <div class="info-strip" style="margin-bottom:14px;">
                   <strong>Email Verified:</strong> ${ctx.isCloud ? "Verified via Supabase Auth ✓" : "Demo session"}<br/>
                   <strong>Blocked Users:</strong> ${(w.blockedLabels || []).length ? esc(w.blockedLabels.join(", ")) : "None"}
                 </div>
                 ${
                   (w.reports || []).length
                     ? w.reports
                         .map(
                           (rep) => `
                       <div class="action-item" style="margin-bottom:8px;">
                         <div class="action-item-info">
                           <strong>${esc(rep.targetLabel)} (${esc(rep.kind)})</strong>
                           <span>${esc(rep.reason)}</span>
                         </div>
                         <span class="status-pill status--pending">${esc(rep.status)}</span>
                       </div>`
                         )
                         .join("")
                     : `<div class="empty-state" style="padding:22px;">No open disputes or safety reports.</div>`
                 }
               </div>
             </div>`
      }
    `;
  }

  /* ======================================================================
     6. SUPPORT & HELP CENTRE
     ====================================================================== */
  function renderSupport(ctx) {
    const { data, esc } = ctx;
    const w = data.workshop;
    const faqs = [
      ["How do clients open their portal?", "Go to Clients, click Copy Link on any client card, and share the URL. Your client views milestones, files, and invoices without creating a password."],
      ["How do I accept UPI and Cards?", "Open Settings -> Payments & Tax to set your UPI ID and Razorpay payment link, or upgrade plans using our live Razorpay Card + UPI Checkout."],
      ["Can I issue a refund or cancel a transaction?", "Yes — open Invoices -> Payment History & Transactions, and click Refund or Cancel next to any completed/pending payment."],
      ["How is my data protected?", "Every studio uses Supabase Row Level Security (RLS), verified real email login, and plan-spoof database triggers."]
    ];

    return `
      <div class="settings-grid">
        <div class="panel">
          <div class="panel-head"><div><h2 class="panel-title">Contact Support &amp; Bug Reports</h2><p class="panel-sub">Report a technical issue or ask billing questions</p></div></div>
          <form class="modal-form" id="wsSupportForm">
            <div class="field"><label class="field-label">Topic</label>
              <select class="modal-select" name="category">
                <option value="help">General help question</option>
                <option value="bug">Report a technical issue</option>
                <option value="billing">Billing &amp; Razorpay support</option>
              </select>
            </div>
            <div class="field"><label class="field-label">Subject</label><input class="modal-input" name="subject" placeholder="Briefly describe your issue" required /></div>
            <div class="field"><label class="field-label">Message</label><textarea class="modal-textarea" name="message" placeholder="Steps to reproduce or details…" required></textarea></div>
            <button type="submit" class="btn-sm-primary" style="align-self:flex-start;">Submit ticket</button>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div><h2 class="panel-title">Help Centre &amp; FAQs</h2><p class="panel-sub">Quick answers &amp; your support tickets</p></div></div>
          ${faqs.map(([q, a]) => `<details class="lp-faq-item"><summary>${esc(q)}<span>+</span></summary><p>${esc(a)}</p></details>`).join("")}
          <div class="section-label">Your Tickets</div>
          ${
            (w.supportTickets || []).length
              ? w.supportTickets
                  .map(
                    (t) => `
                  <div class="action-item" style="margin-bottom:8px;">
                    <div class="action-item-info"><strong>${esc(t.subject)}</strong><span>${esc(t.category)} · ${esc(t.createdAt)}</span></div>
                    <span class="status-pill status--active">${esc(t.status)}</span>
                  </div>`
                  )
                  .join("")
              : `<div class="empty-state" style="padding:18px;">No support tickets submitted yet.</div>`
          }
        </div>
      </div>
    `;
  }

  /* ======================================================================
     7. EXCLUSIVE FOUNDER ADMIN DASHBOARD
     ====================================================================== */
  function renderAdmin(ctx) {
    const { data, esc } = ctx;
    if (ctx.isCloud && !UI.adminData && window.VelaCloud) {
      window.VelaCloud.loadAdminSnapshot().then((snap) => {
        if (snap) {
          UI.adminData = snap;
          ctx.renderShell();
        }
      });
    }

    const ad = UI.adminData || {
      profiles: data.workshop.talent || [],
      studios: [{ id: "local", studio_name: data.settings.studioName, plan: data.settings.plan, currency: data.currency }],
      projects: data.projects,
      jobs: data.workshop.jobs || [],
      transactions: data.workshop.transactions || [],
      reports: data.workshop.reports || [],
      subscriptions: data.workshop.billingHistory || [],
      tickets: data.workshop.supportTickets || []
    };

    const gmvInr = ad.transactions.filter((t) => t.status === "Completed").reduce((s, t) => s + (Number(t.amount_inr || t.amountInr) || 0), 0);

    return `
      <section class="kpi-grid">
        <div class="kpi-card"><div class="kpi-top"><span>Total Users</span></div><div class="kpi-value">${ad.profiles.length}</div><div class="kpi-meta">${ad.studios.length} studios</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>Jobs &amp; Projects</span></div><div class="kpi-value">${ad.jobs.length + ad.projects.length}</div><div class="kpi-meta">${ad.jobs.length} jobs · ${ad.projects.length} projects</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>Platform Volume</span></div><div class="kpi-value">${inr(gmvInr, ctx)}</div><div class="kpi-meta kpi-meta--up">${ad.transactions.length} transactions</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>Open Reports &amp; Tickets</span></div><div class="kpi-value">${ad.reports.length + ad.tickets.length}</div><div class="kpi-meta">${ad.subscriptions.length} subscriptions</div></div>
      </section>

      <div class="subtabs">
        ${[
          ["overview", "Users & Verification"],
          ["content", "Jobs & Projects"],
          ["reports", "Reports & Support"],
          ["billing", "Transactions & Plans"]
        ]
          .map(([id, label]) => `<button class="subtab ${UI.adminSubTab === id ? "is-active" : ""}" data-ws-admin-tab="${id}">${label}</button>`)
          .join("")}
        ${ctx.isCloud ? `<button class="btn-sm-secondary" style="margin-left:auto;" data-ws-admin-refresh>Refresh live stats</button>` : ""}
      </div>

      ${
        UI.adminSubTab === "overview"
          ? `<div class="panel"><div class="table-wrap"><table class="studio-table">
               <thead><tr><th>User</th><th>Role</th><th>Status</th><th style="text-align:right">Admin Action</th></tr></thead>
               <tbody>${ad.profiles
                 .map(
                   (u) => `
                 <tr>
                   <td><strong>${esc(u.full_name || u.fullName)}</strong><div style="font-size:.73rem;color:var(--text-muted)">${esc(u.email || u.headline || "")}</div></td>
                   <td>${esc(u.role || "freelancer")}</td>
                   <td><span class="status-pill ${u.is_blocked ? "status--overdue" : u.verified_badge || u.verifiedBadge ? "status--approved" : "status--pending"}">${u.is_blocked ? "Blocked" : u.verified_badge || u.verifiedBadge ? "Verified" : "Standard"}</span></td>
                   <td><div class="row-actions">
                     <button class="btn-sm-success" data-ws-admin-verify="${esc(u.id)}:${!(u.verified_badge || u.verifiedBadge)}">${u.verified_badge || u.verifiedBadge ? "Unverify" : "Verify"}</button>
                     <button class="btn-sm-danger" data-ws-admin-block="${esc(u.id)}:${!u.is_blocked}">${u.is_blocked ? "Unblock" : "Block"}</button>
                   </div></td>
                 </tr>`
                 )
                 .join("")}</tbody></table></div></div>`
          : UI.adminSubTab === "content"
          ? `<div class="panel"><div class="table-wrap"><table class="studio-table">
               <thead><tr><th>Marketplace Job</th><th>Client</th><th>Budget</th><th>Status</th></tr></thead>
               <tbody>${ad.jobs
                 .map(
                   (j) => `
                 <tr>
                   <td><strong>${esc(j.title)}</strong></td>
                   <td>${esc(j.company_name || j.companyName)}</td>
                   <td>${inr(j.budget_inr || j.budgetInr, ctx)}</td>
                   <td><span class="status-pill status--active">${esc(j.status)}</span></td>
                 </tr>`
                 )
                 .join("")}</tbody></table></div></div>`
          : UI.adminSubTab === "reports"
          ? `<div class="panel"><div class="table-wrap"><table class="studio-table">
               <thead><tr><th>Type / Target</th><th>Reason</th><th>Status</th><th style="text-align:right">Resolve</th></tr></thead>
               <tbody>${
                 ad.reports.length || ad.tickets.length
                   ? [
                       ...ad.reports.map(
                         (r) => `
                       <tr>
                         <td><strong>${esc(r.kind)}</strong> · ${esc(r.target_label || r.targetLabel)}</td>
                         <td>${esc(r.reason)}</td>
                         <td><span class="status-pill status--pending">${esc(r.status)}</span></td>
                         <td style="text-align:right"><button class="btn-sm-success" data-ws-admin-resolve="report:${esc(r.id)}">Mark Resolved</button></td>
                       </tr>`
                       ),
                       ...ad.tickets.map(
                         (t) => `
                       <tr>
                         <td><strong>Ticket (${esc(t.category)})</strong> · ${esc(t.subject)}</td>
                         <td>${esc(t.message)}</td>
                         <td><span class="status-pill status--active">${esc(t.status)}</span></td>
                         <td style="text-align:right"><button class="btn-sm-success" data-ws-admin-resolve="ticket:${esc(t.id)}">Close Ticket</button></td>
                       </tr>`
                       )
                     ].join("")
                   : `<tr><td colspan="4" style="text-align:center;padding:28px;color:var(--text-muted)">Zero open reports or tickets.</td></tr>`
               }</tbody></table></div></div>`
          : `<div class="panel"><div class="table-wrap"><table class="studio-table">
               <thead><tr><th>Studio / Ref</th><th>Kind</th><th>Amount</th><th>Plan / Status</th></tr></thead>
               <tbody>
                 ${ad.studios
                   .map(
                     (st) => `
                   <tr>
                     <td><strong>${esc(st.studio_name)}</strong></td>
                     <td>Studio Plan</td>
                     <td>${esc(st.currency || "INR")}</td>
                     <td>
                       <select class="task-status-select" data-ws-admin-plan="${esc(st.id)}">
                         <option value="starter" ${st.plan === "starter" ? "selected" : ""}>Starter</option>
                         <option value="pro" ${st.plan === "pro" ? "selected" : ""}>Pro</option>
                         <option value="agency" ${st.plan === "agency" ? "selected" : ""}>Agency</option>
                       </select>
                     </td>
                   </tr>`
                   )
                   .join("")}
               </tbody></table></div></div>`
      }
    `;
  }

  /* ======================================================================
     8. NOTIFICATION POPOVER & MODALS
     ====================================================================== */
  function renderNotificationBell(ctx) {
    const w = ctx.data.workshop;
    const list = w.notifications || [];
    const unread = list.filter((n) => !n.isRead).length;
    return `
      <div class="notif-wrap">
        <button type="button" class="notif-btn" id="wsNotifToggle" aria-label="Notifications">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8ZM13.7 20a2 2 0 0 1-3.4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          ${unread ? `<span class="notif-count">${unread}</span>` : ""}
        </button>
        ${
          UI.notifOpen
            ? `<div class="notif-popover">
                 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                   <strong style="font-size:.88rem;">Notifications</strong>
                   <button type="button" class="text-link text-link--sm" data-ws-read-notifs>Mark all read</button>
                 </div>
                 ${
                   list.length
                     ? list
                         .map(
                           (n) => `
                       <div class="notif-item ${n.isRead ? "" : "is-unread"}" data-ws-open-notif="${ctx.esc(n.id)}:${ctx.esc(n.linkTab)}">
                         <strong>${ctx.esc(n.title)}</strong>
                         <span>${ctx.esc(n.body)} · ${ctx.esc(n.time)}</span>
                       </div>`
                         )
                         .join("")
                     : `<div style="font-size:.8rem;color:var(--text-muted);padding:12px 0;">All caught up!</div>`
                 }
               </div>`
            : ""
        }
      </div>
    `;
  }

  function unreadMessageCount(ctx) {
    return (ctx.data.workshop.directThreads || []).reduce((s, t) => s + (Number(t.unread) || 0), 0);
  }

  function unreadNotifCount(ctx) {
    return (ctx.data.workshop.notifications || []).filter((n) => !n.isRead).length;
  }

  function openWorkshopModal(type, arg, ctx) {
    const { data, esc, showModal, closeModal, toast, saveData, renderShell, isCloud } = ctx;
    const w = data.workshop;

    if (type === "post-job") {
      const JOB_TEMPLATES = {
        reels: {
          title: "8 Retention-Edited Instagram Launch Reels",
          category: "Video & Motion",
          pricingType: "fixed",
          budgetInr: 22000,
          skills: "Reels, Premiere Pro, After Effects, Captions",
          description: "Need 8 high-retention 30-45s launch Reels with hook motion graphics, clean SFX, and bold animated subtitles. Raw clips provided inside Vela Workshop portal."
        },
        brand: {
          title: "Complete D2C Brand Identity & Packaging Design",
          category: "Branding",
          pricingType: "fixed",
          budgetInr: 32000,
          skills: "Branding, Packaging, Figma, Logo Design",
          description: "Looking for a modern visual identity: primary + icon logo, brand typography/colors, 2 packaging dielines, and social launch kit with 2 revision rounds."
        },
        saas: {
          title: "SaaS Landing Page & Client Portal UI",
          category: "Web Design",
          pricingType: "fixed",
          budgetInr: 45000,
          skills: "UI/UX Design, React, Next.js, Tailwind",
          description: "Design and build a fast dark/light responsive marketing site + interactive pricing calculator and authentication screens. Clean handover via GitHub."
        }
      };
      showModal(`
        <div class="modal-head"><div><div class="card-eyebrow">0% Client Marketplace Fee · Anti-Spam Cap</div><h2>Post a New Job</h2></div><button class="modal-close" data-close-modal>✕</button></div>
        <form class="modal-form" id="wsPostJobForm">
          <div>
            <span class="field-label" style="display:block;margin-bottom:6px;">⚡ 1-Tap Brief Templates (optional)</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="filter-pill" data-job-tpl="reels">🎬 8 Launch Reels (₹22k)</button>
              <button type="button" class="filter-pill" data-job-tpl="brand">🎨 Brand &amp; Packaging (₹32k)</button>
              <button type="button" class="filter-pill" data-job-tpl="saas">🌐 SaaS Website (₹45k)</button>
            </div>
          </div>
          <div class="field"><label class="field-label">Job title</label><input class="modal-input" name="title" placeholder="e.g. Redesign our SaaS website" required /></div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Category</label>
              <select class="modal-select" name="category"><option>Web Design</option><option>Branding</option><option>Video &amp; Motion</option><option>Development</option></select>
            </div>
            <div class="field"><label class="field-label">Experience level</label>
              <select class="modal-select" name="experienceLevel"><option>Beginner</option><option selected>Intermediate</option><option>Expert</option></select>
            </div>
          </div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Pricing type</label>
              <select class="modal-select" name="pricingType"><option value="fixed">Fixed Price (INR)</option><option value="hourly">Hourly Rate (INR/hr)</option></select>
            </div>
            <div class="field"><label class="field-label">Budget (INR ₹)</label><input class="modal-input" name="budgetInr" type="number" min="500" value="35000" required /></div>
          </div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Skills required (comma separated)</label><input class="modal-input" name="skills" value="UI/UX Design, Figma" /></div>
            <div class="field"><label class="field-label">Anti-Spam Max Bids Cap</label>
              <select class="modal-select" name="maxBids"><option value="5">Max 5 quality bids</option><option value="10" selected>Max 10 quality bids</option><option value="15">Max 15 quality bids</option></select>
            </div>
          </div>
          <div class="field"><label class="field-label">Project details</label><textarea class="modal-textarea" name="description" required></textarea></div>
          <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Publish job</button></div>
        </form>
      `);
      const pjForm = document.getElementById("wsPostJobForm");
      pjForm.querySelectorAll("[data-job-tpl]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const tpl = JOB_TEMPLATES[btn.dataset.jobTpl];
          if (!tpl) return;
          pjForm.title.value = tpl.title;
          pjForm.category.value = tpl.category;
          pjForm.pricingType.value = tpl.pricingType;
          pjForm.budgetInr.value = tpl.budgetInr;
          pjForm.skills.value = tpl.skills;
          pjForm.description.value = tpl.description;
          pjForm.querySelectorAll("[data-job-tpl]").forEach((b) => b.classList.toggle("is-active", b === btn));
          ctx.toast("Brief template filled! Customize details or click Publish.", "info");
        })
      );
      pjForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const job = {
          id: ctx.uid("job"),
          clientId: (w.profile && w.profile.id) || "me",
          clientName: ctx.session.name,
          companyName: data.settings.studioName,
          title: f.title.value.trim(),
          category: f.category.value,
          experienceLevel: f.experienceLevel.value,
          pricingType: f.pricingType.value,
          budgetInr: Number(f.budgetInr.value) || 15000,
          maxBids: Number(f.maxBids.value) || 10,
          clientHireRate: 100,
          verifiedPayment: true,
          skillsRequired: f.skills.value.split(",").map((s) => s.trim()).filter(Boolean),
          description: f.description.value.trim(),
          status: "Open",
          saved: false,
          createdAt: "Just now"
        };
        if (isCloud && window.VelaCloud) {
          try {
            const created = await window.VelaCloud.createJob(job);
            if (created) job.id = created.id;
            window.VelaCloud.addNotification(null, "job", "Job published", job.title, "jobs");
          } catch (err) { toast(err.message || "Could not post job", "error"); return; }
        }
        w.jobs.unshift(job);
        w.notifications.unshift({ id: ctx.uid("ntf"), kind: "job", title: "New job posted", body: job.title, linkTab: "jobs", isRead: false, time: "Just now" });
        saveData();
        closeModal();
        ctx.setActivePage("jobs");
        toast("Job posted live!", "success");
      });
    } else if (type === "apply-job") {
      const job = (w.jobs || []).find((j) => j.id === arg);
      if (!job) return;
      const defaultBid = Number(job.budgetInr) || 15000;
      const initSav = feeSavingsSummary(defaultBid, ctx);
      showModal(`
        <div class="modal-head"><div><div class="card-eyebrow">${esc(job.companyName)} · 0 Connects Required</div><h2>Apply: ${esc(job.title)}</h2></div><button class="modal-close" data-close-modal>✕</button></div>
        <form class="modal-form" id="wsApplyForm">
          <div class="savings-box" id="wsBidSavings">
            <span>You keep <strong>100% (${initSav.keep})</strong> on Vela Pro</span>
            <span>Save <strong>${initSav.upworkCut}</strong> vs Upwork (15% + Connects)</span>
          </div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Your bid (INR ₹)</label><input class="modal-input" id="wsApplyBidInput" name="bidInr" type="number" min="500" value="${defaultBid}" required /></div>
            <div class="field"><label class="field-label">Delivery (days)</label><input class="modal-input" id="wsApplyDaysInput" name="deliveryDays" type="number" min="1" value="10" required /></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span class="field-label" style="margin:0;">Cover letter</span>
            <button type="button" class="btn-sm-secondary" id="wsDraftPitchBtn">✨ Draft Winning Pitch &amp; Milestones</button>
          </div>
          <textarea class="modal-textarea" id="wsApplyCover" name="coverLetter" placeholder="Why you're the best fit + relevant experience…" required></textarea>
          <div class="field"><label class="field-label">Milestones breakdown</label><input class="modal-input" id="wsApplyMilestones" name="milestonesPlan" placeholder="1. First Draft (30%) | 2. Core Build (40%) | 3. Launch (30%)" /></div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Proposed payment terms</label><input class="modal-input" name="termsNotes" value="Escrow / UPI milestones — 0% freelancer fee on Pro" /></div>
            <div class="field"><label class="field-label">30s Intro video / reel URL</label><input class="modal-input" name="introVideoUrl" type="url" value="${esc((w.profile && w.profile.introVideoUrl) || "")}" placeholder="https://loom.com/..." /></div>
          </div>
          <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Submit free bid</button></div>
        </form>
      `);
      const bidInput = document.getElementById("wsApplyBidInput");
      const daysInput = document.getElementById("wsApplyDaysInput");
      bidInput.addEventListener("input", () => {
        const s = feeSavingsSummary(bidInput.value, ctx);
        const box = document.getElementById("wsBidSavings");
        if (box) box.innerHTML = `<span>You keep <strong>100% (${s.keep})</strong> on Vela Pro</span><span>Save <strong>${s.upworkCut}</strong> vs Upwork (15% + Connects)</span>`;
      });
      document.getElementById("wsDraftPitchBtn").addEventListener("click", () => {
        const draft = buildSmartProposalDraft(job, w.profile, bidInput.value, daysInput.value);
        document.getElementById("wsApplyCover").value = draft.cover;
        document.getElementById("wsApplyMilestones").value = draft.milestones;
        toast("Drafted tailored pitch & milestone split!", "success");
      });
      document.getElementById("wsApplyForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const prop = {
          id: ctx.uid("prop"),
          jobId: job.id,
          freelancerId: (w.profile && w.profile.id) || "usr_akshay",
          freelancerName: ctx.session.name,
          coverLetter: f.coverLetter.value.trim(),
          bidInr: Number(f.bidInr.value) || job.budgetInr,
          deliveryDays: Number(f.deliveryDays.value) || 7,
          termsNotes: f.termsNotes.value.trim(),
          milestonesPlan: f.milestonesPlan.value.trim(),
          introVideoUrl: f.introVideoUrl.value.trim(),
          status: "Submitted",
          updatedAt: "Just now"
        };
        if (isCloud && window.VelaCloud) {
          try {
            const created = await window.VelaCloud.submitProposal(prop);
            if (created) prop.id = created.id;
            if (job.clientId && /^[0-9a-f-]{36}$/i.test(job.clientId)) {
              await window.VelaCloud.addNotification(job.clientId, "proposal", "New Proposal Received", `${ctx.session.name} bid ₹${Number(prop.bidInr).toLocaleString("en-IN")} on "${job.title}"`, "proposals");
            }
          } catch (err) { toast(err.message || "Could not submit proposal", "error"); return; }
        }
        w.proposals.unshift(prop);
        w.notifications.unshift({ id: ctx.uid("ntf"), kind: "proposal", title: "Proposal submitted", body: `Applied to ${job.title}`, linkTab: "proposals", isRead: false, time: "Just now" });
        saveData();
        closeModal();
        ctx.setActivePage("proposals");
        toast("Proposal sent!", "success");
      });
    } else if (type === "new-service") {
      showModal(`
        <div class="modal-head"><h2>List a Service Package</h2><button class="modal-close" data-close-modal>✕</button></div>
        <form class="modal-form" id="wsNewServiceForm">
          <div class="field"><label class="field-label">Service title</label><input class="modal-input" name="title" placeholder="e.g. Custom Webflow / React Landing Page" required /></div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Category</label><select class="modal-select" name="category"><option>Web Design</option><option>Branding</option><option>Video &amp; Motion</option><option>Development</option></select></div>
            <div class="field"><label class="field-label">Sample link</label><input class="modal-input" name="sampleUrl" placeholder="https://..." /></div>
          </div>
          <div class="field"><label class="field-label">Summary</label><textarea class="modal-textarea" name="summary" required></textarea></div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Basic (INR ₹)</label><input class="modal-input" name="pBasic" type="number" value="12000" required /></div>
            <div class="field"><label class="field-label">Standard (INR ₹)</label><input class="modal-input" name="pStandard" type="number" value="25000" required /></div>
          </div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Premium (INR ₹)</label><input class="modal-input" name="pPremium" type="number" value="48000" required /></div>
            <div class="field"><label class="field-label">Optional add-on name</label><input class="modal-input" name="addonName" value="Express 48-hour turnaround" /></div>
          </div>
          <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Publish service</button></div>
        </form>
      `);
      document.getElementById("wsNewServiceForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const srv = {
          id: ctx.uid("srv"),
          freelancerId: (w.profile && w.profile.id) || "usr_akshay",
          freelancerName: ctx.session.name,
          title: f.title.value.trim(),
          category: f.category.value,
          summary: f.summary.value.trim(),
          sampleUrl: f.sampleUrl.value.trim(),
          packages: {
            basic: { label: "Basic", priceInr: Number(f.pBasic.value) || 12000, days: 5, deliverables: "Core starter package" },
            standard: { label: "Standard", priceInr: Number(f.pStandard.value) || 25000, days: 9, deliverables: "Full responsive package + revisions" },
            premium: { label: "Premium", priceInr: Number(f.pPremium.value) || 48000, days: 15, deliverables: "End-to-end launch + priority support" }
          },
          addons: f.addonName.value.trim() ? [{ id: ctx.uid("add"), name: f.addonName.value.trim(), priceInr: 4000 }] : []
        };
        if (isCloud && window.VelaCloud) {
          try {
            const created = await window.VelaCloud.createService(srv);
            if (created) srv.id = created.id;
          } catch (err) { toast(err.message || "Could not list service", "error"); return; }
        }
        w.services.unshift(srv);
        saveData();
        closeModal();
        renderShell();
        toast("Service package listed!", "success");
      });
    } else if (type === "new-portfolio") {
      showModal(`
        <div class="modal-head"><h2>Add Portfolio Sample</h2><button class="modal-close" data-close-modal>✕</button></div>
        <form class="modal-form" id="wsNewPfForm">
          <div class="field"><label class="field-label">Project title</label><input class="modal-input" name="title" required /></div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Category</label><input class="modal-input" name="category" value="Web Design" required /></div>
            <div class="field"><label class="field-label">Live URL (optional)</label><input class="modal-input" name="projectUrl" type="url" placeholder="https://..." /></div>
          </div>
          <div class="field"><label class="field-label">Summary</label><textarea class="modal-textarea" name="summary" required></textarea></div>
          <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Save sample</button></div>
        </form>
      `);
      document.getElementById("wsNewPfForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const item = { id: ctx.uid("pf"), ownerId: (w.profile && w.profile.id) || "me", title: f.title.value.trim(), category: f.category.value.trim(), imageUrl: "assets/hero-dark.jpg", projectUrl: f.projectUrl.value.trim(), summary: f.summary.value.trim() };
        if (isCloud && window.VelaCloud) await window.VelaCloud.addPortfolioItem(item);
        w.portfolio.unshift(item);
        saveData();
        closeModal();
        renderShell();
        toast("Portfolio item added!", "success");
      });
    } else if (type === "new-review") {
      let stars = 5;
      showModal(`
        <div class="modal-head"><h2>Leave Verified Review</h2><button class="modal-close" data-close-modal>✕</button></div>
        <form class="modal-form" id="wsNewReviewForm">
          <div class="field"><label class="field-label">Who are you reviewing?</label><input class="modal-input" name="revieweeName" placeholder="e.g. Ananya Verma / Kova Coffee" required /></div>
          <div class="modal-grid-2">
            <div class="field"><label class="field-label">Project title</label><input class="modal-input" name="projectTitle" placeholder="e.g. Packaging Design" required /></div>
            <div class="field"><label class="field-label">Your role</label><select class="modal-select" name="reviewerRole"><option value="client">Client reviewing Freelancer</option><option value="freelancer">Freelancer reviewing Client</option></select></div>
          </div>
          <div class="field">
            <label class="field-label">Star rating</label>
            <div class="star-picker" id="wsStarPicker">
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn is-lit" data-star="${n}">★</button>`).join("")}
            </div>
          </div>
          <div class="field"><label class="field-label">Review comment</label><textarea class="modal-textarea" name="comment" required></textarea></div>
          <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Publish review</button></div>
        </form>
      `);
      document.getElementById("wsStarPicker").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-star]");
        if (!b) return;
        stars = Number(b.dataset.star);
        document.querySelectorAll("#wsStarPicker .star-btn").forEach((el) => el.classList.toggle("is-lit", Number(el.dataset.star) <= stars));
      });
      document.getElementById("wsNewReviewForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const rev = { id: ctx.uid("rev"), reviewerName: ctx.session.name, revieweeId: (w.profile && w.profile.id) || "me", revieweeName: f.revieweeName.value.trim(), reviewerRole: f.reviewerRole.value, projectTitle: f.projectTitle.value.trim(), rating: stars, comment: f.comment.value.trim(), verified: true, createdAt: "Just now" };
        if (isCloud && window.VelaCloud) await window.VelaCloud.postReview(rev);
        w.reviews.unshift(rev);
        saveData();
        closeModal();
        renderShell();
        toast("Verified review published!", "success");
      });
    } else if (type === "view-talent") {
      const t = (w.talent || []).find((x) => x.id === arg);
      if (!t) return;
      showModal(`
        <div class="modal-head"><div><div class="card-eyebrow">${esc(t.companyName || "Freelancer")}</div><h2>${esc(t.fullName)}</h2></div><button class="modal-close" data-close-modal>✕</button></div>
        <p style="margin:0 0 12px;font-size:.86rem;color:var(--text-secondary)">${esc(t.bio)}</p>
        <div class="tag-row" style="margin-bottom:14px;">${(t.skills || []).map((s) => `<span class="skill-tag">${esc(s)}</span>`).join("")}</div>
        <div class="client-stats" style="margin-bottom:14px;">
          <div><span>Hourly Rate</span><strong>${inr(t.hourlyRateInr, ctx)}/hr</strong></div>
          <div><span>Response · Rating</span><strong>${esc(t.responseTime || "~1 hr")} · ${t.rating} ★</strong></div>
        </div>
        ${ctx.safeUrl(t.introVideoUrl) ? `<a class="btn-sm-secondary" style="margin-bottom:14px;display:inline-flex;" href="${esc(ctx.safeUrl(t.introVideoUrl))}" target="_blank" rel="noopener">▶ Watch 30s Intro Reel</a>` : ""}
        <div class="portfolio-grid">
          ${(w.portfolio || []).map((pf) => `<div class="portfolio-tile"><div class="portfolio-thumb">${pf.imageUrl ? `<img src="${esc(pf.imageUrl)}" />` : ""}</div><div style="padding:10px;"><strong style="font-size:.84rem;">${esc(pf.title)}</strong></div></div>`).join("")}
        </div>
        <div class="modal-actions"><button class="btn-sm-primary" data-ws-hire="${esc(t.id)}">Hire / Message ${esc(t.fullName)}</button></div>
      `);
    }
  }

  /* ======================================================================
     9. EVENTS & DYNAMIC FORM BINDING
     ====================================================================== */
  function bindDynamic(ctx) {
    const jt = document.getElementById("jobTypeFilter");
    if (jt) jt.addEventListener("change", (e) => { UI.jobType = e.target.value; ctx.renderShell(); });
    const jl = document.getElementById("jobLevelFilter");
    if (jl) jl.addEventListener("change", (e) => { UI.jobLevel = e.target.value; ctx.renderShell(); });
    const jb = document.getElementById("jobBudgetFilter");
    if (jb) jb.addEventListener("change", (e) => { UI.jobMinBudget = Number(e.target.value) || 0; ctx.renderShell(); });

    const profForm = document.getElementById("wsProfileForm");
    if (profForm) {
      profForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const p = ctx.data.workshop.profile;
        p.fullName = f.fullName.value.trim() || p.fullName;
        if (p.role !== "admin") p.role = f.role.value;
        p.headline = f.headline.value.trim();
        p.niche = f.niche ? f.niche.value : (p.niche || "Web & Portals");
        p.responseTime = f.responseTime ? (f.responseTime.value.trim() || "~1 hr") : "~1 hr";
        p.introVideoUrl = f.introVideoUrl ? f.introVideoUrl.value.trim() : "";
        p.availability = f.availability ? f.availability.value : "Available Now";
        p.languages = f.languages ? f.languages.value.split(",").map((s) => s.trim()).filter(Boolean) : ["English", "Hindi"];
        p.bio = f.bio.value.trim();
        p.skills = f.skills.value.split(",").map((s) => s.trim()).filter(Boolean);
        p.hourlyRateInr = Number(f.hourlyRateInr.value) || 1500;
        p.experienceYears = Number(f.experienceYears.value) || 1;
        p.companyName = f.companyName.value.trim();
        p.privacyPublicProfile = f.privacyPublicProfile.checked;
        ctx.saveData();
        if (ctx.isCloud && window.VelaCloud) await window.VelaCloud.updateProfile(p);
        ctx.renderShell();
        ctx.toast("Profile saved!", "success");
      });
    }

    const avatarIn = document.getElementById("wsAvatarInput");
    if (avatarIn) {
      avatarIn.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || file.size > 1024 * 1024) { if (file) ctx.toast("Choose image under 1MB", "error"); return; }
        if (ctx.isCloud && window.VelaCloud) {
          const url = await window.VelaCloud.uploadAssetFile(file);
          if (url) {
            ctx.data.workshop.profile.avatarUrl = url;
            await window.VelaCloud.updateProfile(ctx.data.workshop.profile);
            ctx.saveData(); ctx.renderShell(); ctx.toast("Photo uploaded!", "success"); return;
          }
        }
        const r = new FileReader();
        r.onload = () => { ctx.data.workshop.profile.avatarUrl = String(r.result); ctx.saveData(); ctx.renderShell(); ctx.toast("Photo updated!", "success"); };
        r.readAsDataURL(file);
      });
    }

    const safetyForm = document.getElementById("wsSafetyForm");
    if (safetyForm) {
      safetyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const rep = { id: ctx.uid("rep"), kind: f.kind.value, targetLabel: f.targetLabel.value.trim(), reason: f.reason.value.trim(), status: "Open", createdAt: "Just now" };
        if (ctx.isCloud && window.VelaCloud) await window.VelaCloud.createReport(rep);
        ctx.data.workshop.reports.unshift(rep);
        ctx.saveData(); ctx.renderShell(); ctx.toast("Safety report logged for review.", "info");
      });
    }

    const supForm = document.getElementById("wsSupportForm");
    if (supForm) {
      supForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const t = { id: ctx.uid("sup"), category: f.category.value, subject: f.subject.value.trim(), message: f.message.value.trim(), status: "Open", createdAt: "Just now" };
        if (ctx.isCloud && window.VelaCloud) await window.VelaCloud.createSupportTicket(t);
        ctx.data.workshop.supportTickets.unshift(t);
        ctx.saveData(); ctx.renderShell(); ctx.toast("Support ticket submitted! We'll review shortly.", "success");
      });
    }

    let pendingAttach = { url: "", name: "" };
    const dmAttach = document.getElementById("dmAttachInput");
    if (dmAttach) {
      dmAttach.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        pendingAttach.name = file.name;
        const lbl = document.getElementById("dmAttachLabel");
        if (lbl) lbl.textContent = file.name;
        if (ctx.isCloud && window.VelaCloud && file.size <= 2 * 1024 * 1024) {
          const url = await window.VelaCloud.uploadAssetFile(file);
          if (url) pendingAttach.url = url;
        }
      });
    }

    const dmForm = document.getElementById("dmComposeForm");
    if (dmForm) {
      dmForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = e.target.body.value.trim();
        if (!body) return;
        const th = (ctx.data.workshop.directThreads || []).find((t) => t.id === dmForm.dataset.threadId);
        if (!th) return;
        th.messages.push({ id: ctx.uid("dm"), from: "me", sender: "You", time: "Just now", body, attachmentUrl: pendingAttach.url, attachmentName: pendingAttach.name });
        ctx.saveData();
        if (ctx.isCloud && window.VelaCloud) {
          await window.VelaCloud.sendDirectMessage(th.partnerId, ctx.session.name, th.contextLabel, body, pendingAttach.url, pendingAttach.name);
        }
        ctx.renderShell();
      });
    }

    document.querySelectorAll("[data-ws-admin-plan]").forEach((sel) => {
      sel.addEventListener("change", async (e) => {
        if (ctx.isCloud && window.VelaCloud) {
          const ok = await window.VelaCloud.adminAction("studio", sel.dataset.wsAdminPlan, { plan: e.target.value });
          if (ok) { ctx.toast("Updated studio plan", "success"); UI.adminData = null; ctx.renderShell(); }
        }
      });
    });
  }

  async function handleClick(target, ctx) {
    const w = ctx.data.workshop;

    if (target.closest("#wsNotifToggle")) {
      UI.notifOpen = !UI.notifOpen;
      ctx.renderShell();
      return true;
    }
    if (target.closest("[data-ws-read-notifs]")) {
      (w.notifications || []).forEach((n) => { n.isRead = true; });
      if (ctx.isCloud && window.VelaCloud) window.VelaCloud.markAllNotificationsRead();
      ctx.saveData(); ctx.renderShell(); return true;
    }
    const openNotif = target.closest("[data-ws-open-notif]");
    if (openNotif) {
      const [id, tab] = openNotif.dataset.wsOpenNotif.split(":");
      const n = (w.notifications || []).find((x) => x.id === id);
      if (n) n.isRead = true;
      UI.notifOpen = false;
      ctx.setActivePage(tab || "overview");
      ctx.saveData(); return true;
    }
    const jc = target.closest("[data-ws-job-cat]");
    if (jc) { UI.jobCategory = jc.dataset.wsJobCat; ctx.renderShell(); return true; }
    const nc = target.closest("[data-ws-niche]");
    if (nc) { UI.niche = nc.dataset.wsNiche; ctx.renderShell(); return true; }
    const shBio = target.closest("[data-ws-share-talent]") || target.closest("[data-ws-copy-invite]");
    if (shBio) {
      const tid = shBio.dataset.wsShareTalent || shBio.dataset.wsCopyInvite || (w.profile && w.profile.id) || "usr_akshay";
      const link = `${window.location.origin}${window.location.pathname}?talent=${encodeURIComponent(tid)}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).catch(() => {});
      ctx.toast("0% Commission public showcase link copied!", "success");
      return true;
    }
    if (target.closest("[data-ws-job-verified]")) { UI.jobVerifiedOnly = !UI.jobVerifiedOnly; ctx.renderShell(); return true; }
    if (target.closest("[data-ws-talent-avail]")) { UI.talentAvailableOnly = !UI.talentAvailableOnly; ctx.renderShell(); return true; }
    if (target.closest("[data-ws-talent-verified]")) { UI.talentVerifiedOnly = !UI.talentVerifiedOnly; ctx.renderShell(); return true; }
    if (target.closest("[data-ws-saved-only]")) { UI.savedOnly = !UI.savedOnly; ctx.renderShell(); return true; }
    if (target.closest("[data-ws-reset-job-filters]")) { UI.jobCategory = "All"; UI.jobType = "All"; UI.jobLevel = "All"; UI.jobMinBudget = 0; UI.jobVerifiedOnly = false; UI.niche = "All"; UI.savedOnly = false; ctx.renderShell(); return true; }
    const sj = target.closest("[data-ws-save-job]");
    if (sj) {
      const j = (w.jobs || []).find((x) => x.id === sj.dataset.wsSaveJob);
      if (j) {
        j.saved = !j.saved;
        if (ctx.isCloud && window.VelaCloud) window.VelaCloud.toggleSavedJob(j.id, j.saved);
        ctx.saveData(); ctx.renderShell();
        ctx.toast(j.saved ? "Job bookmarked!" : "Removed bookmark", "info");
      }
      return true;
    }
    const aj = target.closest("[data-ws-apply-job]");
    if (aj) { openWorkshopModal("apply-job", aj.dataset.wsApplyJob, ctx); return true; }
    const wm = target.closest("[data-ws-modal]");
    if (wm) { openWorkshopModal(wm.dataset.wsModal, null, ctx); return true; }
    const neg = target.closest("[data-ws-negotiate]");
    if (neg) {
      const p = (w.proposals || []).find((x) => x.id === neg.dataset.wsNegotiate);
      if (!p) return true;
      ctx.showModal(`
        <div class="modal-head"><h2>Negotiate Terms</h2><button class="modal-close" data-close-modal>✕</button></div>
        <form class="modal-form" id="wsNegForm">
          <div class="field"><label class="field-label">Updated bid (INR ₹)</label><input class="modal-input" name="bidInr" type="number" value="${p.bidInr}" required /></div>
          <div class="field"><label class="field-label">Negotiation / terms note</label><textarea class="modal-textarea" name="termsNotes" required>${ctx.esc(p.termsNotes)}</textarea></div>
          <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Send counter-offer</button></div>
        </form>
      `);
      document.getElementById("wsNegForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        p.bidInr = Number(e.target.bidInr.value) || p.bidInr;
        p.termsNotes = e.target.termsNotes.value.trim();
        p.status = "Negotiating";
        if (ctx.isCloud && window.VelaCloud) await window.VelaCloud.updateProposal(p.id, "Negotiating", p.termsNotes);
        ctx.saveData(); ctx.closeModal(); ctx.renderShell(); ctx.toast("Negotiation terms updated!", "success");
      });
      return true;
    }
    const intv = target.closest("[data-ws-interview]");
    if (intv) {
      const p = (w.proposals || []).find((x) => x.id === intv.dataset.wsInterview);
      if (p) {
        const job = (w.jobs || []).find((j) => j.id === p.jobId) || { title: "Project", clientName: "Client", companyName: "Client" };
        let th = (w.directThreads || []).find((x) => x.partnerName === p.freelancerName || x.partnerName === job.clientName);
        if (!th) {
          const partnerName = p.freelancerName || job.clientName;
          th = { id: ctx.uid("thr"), partnerId: p.freelancerId || "partner", partnerName, partnerCompany: job.companyName, contextLabel: `Interview · ${job.title}`, unread: 0, blocked: false, messages: [{ id: ctx.uid("dm"), from: "me", sender: "You", time: "Just now", body: `Hi ${partnerName}, let's discuss your proposal for "${job.title}".` }] };
          w.directThreads.unshift(th);
        }
        UI.activeThreadId = th.id;
        ctx.setActivePage("messages");
        ctx.toast(`Opened interview chat with ${th.partnerName}`, "success");
      }
      return true;
    }
    const ps = target.closest("[data-ws-prop-status]");
    if (ps) {
      const [id, st] = ps.dataset.wsPropStatus.split(":");
      const p = (w.proposals || []).find((x) => x.id === id);
      if (p) {
        if (st === "Accepted" && ctx.isCloud && window.VelaCloud && window.VelaCloud.acceptProposalAndHire && /^[0-9a-f-]{36}$/i.test(p.id)) {
          const hireRes = await window.VelaCloud.acceptProposalAndHire(p.id);
          if (!hireRes || !hireRes.ok) {
            ctx.toast((hireRes && hireRes.error) || "Could not complete hire", "error");
            return true;
          }
          if (ctx.reloadCloud) await ctx.reloadCloud();
          ctx.setActivePage("projects");
          ctx.toast("Proposal accepted — Shared project & Escrow contract synced to both Client and Freelancer!", "success", 5000);
          return true;
        }
        p.status = st;
        if (ctx.isCloud && window.VelaCloud) await window.VelaCloud.updateProposal(p.id, st);
        if (st === "Accepted") {
          const job = (w.jobs || []).find((j) => j.id === p.jobId) || { title: "Hired Project", category: "Web Design", companyName: "Client", clientName: "Client" };
          job.status = "In Progress";
          let cli = ctx.data.clients.find((c) => c.company === job.companyName || c.name === job.clientName);
          if (!cli) {
            cli = { id: ctx.uid("cli"), name: p.freelancerName || job.clientName, company: job.companyName || "Vela Client", email: "client@velaworkshop.app", phone: "", color: "amber", joined: new Date().toISOString().slice(0, 10) };
            if (ctx.isCloud && window.VelaCloud) {
              try { const createdCli = await window.VelaCloud.createClient(cli); if (createdCli) cli.id = createdCli.id; } catch (e) {}
            }
            ctx.data.clients.unshift(cli);
          }
          const inrRate = (ctx.data.exchangeRates && ctx.data.exchangeRates.INR) ? ctx.data.exchangeRates.INR.rate : 84;
          const budgetUsd = Number(((Number(p.bidInr) || 25000) / inrRate).toFixed(2));
          const prj = {
            id: ctx.uid("prj"), clientId: cli.id, title: job.title, category: job.category || "Design", status: "Active",
            dueDate: new Date(Date.now() + (p.deliveryDays || 10) * 86400000).toISOString().slice(0, 10), budgetUsd,
            description: p.milestonesPlan || p.coverLetter,
            milestones: [
              { id: ctx.uid("m"), title: "Kickoff & milestone deposit", done: true },
              { id: ctx.uid("m"), title: "Core work delivery & review", done: false },
              { id: ctx.uid("m"), title: "Final approval & handover", done: false }
            ],
            messages: [{ id: ctx.uid("msg"), author: "freelancer", sender: "You", time: "Just now", text: `Proposal accepted (${inr(p.bidInr, ctx)}) — project & escrow agreement created!` }]
          };
          if (ctx.isCloud && window.VelaCloud) {
            try {
              const res = await window.VelaCloud.createProject(prj);
              if (res && res.prj) { prj.id = res.prj.id; prj.milestones = res.msRows.map((m) => ({ id: m.id, title: m.title, done: m.done })); }
            } catch (e) {}
          }
          ctx.data.projects.unshift(prj);
          const ct = {
            id: ctx.uid("ctr"), projectId: prj.id, title: `${job.title} — Escrow Agreement`,
            terms: p.termsNotes || "Milestones & deliverables protected under Vela Workshop 0% Pro fee.",
            amountInr: Number(p.bidInr) || 0, escrowProtected: true, signedByFreelancer: true, signedByClient: false,
            signedAt: "", changeRequestNote: "", changeRequestInr: 0, changeRequestStatus: "None"
          };
          if (ctx.isCloud && window.VelaCloud) {
            try { const cRes = await window.VelaCloud.createContract(ct); if (cRes) ct.id = cRes.id; } catch (e) {}
          }
          (w.contracts ||= []).unshift(ct);
        }
        w.notifications.unshift({ id: ctx.uid("ntf"), kind: "proposal", title: `Proposal ${st}`, body: `${p.freelancerName} — ${ctx.money((p.bidInr || 0) / 84)}`, linkTab: st === "Accepted" ? "projects" : "proposals", isRead: false, time: "Just now" });
        ctx.saveData(); ctx.renderShell();
        ctx.toast(st === "Accepted" ? "Proposal accepted — Project & Escrow Contract created in Projects!" : `Proposal marked ${st}`, st === "Accepted" ? "success" : "info");
      }
      return true;
    }
    const tt = target.closest("[data-ws-talent-tab]");
    if (tt) { UI.talentSubTab = tt.dataset.wsTalentTab; ctx.renderShell(); return true; }
    const pt = target.closest("[data-ws-prof-tab]");
    if (pt) { UI.profileSubTab = pt.dataset.wsProfTab; ctx.renderShell(); return true; }
    const at = target.closest("[data-ws-admin-tab]");
    if (at) { UI.adminSubTab = at.dataset.wsAdminTab; ctx.renderShell(); return true; }
    if (target.closest("[data-ws-admin-refresh]")) { UI.adminData = null; ctx.renderShell(); return true; }
    const tier = target.closest("[data-ws-tier]");
    if (tier) { const [sid, k] = tier.dataset.wsTier.split(":"); UI.selectedServiceTiers[sid] = k; ctx.renderShell(); return true; }
    const addon = target.closest("[data-ws-addon]");
    if (addon) {
      const [sid, aid] = addon.dataset.wsAddon.split(":");
      const arr = UI.selectedServiceAddons[sid] || [];
      UI.selectedServiceAddons[sid] = arr.includes(aid) ? arr.filter((x) => x !== aid) : [...arr, aid];
      ctx.renderShell(); return true;
    }
    const ordSrv = target.closest("[data-ws-order-service]");
    if (ordSrv) {
      const [sid, tierKey, totalInr] = ordSrv.dataset.wsOrderService.split(":");
      const srv = (w.services || []).find((x) => x.id === sid);
      if (srv) {
        if (ctx.isCloud && window.VelaCloud && window.VelaCloud.orderServiceAndHire && /^[0-9a-f-]{36}$/i.test(srv.id)) {
          const res = await window.VelaCloud.orderServiceAndHire(srv.id, tierKey, Number(totalInr) || 15000, srv.summary);
          if (!res || !res.ok) {
            ctx.toast((res && res.error) || "Could not book service package", "error");
            return true;
          }
          if (ctx.reloadCloud) await ctx.reloadCloud();
          ctx.setActivePage("projects");
          ctx.toast(`Booked ${srv.title} (${tierKey})! Shared project & Escrow contract live.`, "success", 5000);
          return true;
        }
        let cli = ctx.data.clients[0];
        if (!cli) {
          cli = { id: ctx.uid("cli"), name: srv.freelancerName, company: srv.freelancerName, email: "talent@velaworkshop.app", phone: "", color: "emerald", joined: new Date().toISOString().slice(0, 10) };
          ctx.data.clients.unshift(cli);
        }
        const prj = {
          id: ctx.uid("prj"), clientId: cli.id, title: `${srv.title} (${tierKey})`, category: srv.category || "Design",
          status: "Active", dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          budgetUsd: Number(((Number(totalInr) || 15000) / 84).toFixed(2)), description: srv.summary,
          milestones: [
            { id: ctx.uid("m"), title: "Brief & kickoff", done: true },
            { id: ctx.uid("m"), title: "Package deliverables review", done: false },
            { id: ctx.uid("m"), title: "Final approval & payout", done: false }
          ],
          messages: [{ id: ctx.uid("msg"), author: "client", sender: ctx.session.name, time: "Just now", text: `Booked ${srv.title} (${tierKey}) package (${inr(totalInr, ctx)}).` }]
        };
        ctx.data.projects.unshift(prj);
        (w.contracts ||= []).unshift({
          id: ctx.uid("ctr"), projectId: prj.id, title: `${srv.title} — Order Agreement`,
          terms: `Fixed-scope ${tierKey} package order via Vela Workshop.`, amountInr: Number(totalInr) || 15000,
          escrowProtected: true, signedByFreelancer: true, signedByClient: true, signedAt: new Date().toISOString().slice(0, 10)
        });
        w.notifications.unshift({ id: ctx.uid("ntf"), kind: "payment", title: "Service booked", body: `${srv.title} (${tierKey}) — ${inr(totalInr, ctx)}`, linkTab: "projects", isRead: false, time: "Just now" });
        ctx.saveData(); ctx.setActivePage("projects");
        ctx.toast(`Booked ${srv.title} (${tierKey})! Project & contract created in Projects.`, "success");
      }
      return true;
    }
    const invJobBtn = target.closest("[data-ws-invite-job]");
    if (invJobBtn) {
      const tal = (w.talent || []).find((x) => x.id === invJobBtn.dataset.wsInviteJob);
      if (!tal) return true;
      const openJobs = (w.jobs || []).filter((j) => j.status === "Open");
      ctx.showModal(`
        <div class="modal-head"><div><div class="card-eyebrow">Direct Marketplace Invite · 0 Connects</div><h2>Invite ${ctx.esc(tal.fullName)} to Job</h2></div><button class="modal-close" data-close-modal>✕</button></div>
        ${
          openJobs.length
            ? `<form class="modal-form" id="wsInviteJobForm">
                 <div class="field"><label class="field-label">Select open job</label>
                   <select class="modal-select" name="jobId">
                     ${openJobs.map((j) => `<option value="${ctx.esc(j.id)}">${ctx.esc(j.title)} (${inr(j.budgetInr, ctx)})</option>`).join("")}
                   </select>
                 </div>
                 <div class="field"><label class="field-label">Personal invitation note</label>
                   <textarea class="modal-textarea" name="note" required>Hi ${ctx.esc(tal.fullName)}, we loved your portfolio on Vela Workshop and invite you (0 Connects) to submit a bid on this project!</textarea>
                 </div>
                 <div class="modal-actions">
                   <button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button>
                   <button type="submit" class="btn-sm-primary">Send Free Invite →</button>
                 </div>
               </form>`
            : `<div class="empty-state" style="padding:20px;">
                 <p style="margin:0 0 12px;">Post a job first so you can invite ${ctx.esc(tal.fullName)} directly with 0 Connects.</p>
                 <button type="button" class="btn-sm-primary" data-ws-modal="post-job">+ Post a New Job</button>
               </div>`
        }
      `);
      const invForm = document.getElementById("wsInviteJobForm");
      if (invForm) {
        invForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const jobId = invForm.jobId.value;
          const note = invForm.note.value.trim();
          const job = openJobs.find((j) => j.id === jobId) || openJobs[0];
          if (ctx.isCloud && window.VelaCloud && /^[0-9a-f-]{36}$/i.test(tal.id) && /^[0-9a-f-]{36}$/i.test(jobId)) {
            const res = await window.VelaCloud.inviteTalentToJob(tal.id, jobId, note);
            if (!res || !res.ok) { ctx.toast((res && res.error) || "Could not send invite", "error"); return; }
          }
          let th = (w.directThreads || []).find((x) => x.partnerId === tal.id || x.partnerName === tal.fullName);
          if (!th) {
            th = { id: ctx.uid("thr"), partnerId: tal.id, partnerName: tal.fullName, partnerCompany: tal.companyName || "Specialist", contextLabel: `Job Invite · ${job ? job.title : "Project"}`, unread: 0, blocked: false, messages: [] };
            (w.directThreads ||= []).unshift(th);
          }
          th.messages.push({ id: ctx.uid("dm"), from: "me", sender: "You", time: "Just now", body: note });
          w.notifications.unshift({ id: ctx.uid("ntf"), kind: "job", title: `Invited ${tal.fullName}`, body: job ? job.title : "Direct Job Invite", linkTab: "messages", isRead: false, time: "Just now" });
          ctx.saveData(); ctx.closeModal(); ctx.renderShell();
          ctx.toast(`Sent direct job invite to ${tal.fullName}!`, "success");
        });
      }
      return true;
    }
    const sh = target.closest("[data-ws-shortlist]");
    if (sh) {
      const t = (w.talent || []).find((x) => x.id === sh.dataset.wsShortlist);
      if (t) { t.shortlisted = !t.shortlisted; ctx.saveData(); ctx.renderShell(); ctx.toast(t.shortlisted ? `Shortlisted ${t.fullName}` : "Removed from shortlist", "info"); }
      return true;
    }
    const vt = target.closest("[data-ws-view-talent]");
    if (vt) { openWorkshopModal("view-talent", vt.dataset.wsViewTalent, ctx); return true; }
    const hire = target.closest("[data-ws-hire]");
    if (hire) {
      const t = (w.talent || []).find((x) => x.id === hire.dataset.wsHire);
      if (t) {
        let th = (w.directThreads || []).find((x) => x.partnerName === t.fullName);
        if (!th) {
          th = { id: ctx.uid("thr"), partnerId: t.id, partnerName: t.fullName, partnerCompany: t.companyName || "Freelancer", contextLabel: t.headline, unread: 0, blocked: false, messages: [{ id: ctx.uid("dm"), from: "me", sender: "You", time: "Just now", body: `Hi ${t.fullName}, we'd love to discuss hiring you on Vela Workshop!` }] };
          w.directThreads.unshift(th);
        }
        UI.activeThreadId = th.id;
        ctx.closeModal();
        ctx.setActivePage("messages");
        ctx.toast(`Opened chat with ${t.fullName}`, "success");
      }
      return true;
    }
    const thBtn = target.closest("[data-ws-thread]");
    if (thBtn) { UI.activeThreadId = thBtn.dataset.wsThread; ctx.renderShell(); return true; }
    const repBtn = target.closest("[data-ws-report]");
    if (repBtn) {
      UI.profileSubTab = "safety";
      ctx.setActivePage("profile");
      ctx.toast(`Report form ready for ${repBtn.dataset.wsReport}`, "info");
      return true;
    }
    const blkBtn = target.closest("[data-ws-block]");
    if (blkBtn) {
      const name = blkBtn.dataset.wsBlock;
      if (!(w.blockedLabels || []).includes(name)) (w.blockedLabels ||= []).push(name);
      if (ctx.isCloud && window.VelaCloud) window.VelaCloud.blockUser(name);
      UI.activeThreadId = null;
      ctx.saveData(); ctx.renderShell(); ctx.toast(`Blocked ${name}`, "info"); return true;
    }
    const av = target.closest("[data-ws-admin-verify]");
    if (av && ctx.isCloud && window.VelaCloud) {
      const [id, val] = av.dataset.wsAdminVerify.split(":");
      await window.VelaCloud.adminAction("profile", id, { verified_badge: val === "true" });
      UI.adminData = null; ctx.renderShell(); ctx.toast("Verification updated", "success"); return true;
    }
    const ab = target.closest("[data-ws-admin-block]");
    if (ab && ctx.isCloud && window.VelaCloud) {
      const [id, val] = ab.dataset.wsAdminBlock.split(":");
      await window.VelaCloud.adminAction("profile", id, { is_blocked: val === "true" });
      UI.adminData = null; ctx.renderShell(); ctx.toast("User status updated", "info"); return true;
    }
    const ar = target.closest("[data-ws-admin-resolve]");
    if (ar && ctx.isCloud && window.VelaCloud) {
      const [kind, id] = ar.dataset.wsAdminResolve.split(":");
      await window.VelaCloud.adminAction(kind, id, { status: "Resolved" });
      UI.adminData = null; ctx.renderShell(); ctx.toast("Marked resolved", "success"); return true;
    }
    return false;
  }

  window.VelaWorkshop = {
    renderJobs,
    renderProposals,
    renderTalentAndServices,
    renderMessages,
    renderProfileHub,
    renderSupport,
    renderAdmin,
    renderNotificationBell,
    unreadMessageCount,
    unreadNotifCount,
    bindDynamic,
    handleClick,
    closeNotif: () => { UI.notifOpen = false; }
  };
})();
