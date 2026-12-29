/**
 * Vela Studio v2.0 — Complete Interactive Freelancer Client Portal Engine
 * Includes: Overview KPIs & Revenue Chart, Projects & Milestones Drawer,
 * Client Feedback Thread, Deliverables Upload + Lightbox Preview,
 * Invoices + Tax/GST + Printable PDF + Payment Links, WhatsApp/Email Reminders,
 * Clients Directory, White-Label Branding Settings, CSV/JSON Export,
 * Supabase Config Readiness, Multi-Currency (USD/INR/EUR), & Client Preview Mode.
 */
(function () {
  "use strict";

  const STORE_DATA = "vela_studio_data_v1";
  const STORE_SESSION = "vela_studio_session_v1";

  const ACCENT_SWATCHES = [
    { hex: "#f5b971", name: "Warm Amber" },
    { hex: "#60a5fa", name: "Sapphire" },
    { hex: "#2dd4a7", name: "Emerald" },
    { hex: "#f47264", name: "Coral" },
    { hex: "#f472b6", name: "Rose" }
  ];

  const ICONS = {
    overview: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" stroke-width="1.7"/><rect x="13" y="3" width="8" height="5" rx="2" stroke="currentColor" stroke-width="1.7"/><rect x="13" y="10" width="8" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" stroke-width="1.7"/></svg>`,
    projects: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
    deliverables: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M9 12.2l2.1 2.1L15.4 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="3.5" y="4" width="17" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/></svg>`,
    invoices: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M6 3h12a1.5 1.5 0 0 1 1.5 1.5V21l-3-2-3 2-3-2-3 2-1.5-1V4.5A1.5 1.5 0 0 1 6 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    clients: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="9.5" cy="8.5" r="3.2" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 19c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16.5 8.5a2.6 2.6 0 0 1 0 5M17.5 14.5c2 .4 3.5 2 3.5 4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    settings: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="currentColor" stroke-width="1.5"/></svg>`,
    plus: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    sun: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5V5M12 19V21.5M4.9 4.9L6.7 6.7M17.3 17.3L19.1 19.1M2.5 12H5M19 12H21.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    logout: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M10 17l5-5-5-5M15 12H3M14 4h4.5A2 2 0 0 1 20.5 6v12a2 2 0 0 1-2 2H14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    link: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    print: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" stroke="currentColor" stroke-width="1.7"/><rect x="7" y="14" width="10" height="7" rx="1" stroke="currentColor" stroke-width="1.7"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8.3l3.1 3.1L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bell: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8ZM13.7 20a2 2 0 0 1-3.4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    eye: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.8"/></svg>`
  };

  let data = null;
  let session = null;
  let isCloud = false;
  let publicPortalSlug = null;
  let activePage = "overview";
  let roleMode = "freelancer"; // "freelancer" | "client"
  let previewClientId = null;
  let explicitClientPreview = false;
  let searchQuery = "";
  let filters = { projects: "All", deliverables: "All", invoices: "All" };

  function safeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) return s;
    return "";
  }

  const root = () => document.getElementById("studioApp");
  const modalRoot = () => document.getElementById("modalRoot");
  const authShell = () => document.getElementById("authShell");
  const landingEl = () => document.getElementById("landingPage");

  function toast(msg, type = "info") {
    if (window.VelaUI && typeof window.VelaUI.showToast === "function") {
      window.VelaUI.showToast(msg, type);
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  let pendingPickedPlan = null;

  function getPlanInfo() {
    const st = (data && data.settings) || {};
    const base = st.plan || "starter";
    const trialEnds = st.trialEndsAt || "";
    const trialMs = trialEnds ? new Date(trialEnds).getTime() : 0;
    const trialActive = base === "starter" && trialMs > Date.now();
    const effective = (base === "agency" || base === "pro") ? base : (trialActive ? "pro" : "starter");
    const daysLeft = trialActive ? Math.max(1, Math.ceil((trialMs - Date.now()) / 86400000)) : 0;
    return {
      basePlan: base,
      effectivePlan: effective,
      isStarter: effective === "starter",
      isPro: effective === "pro" || effective === "agency",
      isAgency: effective === "agency",
      trialActive,
      trialEndsAt: trialEnds,
      trialUsed: Boolean(st.trialUsed),
      daysLeft,
      whiteLabel: effective === "agency",
      workspaceRole: st.workspaceRole || "owner",
      isOwner: (st.workspaceRole || "owner") === "owner"
    };
  }

  function requirePlan(minPlan, featureLabel) {
    const p = getPlanInfo();
    if (minPlan === "pro" && p.isPro) return true;
    if (minPlan === "agency" && p.isAgency) return true;
    openUpgradeModal(minPlan, featureLabel);
    return false;
  }

  function dispatchStudioWebhook(eventName, payload) {
    const p = getPlanInfo();
    const url = (data && data.settings && data.settings.webhookUrl) || "";
    if (!p.isAgency || !/^https:\/\/.+/i.test(url)) return;
    if (window.VelaCloud && window.VelaCloud.triggerWebhook) {
      window.VelaCloud.triggerWebhook(url, eventName, payload);
    }
  }

  function ensureSettings(obj) {
    const defaults = clone(window.VELA_SEED_DATA.settings);
    obj.settings = Object.assign(defaults, obj.settings || {});
    obj.currency = obj.currency || "INR";
    if (!obj.exchangeRates || !obj.exchangeRates.INR) {
      obj.exchangeRates = clone(window.VELA_SEED_DATA.exchangeRates);
    }
    const wSeed = clone(window.WORKSHOP_SEED || {});
    obj.workshop = Object.assign({}, wSeed, obj.workshop || {});
    if (!Array.isArray(obj.workshop.teamMembers)) obj.workshop.teamMembers = [];
    const backfill = (list, seedList, fields) => (list || []).map((item) => {
      const src = (seedList || []).find((s) => s.id === item.id) || {};
      const out = Object.assign({}, item);
      fields.forEach((f) => { if (out[f] === undefined && src[f] !== undefined) out[f] = src[f]; });
      return out;
    });
    obj.workshop.talent = backfill(obj.workshop.talent, wSeed.talent, ["niche", "introVideoUrl", "responseTime", "availability", "languages"]);
    obj.workshop.jobs = backfill(obj.workshop.jobs, wSeed.jobs, ["maxBids", "clientHireRate", "verifiedPayment"]);
    obj.workshop.proposals = backfill(obj.workshop.proposals, wSeed.proposals, ["introVideoUrl", "milestonesPlan"]);
    obj.workshop.contracts = backfill(obj.workshop.contracts, wSeed.contracts, ["escrowProtected", "changeRequestNote", "changeRequestInr", "changeRequestStatus"]);
    if (!Array.isArray(obj.workshop.timeLogs)) obj.workshop.timeLogs = clone(wSeed.timeLogs || []);
    if (obj.workshop.profile) {
      ["niche", "introVideoUrl", "responseTime", "availability", "languages"].forEach((f) => {
        if (obj.workshop.profile[f] === undefined && wSeed.profile[f] !== undefined) obj.workshop.profile[f] = clone(wSeed.profile[f]);
      });
    }
    if (session && obj.workshop.profile && (!obj.workshop.profile.fullName || obj.workshop.profile.fullName === "Akshay Kumar") && session.email !== "akshay80775@gmail.com") {
      obj.workshop.profile.fullName = session.name || obj.workshop.profile.fullName;
      obj.workshop.profile.email = session.email || obj.workshop.profile.email;
    }
    try {
      const pickedPlan = localStorage.getItem("vela_selected_plan");
      if (pickedPlan) {
        if (!isCloud) obj.settings.plan = pickedPlan;
        else if (pickedPlan !== "starter") pendingPickedPlan = pickedPlan;
        localStorage.removeItem("vela_selected_plan");
      }
    } catch (e) {}
    return obj;
  }

  function recalcMonthlyRevenue() {
    if (!data) return;
    const now = new Date();
    const months = [];
    const map = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map[key] = { month: d.toLocaleDateString("en-US", { month: "short" }), amount: 0 };
      months.push(key);
    }
    (data.invoices || []).forEach((inv) => {
      if (inv.status !== "Paid") return;
      const amt = invoiceGrandTotalUsd(inv);
      const key = String(inv.issueDate || inv.dueDate || "").slice(0, 7);
      if (map[key]) map[key].amount += amt;
      else map[months[months.length - 1]].amount += amt;
    });
    data.monthlyRevenueUsd = months.map((k) => map[k]);
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORE_DATA);
      if (raw) return ensureSettings(JSON.parse(raw));
    } catch (e) {}
    return ensureSettings(clone(window.VELA_SEED_DATA));
  }

  function saveData() {
    try {
      localStorage.setItem(STORE_DATA, JSON.stringify(data));
    } catch (e) {
      toast("Storage nearly full — try smaller logo/image files", "error");
    }
  }

  function saveSession(s) {
    try {
      if (s) localStorage.setItem(STORE_SESSION, JSON.stringify(s));
      else localStorage.removeItem(STORE_SESSION);
    } catch (e) {}
  }

  function applyBranding() {
    if (!data || !data.settings) return;
    const hex = getPlanInfo().isPro ? (data.settings.accentHex || "#f5b971") : "#f5b971";
    document.documentElement.style.setProperty("--accent-amber", hex);
  }

  function getClient(id) {
    return data.clients.find((c) => c.id === id) || { id: "", name: "", company: "No client selected", email: "", phone: "", color: "amber" };
  }

  function getProject(id) {
    return data.projects.find((p) => p.id === id) || null;
  }

  function initials(name) {
    return String(name || "U")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join("");
  }

  function money(amountUsd) {
    const cur = data.exchangeRates[data.currency] || data.exchangeRates.USD;
    const val = Math.round((Number(amountUsd) || 0) * cur.rate);
    return `${cur.symbol}${val.toLocaleString(cur.locale)}`;
  }

  function invoiceGrandTotalUsd(inv) {
    const taxPct = Number(data.settings.taxRate) || 0;
    return inv.amountUsd * (1 + taxPct / 100);
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function projectProgress(p) {
    if (!p.milestones || !p.milestones.length) return p.status === "Completed" ? 100 : 0;
    const done = p.milestones.filter((m) => m.done).length;
    return Math.round((done / p.milestones.length) * 100);
  }

  function statusClass(status) {
    const map = {
      Active: "status--active",
      "In Review": "status--review",
      Completed: "status--completed",
      "Pending Review": "status--pending",
      Approved: "status--approved",
      "Changes Requested": "status--changes",
      Paid: "status--paid",
      Pending: "status--pending",
      Overdue: "status--overdue"
    };
    return map[status] || "status--blue";
  }

  function logActivity(text, tone = "amber") {
    data.activity.unshift({ id: uid("act"), text, time: "Just now", tone });
    data.activity = data.activity.slice(0, 8);
    saveData();
  }

  function studioBrandMarkHtml() {
    if (getPlanInfo().isPro && data.settings.logoDataUrl) {
      return `<span class="brand-mark" style="overflow:hidden;padding:0;background:transparent;"><img src="${data.settings.logoDataUrl}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:9px;" /></span>`;
    }
    return `<span class="brand-mark"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4.5 18.75L12 4.25L19.5 18.75L12 14.35L4.5 18.75Z" fill="currentColor"/></svg></span>`;
  }

  /* Scoped lists depending on Freelancer Studio vs Hiring/Client Mode vs Portal Preview */
  function isScopedClientFilter() {
    return Boolean(publicPortalSlug || (roleMode === "client" && explicitClientPreview && previewClientId));
  }

  function scopedProjects() {
    const q = searchQuery.trim().toLowerCase();
    return data.projects.filter((p) => {
      if (isScopedClientFilter() && p.clientId !== previewClientId) return false;
      if (!q) return true;
      const c = getClient(p.clientId);
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
      );
    });
  }

  function scopedDeliverables() {
    const allowed = new Set(scopedProjects().map((p) => p.id));
    const q = searchQuery.trim().toLowerCase();
    return data.deliverables.filter((d) => {
      if (isScopedClientFilter() && !allowed.has(d.projectId)) return false;
      if (!q) return true;
      const p = getProject(d.projectId);
      return d.title.toLowerCase().includes(q) || d.type.toLowerCase().includes(q) || (p && p.title.toLowerCase().includes(q));
    });
  }

  function scopedInvoices() {
    const q = searchQuery.trim().toLowerCase();
    return data.invoices.filter((inv) => {
      if (isScopedClientFilter() && inv.clientId !== previewClientId) return false;
      if (!q) return true;
      const c = getClient(inv.clientId);
      return inv.number.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || inv.status.toLowerCase().includes(q);
    });
  }

  function copyText(text, okLabel) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => toast(okLabel, "success"),
        () => toast(okLabel, "info")
      );
    } else {
      toast(okLabel, "info");
    }
  }

  function copyLink(label, slug) {
    const url = slug.startsWith("portal/")
      ? `${window.location.origin}${window.location.pathname}?portal=${encodeURIComponent(slug.slice(7))}`
      : `${window.location.origin}${window.location.pathname}#${slug}`;
    copyText(url, `Copied ${label} link!`);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function exportInvoicesCsv() {
    if (!requirePlan("pro", "CSV accounting invoice exports unlock on Pro Studio (or 14-day Free Trial).")) return;
    const header = ["Invoice #", "Client", "Issue Date", "Due Date", "Status", "Subtotal (USD)", "Tax %", "Grand Total (USD)"];
    const tax = Number(data.settings.taxRate) || 0;
    const rows = data.invoices.map((i) => {
      const c = getClient(i.clientId).company.replace(/"/g, '""');
      const total = (i.amountUsd * (1 + tax / 100)).toFixed(2);
      return [i.number, `"${c}"`, i.issueDate, i.dueDate, i.status, i.amountUsd.toFixed(2), tax, total].join(",");
    });
    downloadFile("vela-workshop-invoices.csv", [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
    toast("Downloaded invoices CSV!", "success");
  }

  /* ======================================================================
     Page Renderers
     ====================================================================== */

  function renderOverview() {
    recalcMonthlyRevenue();
    const projects = scopedProjects();
    const deliverables = scopedDeliverables();
    const invoices = scopedInvoices();

    // Consistent revenue calculations including Tax/GST across KPIs and chart
    const paidTotal = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + invoiceGrandTotalUsd(i), 0);
    const pendingTotal = invoices.filter((i) => i.status === "Pending" || i.status === "Overdue").reduce((s, i) => s + invoiceGrandTotalUsd(i), 0);
    const overdueCount = invoices.filter((i) => i.status === "Overdue").length;
    const activeCount = projects.filter((p) => p.status !== "Completed").length;
    const reviewQueue = deliverables.filter((d) => d.status === "Pending Review");
    const maxRev = Math.max(...(data.monthlyRevenueUsd || []).map((m) => m.amount), 1);

    const previewCli = explicitClientPreview && previewClientId ? getClient(previewClientId) : null;
    const clientWelcomeName = (previewCli && previewCli.name) || (session && session.name) || "there";
    const clientCompanyLabel = (previewCli && previewCli.name && previewCli.company) || data.settings.studioName;
    const myOpenJobs = (data.workshop && data.workshop.jobs || []).filter((j) => j.status === "Open");
    const pendingProposals = (data.workshop && data.workshop.proposals || []).filter((p) => p.status === "Submitted" || p.status === "Shortlisted" || p.status === "Negotiating");

    const kpis =
      roleMode === "freelancer"
        ? [
            { label: "Total Collected", val: money(paidTotal), meta: paidTotal > 0 ? `${invoices.filter((i) => i.status === "Paid").length} paid invoice(s)` : "No paid invoices yet", cls: paidTotal > 0 ? "kpi-meta--up" : "", icon: ICONS.invoices },
            { label: "Pending Invoices", val: money(pendingTotal), meta: overdueCount ? `${overdueCount} overdue reminder` : pendingTotal > 0 ? "All on schedule" : "Nothing pending", cls: overdueCount ? "kpi-meta--warn" : "", icon: ICONS.overview },
            { label: "Active Projects", val: activeCount, meta: `${data.clients.length} total client${data.clients.length === 1 ? "" : "s"}`, cls: "", icon: ICONS.projects },
            { label: "Awaiting Approval", val: reviewQueue.length, meta: reviewQueue.length ? "Ready for client sign-off" : "All caught up", cls: reviewQueue.length ? "kpi-meta--warn" : "kpi-meta--up", icon: ICONS.deliverables }
          ]
        : publicPortalSlug || explicitClientPreview
        ? [
            { label: "Active Projects", val: activeCount, meta: `With ${data.settings.studioName}`, cls: "", icon: ICONS.projects },
            { label: "Needs Your Review", val: reviewQueue.length, meta: "Click to approve or add notes", cls: reviewQueue.length ? "kpi-meta--warn" : "kpi-meta--up", icon: ICONS.deliverables },
            { label: "Balance Due", val: money(pendingTotal), meta: overdueCount ? "Includes past due invoice" : "No overdue balance", cls: overdueCount ? "kpi-meta--warn" : "", icon: ICONS.invoices },
            { label: "Total Paid", val: money(paidTotal), meta: paidTotal > 0 ? "Thank you for partnering!" : "No payments recorded yet", cls: "kpi-meta--up", icon: ICONS.check }
          ]
        : [
            { label: "Open Jobs", val: myOpenJobs.length, meta: `${pendingProposals.length} bid${pendingProposals.length === 1 ? "" : "s"} to review`, cls: pendingProposals.length ? "kpi-meta--up" : "", icon: ICONS.search },
            { label: "Active Hires", val: activeCount, meta: `${projects.length} shared contract${projects.length === 1 ? "" : "s"}`, cls: "", icon: ICONS.projects },
            { label: "Needs Approval", val: reviewQueue.length, meta: reviewQueue.length ? "Click to approve deliverables" : "All deliverables reviewed", cls: reviewQueue.length ? "kpi-meta--warn" : "kpi-meta--up", icon: ICONS.deliverables },
            { label: "Invoices Paid / Due", val: money(paidTotal), meta: pendingTotal > 0 ? `${money(pendingTotal)} pending` : "0% client fee", cls: "kpi-meta--up", icon: ICONS.invoices }
          ];

    const hasClient = data.clients.length > 0;
    const hasProject = data.projects.length > 0;
    const hasInvoice = data.invoices.length > 0;
    const quickStartHtml =
      roleMode === "freelancer" && (!hasClient || !hasProject || !hasInvoice)
        ? `<section class="quickstart-card">
            <div class="quickstart-head">
              <div>
                <h2>Welcome, ${esc((session && session.name) || "there")} — Quick Start</h2>
                <p>Finish these 3 steps to launch your workshop &amp; share your first client portal link.</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn-sm-primary" data-load-starter>Load starter sample</button>
                <button type="button" class="btn-sm-secondary" data-nav="settings">Customize Logo &amp; UPI</button>
              </div>
            </div>
            <div class="quickstart-steps">
              <div class="qs-step ${hasClient ? "is-done" : ""}">
                <strong>${hasClient ? "✓ " : "1. "}Add your first client</strong>
                <span>Create a client record &amp; get their shareable portal link.</span>
                ${hasClient ? "" : `<button type="button" class="btn-sm-primary" data-modal="new-client" style="align-self:flex-start;">+ Add client</button>`}
              </div>
              <div class="qs-step ${hasProject ? "is-done" : ""}">
                <strong>${hasProject ? "✓ " : "2. "}Start a project</strong>
                <span>Track milestones, tasks, contracts, and approvals in one place.</span>
                ${hasProject ? "" : `<button type="button" class="btn-sm-secondary" data-modal="new-project" style="align-self:flex-start;" ${hasClient ? "" : "disabled"}>+ New project</button>`}
              </div>
              <div class="qs-step ${hasInvoice ? "is-done" : ""}">
                <strong>${hasInvoice ? "✓ " : "3. "}Issue an invoice</strong>
                <span>Bill in INR/USD with UPI, Razorpay Cards, GST &amp; PDF download.</span>
                ${hasInvoice ? "" : `<button type="button" class="btn-sm-secondary" data-modal="new-invoice" style="align-self:flex-start;" ${hasClient ? "" : "disabled"}>+ Create invoice</button>`}
              </div>
            </div>
          </section>`
        : "";

    const attentionItems = [
      ...reviewQueue.slice(0, 3).map(
        (d) => `
        <div class="action-item">
          <div class="action-item-info">
            <strong>${esc(d.title)} <span style="opacity:.55;font-weight:500">${esc(d.version)}</span></strong>
            <span>${esc((getProject(d.projectId) || {}).title || "")} · Pending Review</span>
          </div>
          <div style="display:flex;gap:6px;">
            ${roleMode === "freelancer" ? `<button class="btn-sm-secondary" data-remind-del="${esc(d.id)}" title="Remind client">${ICONS.bell}</button>` : ""}
            <button class="btn-sm-success" data-approve-del="${esc(d.id)}">${ICONS.check} Approve</button>
          </div>
        </div>`
      ),
      ...invoices
        .filter((i) => i.status === "Overdue" || i.status === "Pending")
        .slice(0, 2)
        .map(
          (inv) => `
        <div class="action-item">
          <div class="action-item-info">
            <strong>${esc(inv.number)} · ${money(inv.amountUsd)}</strong>
            <span>${esc(getClient(inv.clientId).company)} · Due ${fmtDate(inv.dueDate)}</span>
          </div>
          <div style="display:flex;gap:6px;">
            ${roleMode === "freelancer" ? `<button class="btn-sm-secondary" data-remind-inv="${esc(inv.id)}" title="Send WhatsApp/Email reminder">${ICONS.bell}</button>` : ""}
            <button class="btn-sm-secondary" data-view-inv="${esc(inv.id)}">${roleMode === "client" ? "View & Pay" : "Open"}</button>
          </div>
        </div>`
        )
    ].join("");

    return `
      ${quickStartHtml}
      <section class="kpi-grid">
        ${kpis
          .map(
            (k) => `
          <div class="kpi-card">
            <div class="kpi-top"><span>${k.label}</span><span class="kpi-icon">${k.icon}</span></div>
            <div class="kpi-value">${k.val}</div>
            <div class="kpi-meta ${k.cls}">${k.meta}</div>
          </div>`
          )
          .join("")}
      </section>

      <section class="dash-grid">
        ${
          roleMode === "freelancer"
            ? `<div class="panel">
                <div class="panel-head">
                  <div>
                    <h2 class="panel-title">Monthly Revenue</h2>
                    <p class="panel-sub">6-month collected payments (${esc(data.currency)})</p>
                  </div>
                  <button class="btn-sm-secondary" data-nav="invoices">View invoices</button>
                </div>
                <div class="rev-chart">
                  ${data.monthlyRevenueUsd
                    .map((m, i) => {
                      const pct = m.amount > 0 ? Math.max(14, Math.round((m.amount / maxRev) * 100)) : 8;
                      return `
                      <div class="rev-col ${m.amount > 0 ? "has-val" : ""} ${i === data.monthlyRevenueUsd.length - 1 ? "is-latest" : ""}" title="${esc(m.month)}: ${money(m.amount)}">
                        <div class="rev-bar-wrap">
                          <div class="rev-bar" style="height:${pct}%"><span class="rev-val">${money(m.amount)}</span></div>
                        </div>
                        <span class="rev-label">${esc(m.month)}</span>
                      </div>`;
                    })
                    .join("")}
                </div>
              </div>`
            : `<div class="panel">
                <div class="panel-head">
                  <div>
                    <h2 class="panel-title">${publicPortalSlug || explicitClientPreview ? `Welcome, ${esc(clientWelcomeName)}` : `Hiring Command Center · ${esc(clientWelcomeName)}`}</h2>
                    <p class="panel-sub">${publicPortalSlug || explicitClientPreview ? `Your live client portal with ${esc(data.settings.studioName)}` : "Hire verified Reels editors, web builders &amp; designers with 0% client fee"}</p>
                  </div>
                  <span class="status-pill status--completed">${publicPortalSlug || explicitClientPreview ? "Live Portal" : "Hiring Mode"}</span>
                </div>
                ${
                  !(publicPortalSlug || explicitClientPreview)
                    ? `<div class="client-funnel-grid">
                         <div class="qs-step ${myOpenJobs.length ? "is-done" : ""}">
                           <strong>1. Post a Job</strong>
                           <span>Pick a 1-tap brief template &amp; set anti-spam bid cap.</span>
                           <button type="button" class="btn-sm-primary" data-ws-modal="post-job" style="align-self:flex-start;">+ Post a job</button>
                         </div>
                         <div class="qs-step ${pendingProposals.length ? "is-done" : ""}">
                           <strong>2. Invite &amp; Hire</strong>
                           <span>Invite top talent directly or accept bids with Escrow.</span>
                           <button type="button" class="btn-sm-secondary" data-nav="services" style="align-self:flex-start;">Browse Talent →</button>
                         </div>
                         <div class="qs-step ${activeCount ? "is-done" : ""}">
                           <strong>3. Approve &amp; Pay UPI</strong>
                           <span>Review work versions &amp; pay GST invoices directly.</span>
                           <button type="button" class="btn-sm-secondary" data-nav="projects" style="align-self:flex-start;">Hired Projects</button>
                         </div>
                       </div>`
                    : `<p style="font-size:.88rem;line-height:1.65;color:var(--text-secondary);margin:0 0 16px;">
                         Everything for <strong>${esc(clientCompanyLabel)}</strong> lives here — track milestones, preview and approve deliverables in one click, post feedback, and download clean PDF invoices.
                       </p>`
                }
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                  <button class="btn-sm-primary" data-nav="deliverables">Approve files (${reviewQueue.length})</button>
                  <button class="btn-sm-secondary" data-nav="proposals">Review bids (${pendingProposals.length})</button>
                  <button class="btn-sm-secondary" data-nav="invoices">Invoices &amp; UPI</button>
                </div>
              </div>`
        }

        <div class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">Needs Attention</h2>
              <p class="panel-sub">Approvals, reminders &amp; invoices</p>
            </div>
          </div>
          <div class="action-list">${attentionItems || `<div class="empty-state" style="padding:26px">You're all caught up!</div>`}</div>
        </div>
      </section>

      <section class="dash-grid">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">${roleMode === "client" ? "Your Projects" : "Active Projects"}</h2>
              <p class="panel-sub">Click any project for milestones &amp; messages</p>
            </div>
            <button class="btn-sm-secondary" data-nav="projects">All projects</button>
          </div>
          <div class="table-wrap">
            <table class="studio-table">
              <thead><tr><th>Project</th><th>Status</th><th>Progress</th><th style="text-align:right">Due</th></tr></thead>
              <tbody>
                ${projects
                  .slice(0, 4)
                  .map((p) => {
                    const pct = projectProgress(p);
                    const c = getClient(p.clientId);
                    return `
                    <tr class="clickable-row" data-open-project="${esc(p.id)}">
                      <td><div style="font-weight:600">${esc(p.title)}</div><div style="font-size:.74rem;color:var(--text-muted)">${esc(c.company)}</div></td>
                      <td><span class="status-pill ${statusClass(p.status)}">${esc(p.status)}</span></td>
                      <td>
                        <div style="display:flex;align-items:center;gap:8px;">
                          <div class="progress-track"><div class="progress-fill ${pct === 100 ? "progress-fill--done" : ""}" style="width:${pct}%"></div></div>
                          <span style="font-size:.75rem;color:var(--text-secondary)">${pct}%</span>
                        </div>
                      </td>
                      <td style="text-align:right;white-space:nowrap;color:var(--text-secondary)">${fmtDate(p.dueDate)}</td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">Recent Activity</h2>
              <p class="panel-sub">Live timeline across your workspace</p>
            </div>
          </div>
          <div class="activity-list">
            ${data.activity
              .slice(0, 5)
              .map(
                (a) => `
              <div class="activity-item">
                <span class="act-dot act-dot--${esc(a.tone)}"></span>
                <div class="act-meta"><div>${esc(a.text)}</div><span>${esc(a.time)}</span></div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderProjects() {
    const statuses = ["All", "Active", "In Review", "Completed"];
    const list = scopedProjects().filter((p) => filters.projects === "All" || p.status === filters.projects);
    return `
      <div class="filter-bar">
        <div class="filter-pills">
          ${statuses.map((s) => `<button class="filter-pill ${filters.projects === s ? "is-active" : ""}" data-filter-group="projects" data-filter-val="${s}">${s}</button>`).join("")}
        </div>
        ${roleMode === "freelancer" ? `<button class="btn-sm-primary" data-modal="new-project">${ICONS.plus} New project</button>` : ""}
      </div>
      ${
        list.length
          ? `<div class="card-grid">
              ${list
                .map((p) => {
                  const pct = projectProgress(p);
                  const c = getClient(p.clientId);
                  const doneCount = p.milestones.filter((m) => m.done).length;
                  return `
                  <article class="project-card" data-open-project="${esc(p.id)}">
                    <div class="card-head-row">
                      <div>
                        <div class="card-eyebrow">${esc(c.company)} · ${esc(p.category)}</div>
                        <h3 class="card-title">${esc(p.title)}</h3>
                      </div>
                      <span class="status-pill ${statusClass(p.status)}">${esc(p.status)}</span>
                    </div>
                    <p class="card-desc">${esc(p.description)}</p>
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:.74rem;color:var(--text-secondary);margin-bottom:6px;">
                        <span>${doneCount}/${p.milestones.length} milestones</span><strong>${pct}%</strong>
                      </div>
                      <div class="progress-track"><div class="progress-fill ${pct === 100 ? "progress-fill--done" : ""}" style="width:${pct}%"></div></div>
                    </div>
                    <div class="card-meta-row"><span>Due ${fmtDate(p.dueDate)}</span><strong>${money(p.budgetUsd)}</strong></div>
                  </article>`;
                })
                .join("")}
            </div>`
          : `<div class="empty-state">No matching projects found.</div>`
      }
    `;
  }

  function renderDeliverables() {
    const statuses = ["All", "Pending Review", "Changes Requested", "Approved"];
    const list = scopedDeliverables().filter((d) => filters.deliverables === "All" || d.status === filters.deliverables);
    return `
      <div class="filter-bar">
        <div class="filter-pills">
          ${statuses.map((s) => `<button class="filter-pill ${filters.deliverables === s ? "is-active" : ""}" data-filter-group="deliverables" data-filter-val="${s}">${s}</button>`).join("")}
        </div>
        ${roleMode === "freelancer" ? `<button class="btn-sm-primary" data-modal="new-deliverable">${ICONS.plus} Upload deliverable</button>` : ""}
      </div>
      ${
        list.length
          ? `<div class="card-grid">
              ${list
                .map((d) => {
                  const p = getProject(d.projectId) || { title: "Project", clientId: "" };
                  const c = getClient(p.clientId);
                  return `
                  <article class="deliverable-card">
                    <div class="del-preview del-preview--${esc(d.accent || "amber")}">
                      ${d.previewUrl ? `<img class="del-preview-img" src="${d.previewUrl}" alt="" />` : ""}
                      <div class="del-preview-overlay">
                        <span class="version-tag">${esc(d.version)}</span>
                        <span class="del-type" style="${d.previewUrl ? "background:rgba(9,9,11,0.72);color:#fff;padding:3px 8px;border-radius:6px;width:fit-content;" : ""}">${esc(d.type)}</span>
                      </div>
                    </div>
                    <div class="card-head-row">
                      <div>
                        <div class="card-eyebrow">${esc(c.company)} · ${esc(p.title)}</div>
                        <h3 class="card-title">${esc(d.title)}</h3>
                      </div>
                      <span class="status-pill ${statusClass(d.status)}">${esc(d.status)}</span>
                    </div>
                    <p class="card-desc">${esc(d.note)}</p>
                    <div class="del-actions">
                      ${d.previewUrl || d.externalUrl ? `<button class="btn-sm-secondary" data-preview-del="${esc(d.id)}">${ICONS.eye} Preview</button>` : ""}
                      ${
                        d.status !== "Approved"
                          ? `<button class="btn-sm-success" data-approve-del="${esc(d.id)}">${ICONS.check} Approve</button>
                             <button class="btn-sm-secondary" data-request-changes="${esc(d.id)}">Changes</button>
                             ${roleMode === "freelancer" ? `<button class="btn-sm-secondary" data-remind-del="${esc(d.id)}" title="Remind client">${ICONS.bell}</button>` : ""}`
                          : `<button class="btn-sm-secondary" data-copy-del="${esc(d.id)}">${ICONS.link} Copy</button>`
                      }
                      <span style="margin-left:auto;align-self:center;font-size:.72rem;color:var(--text-muted)">${esc(d.updatedAt)}</span>
                    </div>
                  </article>`;
                })
                .join("")}
            </div>`
          : `<div class="empty-state">No deliverables match this filter.</div>`
      }
    `;
  }

  function renderInvoices() {
    const statuses = ["All", "Paid", "Pending", "Overdue"];
    const all = scopedInvoices();
    const list = all.filter((i) => filters.invoices === "All" || i.status === filters.invoices);
    const paid = all.filter((i) => i.status === "Paid").reduce((s, i) => s + invoiceGrandTotalUsd(i), 0);
    const pending = all.filter((i) => i.status === "Pending").reduce((s, i) => s + invoiceGrandTotalUsd(i), 0);
    const overdue = all.filter((i) => i.status === "Overdue").reduce((s, i) => s + invoiceGrandTotalUsd(i), 0);

    return `
      <section class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <div class="kpi-card"><div class="kpi-top"><span>Collected</span></div><div class="kpi-value">${money(paid)}</div><div class="kpi-meta kpi-meta--up">${all.filter((i) => i.status === "Paid").length} paid invoices</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>Awaiting Payment</span></div><div class="kpi-value">${money(pending)}</div><div class="kpi-meta">${all.filter((i) => i.status === "Pending").length} pending</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>Overdue</span></div><div class="kpi-value">${money(overdue)}</div><div class="kpi-meta ${overdue ? "kpi-meta--warn" : ""}">${all.filter((i) => i.status === "Overdue").length} need follow-up</div></div>
      </section>

      <div class="filter-bar">
        <div class="filter-pills">
          ${statuses.map((s) => `<button class="filter-pill ${filters.invoices === s ? "is-active" : ""}" data-filter-group="invoices" data-filter-val="${s}">${s}</button>`).join("")}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${roleMode === "freelancer" ? `<button class="btn-sm-secondary" data-export-csv>Export CSV</button><button class="btn-sm-primary" data-modal="new-invoice">${ICONS.plus} Create invoice</button>` : ""}
        </div>
      </div>

      <div class="panel" style="padding:8px 16px;margin-bottom:20px;">
        <div class="table-wrap">
          <table class="studio-table">
            <thead><tr><th>Invoice</th><th>Client / Project</th><th>Due Date</th><th>Total${data.settings.taxRate ? ` (+${data.settings.taxRate}%)` : ""}</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map((inv) => {
                        const c = getClient(inv.clientId);
                        const p = getProject(inv.projectId);
                        return `
                        <tr>
                          <td><strong>${esc(inv.number)}</strong></td>
                          <td><div style="font-weight:500">${esc(c.company)}</div><div style="font-size:.73rem;color:var(--text-muted)">${esc(p ? p.title : "General")}</div></td>
                          <td style="color:var(--text-secondary)">${fmtDate(inv.dueDate)}</td>
                          <td><strong>${money(invoiceGrandTotalUsd(inv))}</strong></td>
                          <td><span class="status-pill ${statusClass(inv.status)}">${esc(inv.status)}</span></td>
                          <td>
                            <div class="row-actions">
                              ${
                                inv.status !== "Paid"
                                  ? `${roleMode === "freelancer" ? `<button class="btn-sm-secondary" data-remind-inv="${esc(inv.id)}" title="WhatsApp / Email reminder">${ICONS.bell} Remind</button>` : ""}
                                     <button class="btn-sm-success" data-pay-inv="${esc(inv.id)}">${roleMode === "client" ? "Pay now" : "Mark paid"}</button>`
                                  : ""
                              }
                              <button class="btn-sm-secondary" data-view-inv="${esc(inv.id)}">${ICONS.print} PDF</button>
                            </div>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px;">No invoices yet — create your first invoice above.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2 class="panel-title">Payment History &amp; Transactions</h2><p class="panel-sub">Milestone payments, confirmations, refunds &amp; cancellations</p></div>
        </div>
        <div class="table-wrap">
          <table class="studio-table">
            <thead><tr><th>Ref</th><th>Type &amp; Method</th><th>Amount</th><th>Status</th><th style="text-align:right">Workflow</th></tr></thead>
            <tbody>
              ${
                (data.workshop && data.workshop.transactions && data.workshop.transactions.length)
                  ? data.workshop.transactions
                      .map(
                        (tx) => `
                      <tr>
                        <td><strong>${esc(tx.txRef)}</strong><div style="font-size:.72rem;color:var(--text-muted)">${esc(tx.date)}</div></td>
                        <td><div>${esc(tx.kind.replace("_", " "))} · ${esc(tx.method)}</div><div style="font-size:.72rem;color:var(--text-muted)">${esc(tx.note)}</div></td>
                        <td><strong>${money((Number(tx.amountInr) || 0) / 84)}</strong></td>
                        <td><span class="status-pill ${tx.status === "Completed" ? "status--approved" : tx.status === "Pending" ? "status--pending" : "status--overdue"}">${esc(tx.status)}</span></td>
                        <td>
                          <div class="row-actions">
                            ${tx.status === "Completed" ? `<button class="btn-sm-secondary" data-tx-action="refund:${esc(tx.id)}">Refund</button>` : ""}
                            ${tx.status === "Pending" ? `<button class="btn-sm-danger" data-tx-action="cancellation:${esc(tx.id)}">Cancel</button>` : ""}
                          </div>
                        </td>
                      </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px;">No transactions recorded yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderClients() {
    const pInfo = getPlanInfo();
    const q = searchQuery.trim().toLowerCase();
    const list = data.clients.filter((c) => {
      if (roleMode === "client" && c.id !== previewClientId) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
    });

    return `
      ${
        pInfo.isStarter
          ? `<div class="beat-banner" style="margin-bottom:14px;">
               <div><strong>Starter Limit (${data.clients.length} / 2 client portals used):</strong> Upgrade to Pro Studio or start a 14-day Free Trial for unlimited clients &amp; custom logo.</div>
               <button type="button" class="btn-sm-primary" data-upgrade-plan="pro">${pInfo.trialUsed ? "Upgrade Pro" : "Start 14-day Trial →"}</button>
             </div>`
          : ""
      }
      <div class="filter-bar">
        <div style="font-size:.86rem;color:var(--text-secondary)">${list.length} client portal${list.length === 1 ? "" : "s"} active${pInfo.whiteLabel ? ` · <span class="verified-chip">Agency White-Label</span>` : ""}</div>
        ${roleMode === "freelancer" ? `<button class="btn-sm-primary" data-modal="new-client">${ICONS.plus} Add client</button>` : ""}
      </div>
      <div class="card-grid">
        ${list
          .map((c) => {
            const pCount = data.projects.filter((p) => p.clientId === c.id).length;
            const billed = data.invoices.filter((i) => i.clientId === c.id).reduce((s, i) => s + invoiceGrandTotalUsd(i), 0);
            return `
            <article class="client-card">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="avatar avatar--${esc(c.color || "amber")}">${initials(c.name)}</span>
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:600;font-size:.96rem">${esc(c.name)}</div>
                  <div style="font-size:.79rem;color:var(--text-secondary)">${esc(c.company)}</div>
                </div>
              </div>
              <div style="font-size:.8rem;color:var(--text-muted)">${esc(c.email)}${c.phone ? ` · +${esc(c.phone)}` : ""}</div>
              <div class="client-stats">
                <div><span>Projects</span><strong>${pCount}</strong></div>
                <div><span>Total Billed</span><strong>${money(billed)}</strong></div>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn-sm-secondary" style="flex:1;justify-content:center" data-preview-client="${esc(c.id)}">Preview portal</button>
                <button class="btn-sm-secondary" data-wa-portal="${esc(c.id)}" title="Share portal on WhatsApp">WhatsApp</button>
                <button class="btn-sm-secondary" data-copy-portal="${esc(c.id)}" title="Copy client portal link">${ICONS.link}</button>
              </div>
            </article>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderSettings() {
    const st = data.settings;
    const pInfo = getPlanInfo();
    const isUsd = data.currency === "USD";
    const planLabel = {
      starter: "Starter (Free · 2 Portals)",
      pro: isUsd ? "Pro Studio ($19/mo)" : "Pro Studio (₹1,599/mo)",
      agency: isUsd ? "Agency ($49/mo)" : "Agency (₹4,116/mo)"
    };
    const activePlanText = pInfo.trialActive
      ? `Pro Trial (${pInfo.daysLeft} day${pInfo.daysLeft === 1 ? "" : "s"} left)`
      : (planLabel[pInfo.effectivePlan] || pInfo.effectivePlan);
    const backendConnected = Boolean(st.supabaseUrl && st.supabaseAnonKey);
    const members = (data.workshop && data.workshop.teamMembers) || [];
    const baseAppUrl = `${window.location.origin}${window.location.pathname}`;
    const agencyUrl = st.customSlug ? `${baseAppUrl}?studio=${encodeURIComponent(st.customSlug)}` : "";

    return `
      <div class="settings-grid">
        <div class="panel">
          <div class="panel-head">
            <div><h2 class="panel-title">Studio Branding</h2><p class="panel-sub">Shows across sidebar, Client View &amp; PDF invoices${pInfo.isStarter ? ` · <span style="color:var(--accent-amber);">Logo &amp; Brand Color need Pro</span>` : ""}</p></div>
          </div>
          <form class="modal-form" id="brandingForm">
            <div style="display:flex;align-items:center;gap:12px;">
              <div class="logo-preview-box">
                ${pInfo.isPro && st.logoDataUrl ? `<img src="${st.logoDataUrl}" alt="Studio logo" />` : `<span style="font-weight:700;font-size:.85rem">${initials(st.studioName)}</span>`}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                ${
                  pInfo.isPro
                    ? `<label class="btn-sm-secondary" style="cursor:pointer;">Upload Logo <input type="file" id="logoFileInput" accept="image/*" hidden /></label>
                       ${st.logoDataUrl ? `<button type="button" class="btn-sm-danger" id="removeLogoBtn">Remove</button>` : ""}`
                    : `<button type="button" class="btn-sm-secondary" data-upgrade-plan="pro">🔒 Upload Custom Logo (Pro)</button>`
                }
                <span style="font-size:.72rem;color:var(--text-muted)">PNG/JPG up to 1MB</span>
              </div>
            </div>
            <div class="modal-grid-2">
              <div class="field"><label class="field-label">Studio name</label><input class="modal-input" name="studioName" value="${esc(st.studioName)}" required /></div>
              <div class="field"><label class="field-label">Tagline</label><input class="modal-input" name="tagline" value="${esc(st.tagline)}" /></div>
            </div>
            <div class="field"><label class="field-label">Business address / GSTIN</label><input class="modal-input" name="businessAddress" value="${esc(st.businessAddress)}" /></div>
            <div class="field">
              <label class="field-label">Accent color ${pInfo.isStarter ? `<span class="status-pill status--pending" style="margin-left:6px;">Pro Feature</span>` : ""}</label>
              <div class="swatch-row">
                ${ACCENT_SWATCHES.map((sw) => `<button type="button" class="swatch-btn ${((pInfo.isPro ? st.accentHex : "#f5b971") === sw.hex) ? "is-active" : ""}" style="background:${sw.hex}" title="${sw.name}${pInfo.isStarter ? " (Pro)" : ""}" data-accent="${sw.hex}"></button>`).join("")}
              </div>
            </div>
            <button type="submit" class="btn-sm-primary" style="align-self:flex-start;">Save branding</button>
          </form>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div><h2 class="panel-title">Payments &amp; Tax</h2><p class="panel-sub">Printed directly on every client invoice</p></div>
          </div>
          <form class="modal-form" id="paymentsForm">
            <div class="field"><label class="field-label">Razorpay / Stripe payment link</label><input class="modal-input" name="paymentLink" value="${esc(st.paymentLink)}" placeholder="https://razorpay.me/@yourstudio" /></div>
            <div class="modal-grid-2">
              <div class="field"><label class="field-label">UPI ID (India)</label><input class="modal-input" name="upiId" value="${esc(st.upiId)}" placeholder="you@upi" /></div>
              <div class="field"><label class="field-label">Tax / GST rate (%)</label><input class="modal-input" name="taxRate" type="number" min="0" max="50" step="0.5" value="${esc(st.taxRate)}" /></div>
            </div>
            <button type="submit" class="btn-sm-primary" style="align-self:flex-start;">Save payment settings</button>
          </form>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div><h2 class="panel-title">Subscription &amp; Entitlements</h2><p class="panel-sub">Active: <strong>${esc(activePlanText)}</strong>${isCloud ? " · Verified Card &amp; UPI Billing" : " · Demo Preview (switch plans freely)"}</p></div>
          </div>
          <div class="plan-pill-row">
            ${[
              ["starter", "Starter · Free", "Max 2 clients · Standard"],
              ["pro", "Pro · ₹1,599/mo", "Unlimited · Logo · 0% Fee"],
              ["agency", "Agency · ₹4,116/mo", "8 seats · White-label · API"]
            ]
              .map(
                ([id, name, desc]) => `
              <button type="button" class="plan-choice ${pInfo.effectivePlan === id ? "is-active" : ""}" data-select-plan="${id}">
                <strong>${name}</strong><span>${desc}</span>
              </button>`
              )
              .join("")}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;">
            <span class="status-pill status--blue">UPI · GPay · PhonePe · Paytm</span>
            <span class="status-pill status--completed">Cards · Visa · Mastercard · RuPay</span>
            ${pInfo.trialActive ? `<span class="status-pill status--approved">Trial active: ${pInfo.daysLeft}d remaining</span>` : ""}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
            ${
              pInfo.isStarter && !pInfo.trialUsed
                ? `<button type="button" class="btn-sm-success" data-start-pro-trial>Start 14-day Pro Trial (Free)</button>`
                : ""
            }
            ${
              isCloud && pInfo.effectivePlan !== "agency"
                ? `<button type="button" class="btn-sm-primary" data-upgrade-plan="${pInfo.effectivePlan === "pro" ? "agency" : "pro"}">Upgrade with Card / UPI →</button>`
                : ""
            }
            <button type="button" class="btn-sm-secondary" id="accountSecurityResetBtn">Send password reset email</button>
          </div>
          ${
            data.workshop && data.workshop.billingHistory && data.workshop.billingHistory.length
              ? `<div class="section-label">Billing History</div>
                 ${data.workshop.billingHistory
                   .map(
                     (b) => `<div class="action-item" style="margin-bottom:6px;"><div class="action-item-info"><strong>${esc(b.plan.toUpperCase())} (${esc(b.cycle)})</strong><span>${esc(b.date)} · ${esc(b.currency)} ${b.amount}</span></div><span class="status-pill status--approved">${esc(b.status)}</span></div>`
                   )
                   .join("")}`
              : ""
          }
        </div>

        <div class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">Agency Team &amp; Seats (${members.length} / 8)</h2>
              <p class="panel-sub">${pInfo.isAgency ? "Invite designers, editors, or managers to share studio portals &amp; tasks" : "Exclusive to Agency plan (up to 8 team member seats)"}</p>
            </div>
            ${pInfo.isAgency ? `<span class="status-pill status--approved">${8 - members.length} seats left</span>` : `<span class="status-pill status--pending">Agency Only</span>`}
          </div>
          ${
            pInfo.isAgency
              ? `${
                  pInfo.isOwner
                    ? `<form class="modal-form" id="inviteTeamForm" style="margin-bottom:12px;">
                         <div class="modal-grid-2">
                           <input class="modal-input" name="memberName" placeholder="Teammate name (e.g. Kabir)" required />
                           <input class="modal-input" name="memberEmail" type="email" placeholder="teammate@studio.com" required />
                         </div>
                         <div style="display:flex;gap:8px;align-items:center;">
                           <select class="modal-select" name="memberRole" style="max-width:210px;">
                             <option value="editor">Editor (Projects, Tasks, Files)</option>
                             <option value="admin">Admin (Full Workspace Access)</option>
                           </select>
                           <button type="submit" class="btn-sm-primary" ${members.length >= 8 ? "disabled" : ""}>${members.length >= 8 ? "Seat limit reached (8/8)" : "+ Invite seat"}</button>
                         </div>
                       </form>`
                    : `<div class="info-strip" style="margin-bottom:10px;">Joined as <strong>${esc(pInfo.workspaceRole.toUpperCase())}</strong>. Only the studio owner can add/remove seats.</div>`
                }
                 <div>
                   ${
                     members.length
                       ? members
                           .map(
                             (m) => `<div class="action-item" style="margin-bottom:6px;flex-wrap:wrap;">
                                <div class="action-item-info">
                                  <strong>${esc(m.name)}</strong>
                                  <span>${esc(m.email)} · <span class="status-pill ${m.status === "active" ? "status--approved" : "status--pending"}">${esc(m.status)}</span></span>
                                </div>
                                ${
                                  pInfo.isOwner
                                    ? `<div style="display:flex;gap:6px;align-items:center;">
                                         <select class="task-status-select" data-team-role="${esc(m.id)}">
                                           <option value="editor" ${m.role === "editor" ? "selected" : ""}>Editor</option>
                                           <option value="admin" ${m.role === "admin" ? "selected" : ""}>Admin</option>
                                         </select>
                                         <button type="button" class="btn-sm-danger" data-team-remove="${esc(m.id)}">Remove</button>
                                       </div>`
                                    : `<span class="status-pill status--blue">${esc(m.role)}</span>`
                                }
                              </div>`
                           )
                           .join("")
                       : `<div style="font-size:.8rem;color:var(--text-muted);padding:10px 0;">No teammates invited yet — add up to 8 members above.</div>`
                   }
                 </div>`
              : `<div class="empty-state" style="padding:20px;">
                   <p style="margin:0 0 10px;">Add up to 8 designers, video editors, and project managers to collaborate inside your Agency workspace.</p>
                   <button type="button" class="btn-sm-primary" data-upgrade-plan="agency">Unlock 8 Team Seats →</button>
                 </div>`
          }
        </div>

        <div class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">Agency White-Label, Branded URL &amp; API</h2>
              <p class="panel-sub">${pInfo.isAgency ? "100% Zero Vela branding across invoices, client portals &amp; webhooks" : "Remove all Vela branding, unlock ?studio= URL &amp; API webhooks"}</p>
            </div>
            ${pInfo.isAgency ? `<span class="verified-chip">White-Label ON</span>` : `<span class="status-pill status--pending">Agency Only</span>`}
          </div>
          ${
            pInfo.isAgency
              ? `<form class="modal-form" id="agencyConfigForm">
                   <div class="modal-grid-2">
                     <div class="field">
                       <label class="field-label">Branded Studio Portal Slug (?studio=)</label>
                       <input class="modal-input" name="customSlug" value="${esc(st.customSlug || "")}" placeholder="e.g. kovastudio" />
                     </div>
                     <div class="field">
                       <label class="field-label">Custom Domain Request (CNAME)</label>
                       <input class="modal-input" name="customDomain" value="${esc(st.customDomain || "")}" placeholder="portal.youragency.com" />
                     </div>
                   </div>
                   ${
                     agencyUrl
                       ? `<div class="invite-box" style="margin-top:0;">
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                              <span style="font-size:.76rem;color:var(--text-secondary);">Live White-Label Hub: <code>${esc(agencyUrl)}</code></span>
                              <div style="display:flex;gap:6px;">
                                <button type="button" class="btn-sm-secondary" id="copyAgencyUrlBtn">Copy URL</button>
                                <a class="btn-sm-secondary" href="${esc(agencyUrl)}" target="_blank" rel="noopener">Preview Hub →</a>
                              </div>
                            </div>
                          </div>`
                       : ""
                   }
                   <div class="field">
                     <label class="field-label">Automation Webhook URL (Zapier / Make / n8n)</label>
                     <input class="modal-input" name="webhookUrl" type="url" value="${esc(st.webhookUrl || "")}" placeholder="https://hooks.zapier.com/..." />
                     <span style="font-size:.72rem;color:var(--text-muted);">Fires automatically on invoice payments &amp; deliverable approvals.</span>
                   </div>
                   <div class="field">
                     <label class="field-label">Agency API Key</label>
                     <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                       <input class="modal-input" id="agencyApiKeyInput" readonly value="${esc(st.apiKey || "Click Generate Key →")}" style="flex:1;min-width:180px;font-family:monospace;font-size:.8rem;" />
                       <button type="button" class="btn-sm-secondary" id="regenApiKeyBtn">Generate / Rotate Key</button>
                       ${st.apiKey ? `<button type="button" class="btn-sm-secondary" id="copyApiKeyBtn">Copy</button>` : ""}
                     </div>
                   </div>
                   <div style="display:flex;gap:8px;flex-wrap:wrap;">
                     <button type="submit" class="btn-sm-primary">Save Agency settings</button>
                     ${st.webhookUrl ? `<button type="button" class="btn-sm-secondary" id="testWebhookBtn">Send Test Webhook</button>` : ""}
                   </div>
                 </form>`
              : `<div class="empty-state" style="padding:20px;">
                   <p style="margin:0 0 10px;">Agency removes "Powered by Vela Workshop" from every invoice &amp; portal, unlocks <code>?studio=yourname</code>, Webhook triggers, and Studio API keys.</p>
                   <button type="button" class="btn-sm-primary" data-upgrade-plan="agency">Launch Agency (₹4,116/mo) →</button>
                 </div>`
          }
        </div>

        <div class="panel">
          <div class="panel-head">
            <div><h2 class="panel-title">Cloud Backend &amp; Backups</h2><p class="panel-sub">${backendConnected ? "Supabase credentials saved" : "Local storage active · Ready for Supabase"}</p></div>
          </div>
          <form class="modal-form" id="backendForm" style="margin-bottom:14px;">
            <div class="field"><label class="field-label">Supabase Project URL (optional)</label><input class="modal-input" name="supabaseUrl" value="${esc(st.supabaseUrl)}" placeholder="https://xxxx.supabase.co" /></div>
            <div class="field"><label class="field-label">Supabase Anon Key (optional)</label><input class="modal-input" name="supabaseAnonKey" value="${esc(st.supabaseAnonKey)}" placeholder="eyJhbGci..." /></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="submit" class="btn-sm-secondary">Save keys</button>
              <a class="btn-sm-secondary" href="supabase-schema.sql" download="supabase-schema.sql">Download SQL schema</a>
            </div>
          </form>
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border);">
            <button type="button" class="btn-sm-secondary" data-export-json>Export JSON backup</button>
            <label class="btn-sm-secondary" style="cursor:pointer;">Import JSON <input type="file" id="importJsonInput" accept=".json" hidden /></label>
            <button type="button" class="btn-sm-secondary" data-export-csv>Invoices CSV</button>
            <button type="button" class="btn-sm-secondary" data-load-starter>Load starter sample</button>
            <button type="button" class="btn-sm-danger" data-reset-demo>Reset demo</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ======================================================================
     Shell Renderer
     ====================================================================== */

  function workshopCtx() {
    return {
      data, session, isCloud, roleMode, searchQuery, planInfo: getPlanInfo(),
      esc, uid, money, initials, safeUrl, saveData, renderShell,
      showModal, closeModal, toast,
      setActivePage: (page) => { activePage = page; renderShell(); },
      reloadCloud: async () => {
        if (isCloud && window.VelaCloud) {
          const sbS = await window.VelaCloud.getSession();
          if (sbS && sbS.user) {
            const fresh = await window.VelaCloud.loadWorkspace(sbS.user);
            if (fresh) { data = fresh; ensureSettings(data); saveData(); renderShell(); }
          }
        }
      }
    };
  }

  function isAdminAccess() {
    const email = String((session && session.email) || "").toLowerCase();
    const profRole = data && data.workshop && data.workshop.profile && data.workshop.profile.role;
    return email === "akshay80775@gmail.com" || profRole === "admin";
  }

  function renderShell() {
    const el = root();
    if (!el || !session) return;
    ensureSettings(data);
    applyBranding();

    const ctx = workshopCtx();
    const ws = window.VelaWorkshop;
    const pendingReviews = scopedDeliverables().filter((d) => d.status === "Pending Review").length;
    const unpaidCount = scopedInvoices().filter((i) => i.status === "Overdue" || i.status === "Pending").length;
    const unreadDm = ws ? ws.unreadMessageCount(ctx) : 0;
    const openBidCount = ((data.workshop && data.workshop.proposals) || []).filter((p) => p.status === "Submitted" || p.status === "Negotiating").length;
    const isAdmin = isAdminAccess();

    const navGroups = publicPortalSlug
      ? [
          {
            label: "Client Portal",
            items: [
              { id: "overview", label: "Overview", icon: ICONS.overview },
              { id: "projects", label: "Projects & Milestones", icon: ICONS.projects },
              { id: "deliverables", label: "Approve Deliverables", icon: ICONS.deliverables, badge: pendingReviews || null },
              { id: "invoices", label: "Invoices & UPI Pay", icon: ICONS.invoices, badge: unpaidCount || null, danger: scopedInvoices().some((i) => i.status === "Overdue") }
            ]
          }
        ]
      : roleMode === "client"
      ? [
          {
            label: "Hiring Pipeline",
            items: [
              { id: "overview", label: "Home (Hiring)", icon: ICONS.overview },
              { id: "services", label: "Talent & Packages", icon: ICONS.clients },
              { id: "jobs", label: "My Jobs (Post)", icon: ICONS.search },
              { id: "proposals", label: "Applicant Bids", icon: ICONS.deliverables, badge: openBidCount || null }
            ]
          },
          {
            label: "Active Hires",
            items: [
              { id: "projects", label: "Hired Projects", icon: ICONS.projects },
              { id: "deliverables", label: "Approve Files", icon: ICONS.deliverables, badge: pendingReviews || null },
              { id: "invoices", label: "Invoices & UPI", icon: ICONS.invoices, badge: unpaidCount || null, danger: scopedInvoices().some((i) => i.status === "Overdue") },
              { id: "messages", label: "Messages", icon: ICONS.bell, badge: unreadDm || null }
            ]
          },
          {
            label: "Account",
            items: [
              { id: "profile", label: "Company & Safety", icon: ICONS.clients },
              { id: "settings", label: "Plans & Billing", icon: ICONS.settings },
              { id: "support", label: "Help & Support", icon: ICONS.overview },
              ...(isAdmin ? [{ id: "admin", label: "Admin Dashboard", icon: ICONS.settings }] : [])
            ]
          }
        ]
      : [
          {
            label: "Studio Work",
            items: [
              { id: "overview", label: "Overview", icon: ICONS.overview },
              { id: "projects", label: "Projects & Tasks", icon: ICONS.projects },
              { id: "deliverables", label: "Deliverables", icon: ICONS.deliverables, badge: pendingReviews || null },
              { id: "invoices", label: "Invoices & UPI", icon: ICONS.invoices, badge: unpaidCount || null, danger: scopedInvoices().some((i) => i.status === "Overdue") },
              { id: "clients", label: "Clients", icon: ICONS.clients }
            ]
          },
          {
            label: "Marketplace (0 Connects)",
            items: [
              { id: "jobs", label: "Find Work", icon: ICONS.search },
              { id: "proposals", label: "My Proposals", icon: ICONS.deliverables },
              { id: "services", label: "My Services & Talent", icon: ICONS.clients },
              { id: "messages", label: "Messages", icon: ICONS.bell, badge: unreadDm || null }
            ]
          },
          {
            label: "Account",
            items: [
              { id: "profile", label: "Profile & Safety", icon: ICONS.clients },
              { id: "settings", label: "Settings & Plans", icon: ICONS.settings },
              { id: "support", label: "Help & Support", icon: ICONS.overview },
              ...(isAdmin ? [{ id: "admin", label: "Admin Dashboard", icon: ICONS.settings }] : [])
            ]
          }
        ];

    if (roleMode === "client" && activePage === "clients") activePage = "overview";
    if (activePage === "admin" && !isAdmin) activePage = "overview";
    el.classList.toggle("is-client-mode", roleMode === "client" && !publicPortalSlug);

    const titles = {
      overview: ["Overview", roleMode === "client" ? "Client Portal View" : "Your workshop at a glance"],
      projects: ["Projects, Tasks & Contracts", "Milestones, tasks, signed agreements & threads"],
      deliverables: ["Deliverables", "Uploads, previews & one-click approvals"],
      invoices: ["Invoices & Payments", "INR billing, payment history, refunds & PDFs"],
      clients: ["Clients", "Manage branded client portals & links"],
      jobs: ["Job Marketplace", "Find hourly & fixed work, bookmark, and apply"],
      proposals: ["Proposals & Bids", "Cover letters, negotiations & offer approvals"],
      services: ["Talent & Service Packages", "Search verified freelancers, packages & add-ons"],
      messages: ["Messages", "Real-time 1-to-1 chat & file sharing"],
      profile: ["Profile, Reviews & Trust", "Portfolio gallery, ratings & safety center"],
      settings: ["Settings & Subscriptions", "Branding, UPI, Razorpay checkout, security & backups"],
      support: ["Help & Support", "FAQs, help centre & technical issue reporting"],
      admin: ["Admin Dashboard", "Platform analytics, users, disputes & transactions"]
    };

    let bodyHtml = "";
    if (activePage === "overview") bodyHtml = renderOverview();
    else if (activePage === "projects") bodyHtml = renderProjects();
    else if (activePage === "deliverables") bodyHtml = renderDeliverables();
    else if (activePage === "invoices") bodyHtml = renderInvoices();
    else if (activePage === "clients") bodyHtml = renderClients();
    else if (activePage === "settings") bodyHtml = renderSettings();
    else if (activePage === "jobs" && ws) bodyHtml = ws.renderJobs(ctx);
    else if (activePage === "proposals" && ws) bodyHtml = ws.renderProposals(ctx);
    else if (activePage === "services" && ws) bodyHtml = ws.renderTalentAndServices(ctx);
    else if (activePage === "messages" && ws) bodyHtml = ws.renderMessages(ctx);
    else if (activePage === "profile" && ws) bodyHtml = ws.renderProfileHub(ctx);
    else if (activePage === "support" && ws) bodyHtml = ws.renderSupport(ctx);
    else if (activePage === "admin" && ws) bodyHtml = ws.renderAdmin(ctx);

    const theme = window.VelaUI ? window.VelaUI.getTheme() : "dark";
    const pInfo = getPlanInfo();
    const previewClient = previewClientId ? getClient(previewClientId) : null;
    const clientBannerLabel = previewClient && previewClient.name ? previewClient.company : data.settings.studioName;
    const studiosAvail = (data.settings.availableStudios || []).length > 1 ? data.settings.availableStudios : null;
    const planChipLabel = pInfo.trialActive
      ? `Pro Trial (${pInfo.daysLeft}d)`
      : pInfo.effectivePlan === "agency"
      ? "Agency · White-Label"
      : pInfo.effectivePlan === "pro"
      ? "Pro Studio"
      : "Starter Free";

    el.innerHTML = `
      <div class="sidebar-scrim" data-close-nav></div>
      <aside class="studio-sidebar" aria-label="Workspace navigation">
        <div class="studio-brand">
          ${studioBrandMarkHtml()}
          <div class="studio-brand-text">
            <strong>${esc(data.settings.studioName)}</strong>
            <span>${esc(data.settings.tagline)}</span>
          </div>
        </div>

        ${
          studiosAvail && !publicPortalSlug
            ? `<div style="margin-bottom:8px;">
                 <select class="currency-select" id="studioWorkspaceSelect" style="width:100%;" aria-label="Switch studio workspace">
                   ${studiosAvail.map((s) => `<option value="${esc(s.studioId)}" ${s.studioId === data.settings.activeStudioId ? "selected" : ""}>${esc(s.studioName)} (${esc(s.role)})</option>`).join("")}
                 </select>
               </div>`
            : ""
        }

        ${
          publicPortalSlug
            ? ""
            : `<div class="role-switch" role="group" aria-label="View mode">
                 <button class="role-btn ${roleMode === "freelancer" ? "is-active" : ""}" data-role="freelancer">Freelancer</button>
                 <button class="role-btn ${roleMode === "client" ? "is-active" : ""}" data-role="client">Hiring (Client)</button>
               </div>`
        }

        <nav class="studio-nav">
          ${navGroups
            .map(
              (g) => `
            <div class="nav-group-label">${g.label}</div>
            ${g.items
              .map(
                (n) => `
              <button class="nav-item ${activePage === n.id ? "is-active" : ""}" data-nav="${n.id}">
                ${n.icon}
                <span>${n.label}</span>
                ${n.badge ? `<span class="nav-badge ${n.danger ? "nav-badge--danger" : ""}">${n.badge}</span>` : ""}
              </button>`
              )
              .join("")}`
            )
            .join("")}
        </nav>

        <div class="sidebar-footer">
          <div style="font-size:.69rem;font-weight:600;padding:5px 9px;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:6px;background:${isCloud || publicPortalSlug ? "rgba(45,212,167,0.12)" : "var(--surface)"};color:${isCloud || publicPortalSlug ? "var(--accent-success)" : "var(--text-muted)"};border:1px solid ${isCloud || publicPortalSlug ? "rgba(45,212,167,0.28)" : "var(--border)"};">
            <span style="display:flex;align-items:center;gap:6px;"><span style="width:6px;height:6px;border-radius:50%;background:currentColor;"></span>${publicPortalSlug ? "Live Client Portal" : isCloud ? "Cloud Synced" : "Demo Ready"}</span>
            <span style="opacity:.85;">${esc(planChipLabel)}</span>
          </div>
          ${(publicPortalSlug || roleMode === "client") && !pInfo.whiteLabel ? `<div style="font-size:.67rem;text-align:center;color:var(--text-muted);padding:2px 0;">Powered by Vela Workshop</div>` : ""}
          <div class="sidebar-mini-actions">
            <button class="mini-pill-btn" data-toggle-theme>${ICONS.sun} ${theme === "dark" ? "Light" : "Dark"}</button>
            ${publicPortalSlug ? "" : `<button class="mini-pill-btn" data-back-landing title="View public landing & pricing page">Website</button>`}
          </div>
          <div class="sidebar-user">
            <span class="avatar">${esc(session.initials)}</span>
            <div class="sidebar-user-meta">
              <strong>${esc(session.name)}</strong>
              <span>${esc(session.email)}</span>
            </div>
            ${publicPortalSlug ? "" : `<button class="signout-icon-btn" data-signout title="Sign out" aria-label="Sign out">${ICONS.logout}</button>`}
          </div>
        </div>
      </aside>

      <div class="studio-main">
        ${
          roleMode === "client"
            ? `<div class="client-banner">
                <div class="client-banner-left">
                  <span class="client-banner-dot"></span>
                  <strong>${publicPortalSlug || explicitClientPreview ? "Client Portal:" : "Hiring Mode · 0% Client Fee:"}</strong>
                  ${
                    data.clients.length && !publicPortalSlug
                      ? `<select class="client-select" id="previewClientSelect" aria-label="Filter by client portal">
                           <option value="__all__" ${!explicitClientPreview ? "selected" : ""}>All Active Hires &amp; Jobs</option>
                           ${data.clients.map((c) => `<option value="${esc(c.id)}" ${explicitClientPreview && c.id === previewClientId ? "selected" : ""}>Portal: ${esc(c.company)} (${esc(c.name)})</option>`).join("")}
                         </select>`
                      : `<span>${esc(session.name)}</span>`
                  }
                </div>
                ${
                  publicPortalSlug
                    ? ""
                    : `<div style="display:flex;gap:8px;align-items:center;">
                         <button class="btn-sm-primary" data-ws-modal="post-job" style="height:28px;font-size:.74rem;">+ Post a Job</button>
                         <button class="btn-sm-secondary" data-role="freelancer" style="height:28px;font-size:.74rem;">Switch to Freelancer</button>
                       </div>`
                }
              </div>`
            : ""
        }

        <header class="studio-header">
          <div class="header-left">
            <button class="mobile-menu-btn" data-open-nav aria-label="Open menu">${ICONS.menu}</button>
            <div>
              <h1 class="page-title">${(titles[activePage] || titles.overview)[0]}</h1>
              <p class="page-subtitle">${roleMode === "client" ? `Viewing as ${esc(clientBannerLabel)}` : (titles[activePage] || titles.overview)[1]}</p>
            </div>
          </div>

          <div class="header-right">
            ${
              activePage !== "settings" && activePage !== "support" && activePage !== "admin"
                ? `<div class="search-box">${ICONS.search}<input id="studioSearch" type="search" placeholder="Search platform…" value="${esc(searchQuery)}" aria-label="Search platform" /><button type="button" class="kbd-trigger" id="cmdkTrigger" title="Command Palette (Ctrl+K)">⌘K</button></div>`
                : ""
            }
            ${ws && !publicPortalSlug ? ws.renderNotificationBell(ctx) : ""}
            <select class="currency-select" id="currencySelect" aria-label="Currency">
              ${Object.entries(data.exchangeRates).map(([code, info]) => `<option value="${code}" ${data.currency === code ? "selected" : ""}>${info.label}</option>`).join("")}
            </select>
            ${
              roleMode === "freelancer"
                ? activePage === "settings"
                  ? `<button class="btn-sm-secondary" data-back-landing>View pricing</button>`
                  : `<button class="btn-sm-primary" data-modal="${activePage === "invoices" ? "new-invoice" : activePage === "clients" ? "new-client" : activePage === "deliverables" ? "new-deliverable" : "new-project"}">${ICONS.plus} ${activePage === "invoices" ? "Invoice" : activePage === "clients" ? "Client" : activePage === "deliverables" ? "Upload" : "New project"}</button>`
                : explicitClientPreview && previewClientId
                ? `<button class="btn-sm-secondary" data-copy-portal="${esc(previewClientId)}">${ICONS.link} Share link</button>`
                : `<button class="btn-sm-primary" data-ws-modal="post-job">+ Post a job</button>`
            }
          </div>
        </header>

        <main class="studio-content">${bodyHtml}</main>
      </div>
    `;

    bindDynamicControls();
    if (ws) ws.bindDynamic(ctx);
  }

  function bindDynamicControls() {
    const searchEl = document.getElementById("studioSearch");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderShell();
        const nextSearch = document.getElementById("studioSearch");
        if (nextSearch) {
          nextSearch.focus();
          try { nextSearch.setSelectionRange(pos, pos); } catch (err) {}
        }
      });
    }

    const curEl = document.getElementById("currencySelect");
    if (curEl) {
      curEl.addEventListener("change", (e) => {
        data.currency = e.target.value;
        saveData();
        if (isCloud && !publicPortalSlug && window.VelaCloud) {
          window.VelaCloud.updateSettings(data.settings, data.currency);
        }
        renderShell();
        toast(`Currency switched to ${data.currency}`, "info");
      });
    }

    const prevSel = document.getElementById("previewClientSelect");
    if (prevSel) {
      prevSel.addEventListener("change", (e) => {
        if (e.target.value === "__all__") {
          explicitClientPreview = false;
        } else {
          explicitClientPreview = true;
          previewClientId = e.target.value;
        }
        renderShell();
      });
    }

    // Settings forms
    const brandForm = document.getElementById("brandingForm");
    if (brandForm) {
      brandForm.addEventListener("submit", (e) => {
        e.preventDefault();
        data.settings.studioName = brandForm.studioName.value.trim() || "Vela Workshop";
        data.settings.tagline = brandForm.tagline.value.trim() || "Client Portal";
        data.settings.businessAddress = brandForm.businessAddress.value.trim();
        saveData();
        if (isCloud && window.VelaCloud) window.VelaCloud.updateSettings(data.settings, data.currency);
        renderShell();
        toast("Studio branding updated!", "success");
      });
    }

    const logoInput = document.getElementById("logoFileInput");
    if (logoInput) {
      logoInput.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 1024 * 1024) {
          toast("Please choose an image under 1MB", "error");
          return;
        }
        if (isCloud && window.VelaCloud) {
          const uploadedUrl = await window.VelaCloud.uploadAssetFile(file);
          if (uploadedUrl) {
            data.settings.logoDataUrl = uploadedUrl;
            await window.VelaCloud.updateSettings(data.settings, data.currency);
            saveData();
            renderShell();
            toast("Logo uploaded to cloud storage!", "success");
            return;
          }
        }
        const reader = new FileReader();
        reader.onload = () => {
          data.settings.logoDataUrl = String(reader.result);
          saveData();
          renderShell();
          toast("Studio logo uploaded!", "success");
        };
        reader.readAsDataURL(file);
      });
    }

    const rmLogo = document.getElementById("removeLogoBtn");
    if (rmLogo) {
      rmLogo.addEventListener("click", () => {
        data.settings.logoDataUrl = "";
        saveData();
        if (isCloud && window.VelaCloud) window.VelaCloud.updateSettings(data.settings, data.currency);
        renderShell();
        toast("Logo removed", "info");
      });
    }

    const payForm = document.getElementById("paymentsForm");
    if (payForm) {
      payForm.addEventListener("submit", (e) => {
        e.preventDefault();
        data.settings.paymentLink = payForm.paymentLink.value.trim();
        data.settings.upiId = payForm.upiId.value.trim();
        data.settings.taxRate = Math.max(0, Math.min(50, Number(payForm.taxRate.value) || 0));
        saveData();
        if (isCloud && window.VelaCloud) window.VelaCloud.updateSettings(data.settings, data.currency);
        renderShell();
        toast("Payment & tax settings saved!", "success");
      });
    }

    const backForm = document.getElementById("backendForm");
    if (backForm) {
      backForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const url = backForm.supabaseUrl.value.trim();
        const key = backForm.supabaseAnonKey.value.trim();
        data.settings.supabaseUrl = url;
        data.settings.supabaseAnonKey = key;
        if (window.VelaCloud) window.VelaCloud.saveKeys(url, key);
        saveData();
        if (url && key) {
          toast("Supabase connected! Sign out & sign in to sync your live cloud account.", "success", 4500);
        } else {
          isCloud = false;
          toast("Cloud keys cleared — back in Local Mode.", "info");
        }
        renderShell();
      });
    }

    const secReset = document.getElementById("accountSecurityResetBtn");
    if (secReset) {
      secReset.addEventListener("click", async () => {
        if (!isCloud || !window.VelaCloud) { toast("Password reset sends a real email when signed into cloud mode.", "info"); return; }
        const { error } = await window.VelaCloud.resetPassword(session.email);
        if (error) toast(error.message || "Rate limit reached — try again shortly.", "error");
        else toast(`Password reset link sent to ${session.email}`, "success");
      });
    }

    const wsSel = document.getElementById("studioWorkspaceSelect");
    if (wsSel) {
      wsSel.addEventListener("change", async (e) => {
        if (isCloud && window.VelaCloud) {
          window.VelaCloud.switchStudioWorkspace(e.target.value);
          toast("Switching studio workspace…", "info");
          await openStudio(session);
        }
      });
    }

    const inviteForm = document.getElementById("inviteTeamForm");
    if (inviteForm) {
      inviteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!requirePlan("agency", "Team seats unlock on Agency plan.")) return;
        const members = (data.workshop && data.workshop.teamMembers) || [];
        if (members.length >= 8) { toast("Agency supports up to 8 team member seats.", "error"); return; }
        const name = inviteForm.memberName.value.trim();
        const email = inviteForm.memberEmail.value.trim().toLowerCase();
        const role = inviteForm.memberRole.value === "admin" ? "admin" : "editor";
        if (!email) return;
        if (members.some((m) => m.email.toLowerCase() === email)) { toast("Teammate is already invited.", "info"); return; }
        let newMember = { id: uid("mem"), name: name || email.split("@")[0], email, role, status: "invited", createdAt: new Date().toISOString().slice(0, 10) };
        if (isCloud && window.VelaCloud) {
          const res = await window.VelaCloud.inviteTeamMember(email, name, role);
          if (res.error || !res.data) { toast(res.error || "Could not invite teammate", "error"); return; }
          newMember = res.data;
        }
        (data.workshop.teamMembers ||= []).push(newMember);
        logActivity(`Invited teammate ${newMember.name} (${role})`, "success");
        saveData();
        renderShell();
        toast(`Seat assigned to ${newMember.email}! They get access on sign-in.`, "success");
      });
    }

    const agencyForm = document.getElementById("agencyConfigForm");
    if (agencyForm) {
      agencyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!requirePlan("agency", "Agency branding & webhook configuration require the Agency plan.")) return;
        data.settings.customSlug = agencyForm.customSlug.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 36);
        data.settings.customDomain = agencyForm.customDomain.value.trim();
        data.settings.webhookUrl = agencyForm.webhookUrl.value.trim();
        if (isCloud && window.VelaCloud) {
          const res = await window.VelaCloud.updateSettings(data.settings, data.currency);
          if (res && !res.ok) { toast(res.error || "Could not save slug (may already be taken)", "error"); return; }
        }
        saveData();
        renderShell();
        toast("Agency portal & webhook settings saved!", "success");
      });
    }

    const regenKeyBtn = document.getElementById("regenApiKeyBtn");
    if (regenKeyBtn) {
      regenKeyBtn.addEventListener("click", async () => {
        if (!requirePlan("agency", "Studio API keys unlock on the Agency plan.")) return;
        if (isCloud && window.VelaCloud) {
          const res = await window.VelaCloud.regenerateApiKey();
          if (!res || !res.ok) { toast((res && res.error) || "Could not generate API key", "error"); return; }
          data.settings.apiKey = res.apiKey;
        } else {
          data.settings.apiKey = `vw_live_${uid("key")}_${Math.random().toString(36).slice(2, 10)}`;
        }
        saveData();
        renderShell();
        toast("New Agency API key generated!", "success");
      });
    }

    const copyKeyBtn = document.getElementById("copyApiKeyBtn");
    if (copyKeyBtn) {
      copyKeyBtn.addEventListener("click", () => copyText(data.settings.apiKey || "", "Copied Agency API key!"));
    }

    const copyAgencyBtn = document.getElementById("copyAgencyUrlBtn");
    if (copyAgencyBtn) {
      copyAgencyBtn.addEventListener("click", () => {
        const u = `${window.location.origin}${window.location.pathname}?studio=${encodeURIComponent(data.settings.customSlug || "")}`;
        copyText(u, "Copied White-Label Agency Hub link!");
      });
    }

    const testHookBtn = document.getElementById("testWebhookBtn");
    if (testHookBtn) {
      testHookBtn.addEventListener("click", async () => {
        if (!requirePlan("agency", "Webhooks require the Agency plan.")) return;
        if (!window.VelaCloud) return;
        const res = await window.VelaCloud.triggerWebhook(data.settings.webhookUrl, "studio.test_ping", { studio: data.settings.studioName });
        toast(res.ok ? "Test webhook event dispatched!" : (res.error || "Enter a valid https:// webhook URL"), res.ok ? "success" : "error");
      });
    }

    const importInput = document.getElementById("importJsonInput");
    if (importInput) {
      importInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            if (!parsed.clients || !parsed.projects || !parsed.invoices) throw new Error("Invalid");
            data = ensureSettings(parsed);
            saveData();
            renderShell();
            toast("Workspace backup restored!", "success");
          } catch (err) {
            toast("Invalid backup JSON file", "error");
          }
        };
        reader.readAsText(file);
      });
    }
  }

  /* ======================================================================
     Modals & Drawers
     ====================================================================== */

  function closeModal() {
    modalRoot().innerHTML = "";
  }

  function showModal(html, isDrawer = false) {
    modalRoot().innerHTML = `
      <div class="modal-backdrop ${isDrawer ? "is-drawer" : ""}" data-modal-backdrop>
        <div class="modal-card" role="dialog" aria-modal="true">${html}</div>
      </div>`;
  }

  async function activateProTrial() {
    const pInfo = getPlanInfo();
    if (pInfo.trialUsed) { toast("14-day Pro Trial has already been used on this studio.", "info"); return; }
    if (isCloud && window.VelaCloud) {
      const res = await window.VelaCloud.startProTrial();
      if (!res || !res.ok) { toast((res && res.error) || "Could not start trial", "error"); return; }
      data.settings.trialEndsAt = res.trialEndsAt;
      data.settings.effectivePlan = "pro";
    } else {
      data.settings.trialEndsAt = new Date(Date.now() + 14 * 86400000).toISOString();
      data.settings.effectivePlan = "pro";
    }
    data.settings.trialUsed = true;
    logActivity("Started 14-day Pro Studio free trial", "success");
    saveData();
    closeModal();
    renderShell();
    toast("14-Day Pro Studio Trial active! Unlimited portals, custom logo & 0% fee unlocked.", "success", 5000);
  }

  function openUpgradeModal(defaultPlan = "pro", reasonMsg = "") {
    let selPlan = defaultPlan === "agency" ? "agency" : "pro";
    let selCycle = "monthly";
    let selCur = data.currency === "USD" ? "USD" : "INR";
    const pInfo = getPlanInfo();

    const prices = {
      pro: { monthly: { INR: "₹1,599", USD: "$19" }, yearly: { INR: "₹15,350", USD: "$182" } },
      agency: { monthly: { INR: "₹4,116", USD: "$49" }, yearly: { INR: "₹39,514", USD: "$470" } }
    };

    const draw = () => {
      const label = prices[selPlan][selCycle][selCur];
      showModal(`
        <div class="modal-head">
          <div>
            <div class="card-eyebrow">Secure Checkout · Razorpay</div>
            <h2>Upgrade to ${selPlan === "agency" ? "Agency" : "Pro Studio"}</h2>
          </div>
          <button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <div class="modal-form">
          ${reasonMsg ? `<div class="beat-banner" style="margin:0;padding:10px 12px;font-size:.8rem;"><span>🔒 ${esc(reasonMsg)}</span></div>` : ""}
          <div class="modal-grid-2">
            <button type="button" class="plan-choice ${selPlan === "pro" ? "is-active" : ""}" data-chk-plan="pro">
              <strong>Pro Studio</strong><span>Unlimited clients, logo &amp; 0% fee</span>
            </button>
            <button type="button" class="plan-choice ${selPlan === "agency" ? "is-active" : ""}" data-chk-plan="agency">
              <strong>Agency</strong><span>8 seats, white-label &amp; API</span>
            </button>
          </div>
          <div class="modal-grid-2">
            <div class="lp-bill-toggle" style="width:100%;justify-content:center;">
              <button type="button" class="${selCycle === "monthly" ? "is-active" : ""}" data-chk-cycle="monthly" style="flex:1">Monthly</button>
              <button type="button" class="${selCycle === "yearly" ? "is-active" : ""}" data-chk-cycle="yearly" style="flex:1">Yearly -20%</button>
            </div>
            <div class="lp-bill-toggle" style="width:100%;justify-content:center;">
              <button type="button" class="${selCur === "INR" ? "is-active" : ""}" data-chk-cur="INR" style="flex:1">INR ₹ (UPI+Card)</button>
              <button type="button" class="${selCur === "USD" ? "is-active" : ""}" data-chk-cur="USD" style="flex:1">USD $ (Card)</button>
            </div>
          </div>
          <div class="info-strip" style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <strong style="color:var(--text-primary);font-size:1.15rem;">${label}</strong>
              <span style="font-size:.76rem;color:var(--text-muted)"> / ${selCycle === "yearly" ? "year" : "month"}</span>
            </div>
            <div style="font-size:.72rem;color:var(--accent-success);font-weight:600;">
              ${selCur === "INR" ? "UPI · Cards · NetBanking" : "International Cards"}
            </div>
          </div>
          <div id="checkoutStatusMsg" style="font-size:.78rem;color:var(--text-muted);line-height:1.45;"></div>
          <div id="manualUpiFallbackBox" hidden class="invite-box" style="margin-top:4px;"></div>
          <div class="modal-actions">
            <button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button>
            ${selPlan === "pro" && pInfo.isStarter && !pInfo.trialUsed ? `<button type="button" class="btn-sm-success" id="startProTrialBtn">Start 14-day Free Trial</button>` : ""}
            <button type="button" class="btn-sm-primary" id="startRzpBtn">Pay ${label} securely →</button>
          </div>
        </div>
      `);

      const trialBtn = document.getElementById("startProTrialBtn");
      if (trialBtn) trialBtn.addEventListener("click", activateProTrial);

      modalRoot().querySelectorAll("[data-chk-plan]").forEach((b) =>
        b.addEventListener("click", () => { selPlan = b.dataset.chkPlan; draw(); })
      );
      modalRoot().querySelectorAll("[data-chk-cycle]").forEach((b) =>
        b.addEventListener("click", () => { selCycle = b.dataset.chkCycle; draw(); })
      );
      modalRoot().querySelectorAll("[data-chk-cur]").forEach((b) =>
        b.addEventListener("click", () => { selCur = b.dataset.chkCur; draw(); })
      );

      document.getElementById("startRzpBtn").addEventListener("click", async () => {
        const msgEl = document.getElementById("checkoutStatusMsg");
        const payBtn = document.getElementById("startRzpBtn");
        payBtn.disabled = true;
        msgEl.textContent = "Connecting to secure Card + UPI checkout…";

        const { data: ord, error } = await window.VelaCloud.invokeCheckout({
          action: "create_order",
          plan: selPlan,
          billingCycle: selCycle,
          currency: selCur
        });

        if (error || !ord || !ord.orderId) {
          payBtn.disabled = false;
          msgEl.style.color = "var(--accent-amber)";
          msgEl.textContent = error || "Razorpay automated checkout awaits API secrets. Use instant Direct UPI activation below:";
          const upiBox = document.getElementById("manualUpiFallbackBox");
          if (upiBox) {
            const upiAddr = (data.settings.upiId || "velaworkshop@upi").trim();
            const inrNum = selPlan === "agency" ? (selCycle === "yearly" ? 39514 : 4116) : (selCycle === "yearly" ? 15350 : 1599);
            const upiUrl = `upi://pay?pa=${encodeURIComponent(upiAddr)}&pn=Vela%20Workshop&am=${inrNum}&cu=INR&tn=${encodeURIComponent(selPlan.toUpperCase() + "_" + selCycle)}`;
            upiBox.hidden = false;
            upiBox.innerHTML = `
              <strong style="font-size:.82rem;">Pay Now via Direct UPI (${inrNum.toLocaleString("en-IN")} INR)</strong>
              <span style="font-size:.75rem;color:var(--text-secondary);">Pay to <strong>${esc(upiAddr)}</strong> and paste your 12-digit UTR/Transaction ID for instant Admin activation:</span>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <a class="btn-sm-secondary" href="${esc(upiUrl)}">Open UPI App (₹${inrNum.toLocaleString("en-IN")})</a>
                <input class="modal-input" id="manualUpiRefInput" placeholder="12-digit UPI UTR / Ref #" style="flex:1;min-width:150px;height:32px;" />
                <button type="button" class="btn-sm-success" id="submitManualUpiBtn">Submit UTR</button>
              </div>`;
            document.getElementById("submitManualUpiBtn").addEventListener("click", async () => {
              const ref = document.getElementById("manualUpiRefInput").value.trim();
              if (ref.length < 6) { toast("Enter a valid UPI UTR / reference number", "error"); return; }
              if (isCloud && window.VelaCloud) await window.VelaCloud.requestManualPlanUpgrade(selPlan, selCycle, selCur, label, ref);
              closeModal();
              toast("UPI reference submitted! Founder Admin will activate your plan shortly.", "success", 5000);
            });
          }
          return;
        }

        if (typeof window.Razorpay !== "function") {
          payBtn.disabled = false;
          msgEl.style.color = "var(--accent-danger)";
          msgEl.textContent = "Razorpay Checkout script failed to load. Check internet/adblocker and retry.";
          return;
        }

        const rzp = new window.Razorpay({
          key: ord.keyId,
          amount: ord.amount,
          currency: ord.currency,
          name: "Vela Workshop",
          description: `${selPlan.toUpperCase()} (${selCycle}) Subscription`,
          order_id: ord.orderId,
          prefill: { name: session.name, email: ord.email || session.email },
          method: { upi: selCur === "INR", card: true, netbanking: selCur === "INR" },
          theme: { color: data.settings.accentHex || "#f5b971" },
          handler: async (response) => {
            msgEl.textContent = "Verifying payment signature securely…";
            const { data: ver, error: vErr } = await window.VelaCloud.invokeCheckout({
              action: "verify_payment",
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            if (vErr || !ver || !ver.ok) {
              toast(vErr || "Payment verification failed — contact support.", "error", 5000);
              payBtn.disabled = false;
              return;
            }
            data.settings.plan = ver.plan;
            saveData();
            closeModal();
            renderShell();
            toast(`Upgraded to ${ver.plan.toUpperCase()} via Card/UPI!`, "success", 5000);
          }
        });
        rzp.on("payment.failed", (resp) => {
          payBtn.disabled = false;
          msgEl.style.color = "var(--accent-danger)";
          msgEl.textContent = (resp && resp.error && resp.error.description) || "Payment cancelled or failed.";
        });
        rzp.open();
      });
    };

    draw();
  }

  function openVerificationGate(user) {
    root().hidden = false;
    authShell().hidden = true;
    if (landingEl()) landingEl().hidden = true;
    root().innerHTML = `
      <div style="grid-column:1 / -1;min-height:100dvh;display:grid;place-items:center;padding:24px;background:var(--bg);">
        <div class="panel" style="max-width:440px;width:100%;text-align:center;padding:34px 28px;">
          <div class="icon-badge" style="margin:0 auto 16px;">${ICONS.check}</div>
          <h1 style="margin:0 0 8px;font-size:1.45rem;letter-spacing:-0.025em;">Verify your real email</h1>
          <p style="margin:0 0 20px;font-size:.88rem;line-height:1.6;color:var(--text-secondary);">
            We need to confirm <strong>${esc(user.email)}</strong> before unlocking your cloud studio (fake or unverified emails are blocked).
          </p>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn-primary" id="checkVerifiedBtn"><span class="btn-label">I've verified — open studio</span></button>
            <button type="button" class="btn-secondary" id="resendVerBtn">Resend verification email</button>
            <button type="button" class="btn-sm-secondary" id="verSignOutBtn" style="justify-content:center;">Sign out</button>
          </div>
        </div>
      </div>`;

    document.getElementById("checkVerifiedBtn").addEventListener("click", async () => {
      const fresh = await window.VelaCloud.refreshUser();
      if (fresh && fresh.email_confirmed_at) {
        toast("Email verified! Opening your studio…", "success");
        openStudio({ name: (fresh.user_metadata && fresh.user_metadata.full_name) || fresh.email.split("@")[0], email: fresh.email, initials: initials(fresh.email), provider: "Cloud" });
      } else {
        toast("Still unverified — click the link in your inbox first.", "info");
      }
    });

    document.getElementById("resendVerBtn").addEventListener("click", async () => {
      const { error } = await window.VelaCloud.resendVerification(user.email);
      if (error) toast(error.message || "Could not resend email right now.", "error", 4500);
      else toast("Verification link sent to your email!", "success");
    });

    document.getElementById("verSignOutBtn").addEventListener("click", () => closeStudio());
  }

  function buildUpiPayDetails(inv, client) {
    const upiId = (data.settings.upiId || "").trim();
    const inrRate = (data.exchangeRates && data.exchangeRates.INR) ? data.exchangeRates.INR.rate : 84;
    const inrAmount = Math.round(invoiceGrandTotalUsd(inv) * inrRate);
    const upiDeepLink = upiId
      ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(data.settings.studioName)}&am=${inrAmount}&cu=INR&tn=${encodeURIComponent(inv.number)}`
      : "";
    const portalLink = client && client.portalSlug
      ? `${window.location.origin}${window.location.pathname}?portal=${client.portalSlug}`
      : (data.settings.paymentLink || "");
    return { upiId, inrAmount, upiDeepLink, portalLink };
  }

  function openReminderModal({ client, subject, body }) {
    const phoneDigits = String(client.phone || "").replace(/\D/g, "");
    const waHref = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(body)}`;
    const mailHref = `mailto:${encodeURIComponent(client.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    showModal(`
      <div class="modal-head">
        <div>
          <div class="card-eyebrow">1-Click Client Reminder</div>
          <h2>Remind ${esc(client.name)}</h2>
        </div>
        <button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="modal-form">
        <div class="field">
          <label class="field-label">Message preview (editable)</label>
          <textarea class="modal-textarea" id="reminderBody" style="min-height:130px;">${esc(body)}</textarea>
        </div>
        <div class="reminder-btns">
          <button type="button" class="btn-sm-secondary" id="copyReminderBtn">Copy message</button>
          <a class="btn-sm-secondary" id="mailReminderLink" href="${mailHref}">Open Email</a>
          <a class="btn-sm-success" id="waReminderLink" href="${waHref}" target="_blank" rel="noopener">Send on WhatsApp</a>
        </div>
      </div>
    `);

    const bodyEl = document.getElementById("reminderBody");
    const updateLinks = () => {
      const txt = bodyEl.value;
      document.getElementById("mailReminderLink").href = `mailto:${encodeURIComponent(client.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(txt)}`;
      document.getElementById("waReminderLink").href = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(txt)}`;
    };
    bodyEl.addEventListener("input", updateLinks);
    document.getElementById("copyReminderBtn").addEventListener("click", () => copyText(bodyEl.value, "Reminder copied!"));
  }

  function openDeliverablePreview(delId) {
    const d = data.deliverables.find((x) => x.id === delId);
    if (!d) return;
    showModal(`
      <div class="modal-head">
        <div><div class="card-eyebrow">${esc(d.version)} · ${esc(d.type)}</div><h2>${esc(d.title)}</h2></div>
        <button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button>
      </div>
      ${d.previewUrl ? `<img class="lightbox-img" src="${d.previewUrl}" alt="${esc(d.title)}" />` : `<div class="info-strip">External file attached for this deliverable.</div>`}
      <p style="font-size:.85rem;color:var(--text-secondary);margin:14px 0;">${esc(d.note)}</p>
      <div class="modal-actions">
        ${safeUrl(d.externalUrl) ? `<a class="btn-sm-secondary" href="${esc(safeUrl(d.externalUrl))}" target="_blank" rel="noopener">${ICONS.link} Open link</a>` : ""}
        ${d.status !== "Approved" ? `<button class="btn-sm-success" data-approve-del="${esc(d.id)}">${ICONS.check} Approve</button>` : `<span class="status-pill status--approved">Approved</span>`}
      </div>
    `);
  }

  function openProjectDrawer(projectId) {
    const p = getProject(projectId);
    if (!p) return;
    const c = getClient(p.clientId);
    const pct = projectProgress(p);
    const linkedDel = data.deliverables.filter((d) => d.projectId === p.id);

    const pTasks = (data.workshop && data.workshop.tasks ? data.workshop.tasks : []).filter((t) => t.projectId === p.id);
    const pContracts = (data.workshop && data.workshop.contracts ? data.workshop.contracts : []).filter((ct) => ct.projectId === p.id);
    const pLogs = (data.workshop && data.workshop.timeLogs ? data.workshop.timeLogs : []).filter((tl) => tl.projectId === p.id);
    const unbilledLogs = pLogs.filter((tl) => !tl.billed);
    const unbilledHours = unbilledLogs.reduce((s, tl) => s + (Number(tl.hours) || 0), 0);
    const unbilledInr = unbilledLogs.reduce((s, tl) => s + Math.round((Number(tl.hours) || 0) * (Number(tl.hourlyRateInr) || 1500)), 0);
    const defaultRateInr = (data.workshop && data.workshop.profile && data.workshop.profile.hourlyRateInr) || 1500;

    showModal(
      `
      <div class="modal-head">
        <div><div class="card-eyebrow">${esc(c.company)} · ${esc(p.category)}</div><h2>${esc(p.title)}</h2></div>
        <button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <span class="status-pill ${statusClass(p.status)}">${esc(p.status)}</span>
        <span style="font-size:.8rem;color:var(--text-secondary)">Due ${fmtDate(p.dueDate)}</span>
        <span style="font-size:.8rem;font-weight:600;margin-left:auto">${money(p.budgetUsd)}</span>
      </div>
      <p style="margin:0 0 14px;font-size:.86rem;line-height:1.55;color:var(--text-secondary)">${esc(p.description)}</p>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
        <div class="progress-track" style="flex:1"><div class="progress-fill ${pct === 100 ? "progress-fill--done" : ""}" style="width:${pct}%"></div></div>
        <strong style="font-size:.8rem">${pct}%</strong>
      </div>
      <div class="section-label">Milestones (click to toggle)</div>
      <div>
        ${p.milestones.map((m) => `<label class="milestone-item ${m.done ? "is-done" : ""}"><input type="checkbox" ${m.done ? "checked" : ""} data-toggle-milestone="${esc(p.id)}:${esc(m.id)}" ${roleMode === "client" ? "disabled" : ""} /><span>${esc(m.title)}</span></label>`).join("")}
      </div>

      <div class="section-label">Tasks (${pTasks.length})</div>
      <div>
        ${pTasks.map((tk) => `
          <div class="task-row">
            <div><strong>${esc(tk.title)}</strong> <span style="font-size:.72rem;color:var(--text-muted)">(${esc(tk.priority)})</span></div>
            <select class="task-status-select" data-task-status="${esc(p.id)}:${esc(tk.id)}">
              <option ${tk.status === "Todo" ? "selected" : ""}>Todo</option>
              <option ${tk.status === "Doing" ? "selected" : ""}>Doing</option>
              <option ${tk.status === "Done" ? "selected" : ""}>Done</option>
            </select>
          </div>`).join("") || `<div style="font-size:.78rem;color:var(--text-muted);margin-bottom:6px;">No tasks added yet.</div>`}
        ${
          roleMode === "freelancer"
            ? `<form id="addTaskForm" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
                 <input class="modal-input" name="title" placeholder="New task…" style="flex:1;min-width:140px;height:34px;padding:0 10px;" required />
                 ${
                   (data.workshop.teamMembers || []).length
                     ? `<select class="task-status-select" name="assignee" style="height:34px;">
                          <option value="${esc(session.name)}">${esc(session.name)} (Owner)</option>
                          ${data.workshop.teamMembers.map((m) => `<option value="${esc(m.name)}">${esc(m.name)}</option>`).join("")}
                        </select>`
                     : ""
                 }
                 <button type="submit" class="btn-sm-secondary">Add task</button>
               </form>`
            : ""
        }
      </div>

      <div class="section-label">Contracts &amp; Scope Change Requests (${pContracts.length})</div>
      <div>
        ${pContracts.map((ct) => `
          <div class="action-item" style="margin-bottom:6px;flex-wrap:wrap;">
            <div class="action-item-info" style="min-width:220px;">
              <strong>${esc(ct.title)} ${ct.escrowProtected !== false ? `<span class="verified-chip" style="margin-left:6px;">🛡 Escrow · 0% Fee</span>` : ""}</strong>
              <span>${esc(ct.terms)}${ct.amountInr ? ` · ₹${Number(ct.amountInr).toLocaleString("en-IN")}` : ""}</span>
              ${
                ct.changeRequestStatus === "Pending"
                  ? `<div style="margin-top:6px;font-size:.74rem;color:var(--accent-amber);">Scope Change (+₹${Number(ct.changeRequestInr || 0).toLocaleString("en-IN")}): ${esc(ct.changeRequestNote)}</div>`
                  : ct.changeRequestStatus === "Approved"
                  ? `<div style="margin-top:4px;font-size:.72rem;color:var(--accent-success);">✓ Amendment Approved (+₹${Number(ct.changeRequestInr || 0).toLocaleString("en-IN")})</div>`
                  : ""
              }
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${ct.signedByClient ? `<span class="status-pill status--approved">Signed ${esc(ct.signedAt)}</span>` : `<button class="btn-sm-success" data-sign-contract="${esc(p.id)}:${esc(ct.id)}">Sign agreement</button>`}
              ${
                ct.changeRequestStatus === "Pending"
                  ? `<button class="btn-sm-success" data-approve-change="${esc(p.id)}:${esc(ct.id)}">Approve Change</button>
                     <button class="btn-sm-danger" data-decline-change="${esc(p.id)}:${esc(ct.id)}">Decline</button>`
                  : !publicPortalSlug
                  ? `<button class="btn-sm-secondary" data-request-change="${esc(p.id)}:${esc(ct.id)}">+ Scope Change</button>`
                  : ""
              }
            </div>
          </div>`).join("") || `<div style="font-size:.78rem;color:var(--text-muted);margin-bottom:6px;">No agreement attached yet.</div>`}
        ${
          roleMode === "freelancer"
            ? `<button type="button" class="btn-sm-secondary" id="newContractQuickBtn" style="margin-top:6px;">+ Create agreement</button>`
            : ""
        }
      </div>

      <div class="section-label">Hourly Work Diary (${pLogs.length} entries · ${unbilledHours.toFixed(1)}h unbilled)</div>
      <div>
        ${pLogs.map((tl) => `
          <div class="task-row">
            <div>
              <strong>${Number(tl.hours).toFixed(1)} hrs</strong> · ${esc(tl.memo || "Work session")}
              <div style="font-size:.71rem;color:var(--text-muted)">${esc(tl.workDate)} · ₹${Math.round(tl.hours * tl.hourlyRateInr).toLocaleString("en-IN")} (@ ₹${Number(tl.hourlyRateInr).toLocaleString("en-IN")}/hr)</div>
            </div>
            <span class="status-pill ${tl.billed ? "status--approved" : "status--pending"}">${tl.billed ? "Billed" : "Unbilled"}</span>
          </div>`).join("") || `<div style="font-size:.78rem;color:var(--text-muted);margin-bottom:6px;">No hourly sessions logged yet.</div>`}
        ${
          roleMode === "freelancer"
            ? `<form id="addTimeLogForm" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
                 <input class="modal-input" name="hours" type="number" step="0.5" min="0.5" max="24" placeholder="Hrs (e.g. 2.5)" style="width:110px;height:34px;padding:0 10px;" required />
                 <input class="modal-input" name="rateInr" type="number" min="200" value="${Number(defaultRateInr)}" placeholder="₹/hr" style="width:95px;height:34px;padding:0 10px;" required />
                 <input class="modal-input" name="memo" placeholder="Work diary memo (e.g. Built checkout UI)…" style="flex:1;min-width:150px;height:34px;padding:0 10px;" required />
                 <button type="submit" class="btn-sm-secondary">+ Log hours</button>
                 ${unbilledLogs.length ? `<button type="button" class="btn-sm-primary" data-bill-hours="${esc(p.id)}">Bill ₹${unbilledInr.toLocaleString("en-IN")} → Invoice</button>` : ""}
               </form>`
            : ""
        }
      </div>

      ${
        linkedDel.length
          ? `<div class="section-label">Deliverables</div>
             <div style="display:flex;flex-direction:column;gap:8px;">
               ${linkedDel
                 .map(
                   (d) => `
                 <div class="action-item">
                   <div class="action-item-info"><strong>${esc(d.title)} <span style="opacity:.55">${esc(d.version)}</span></strong><span>${esc(d.type)}</span></div>
                   ${d.status !== "Approved" ? `<button class="btn-sm-success" data-approve-del="${esc(d.id)}" data-reopen-project="${esc(p.id)}">${ICONS.check} Approve</button>` : `<span class="status-pill status--approved">Approved</span>`}
                 </div>`
                 )
                 .join("")}
             </div>`
          : ""
      }
      <div class="section-label">Project Messages</div>
      <div class="chat-thread">
        ${p.messages.map((m) => `<div class="chat-bubble chat-bubble--${m.author === "freelancer" ? "freelancer" : "client"}"><div class="chat-meta"><span>${esc(m.sender)}</span><span>${esc(m.time)}</span></div><div>${esc(m.text)}</div></div>`).join("")}
      </div>
      <form class="chat-compose" id="chatForm">
        <input class="modal-input" name="message" placeholder="${roleMode === "client" ? "Send feedback to workshop…" : "Write an update for the client…"}" required />
        <button class="btn-sm-primary" type="submit">Send</button>
      </form>`,
      true
    );

    const addTimeLogForm = document.getElementById("addTimeLogForm");
    if (addTimeLogForm) {
      addTimeLogForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const hrs = Number(f.hours.value);
        const rate = Number(f.rateInr.value) || defaultRateInr;
        const memo = f.memo.value.trim();
        if (!hrs || !memo) return;
        const tl = {
          id: uid("tlg"), projectId: p.id, loggedBy: session.name,
          workDate: new Date().toISOString().slice(0, 10),
          hours: hrs, hourlyRateInr: rate, memo, billed: false
        };
        if (isCloud && window.VelaCloud) {
          const created = await window.VelaCloud.createTimeLog(tl);
          if (created) tl.id = created.id;
        }
        (data.workshop.timeLogs ||= []).unshift(tl);
        saveData();
        openProjectDrawer(p.id);
        toast(`Logged ${hrs} hrs in Work Diary!`, "success");
      });
    }

    const addTaskForm = document.getElementById("addTaskForm");
    if (addTaskForm) {
      addTaskForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = e.target.title.value.trim();
        if (!title) return;
        const assignee = e.target.assignee ? e.target.assignee.value : session.name;
        const tk = { id: uid("tsk"), projectId: p.id, title, assignee, priority: "Medium", dueDate: p.dueDate || "", status: "Todo" };
        if (isCloud && window.VelaCloud) {
          const created = await window.VelaCloud.createTask(tk);
          if (created) tk.id = created.id;
        }
        (data.workshop.tasks ||= []).unshift(tk);
        saveData();
        openProjectDrawer(p.id);
        toast("Task added!", "success");
      });
    }

    const ncBtn = document.getElementById("newContractQuickBtn");
    if (ncBtn) {
      ncBtn.addEventListener("click", async () => {
        const ct = { id: uid("ctr"), projectId: p.id, title: `${p.title} — Service Agreement`, terms: "Scope, milestones, and payment terms agreed upon by studio and client.", amountInr: Math.round((p.budgetUsd || 0) * 84), signedByFreelancer: true, signedByClient: false, signedAt: "" };
        if (isCloud && window.VelaCloud) {
          const created = await window.VelaCloud.createContract(ct);
          if (created) ct.id = created.id;
        }
        (data.workshop.contracts ||= []).unshift(ct);
        saveData();
        openProjectDrawer(p.id);
        toast("Agreement added to project!", "success");
      });
    }

    document.getElementById("chatForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = e.target.message.value.trim();
      if (!text) return;
      const author = roleMode === "client" ? "client" : "freelancer";
      const sender = roleMode === "client" ? c.name : "You";
      p.messages.push({ id: uid("msg"), author, sender, time: "Just now", text });
      logActivity(`${sender} commented on ${p.title}`, "amber");
      saveData();
      if (publicPortalSlug && window.VelaCloud) {
        await window.VelaCloud.publicPostMessage(publicPortalSlug, p.id, text);
      } else if (isCloud && window.VelaCloud) {
        window.VelaCloud.postMessage(p.id, author, sender, text);
        window.VelaCloud.logActivity(`${sender} commented on ${p.title}`, "amber");
      }
      openProjectDrawer(p.id);
      toast("Message sent", "success");
    });
  }

  function openInvoiceModal(invId) {
    const inv = data.invoices.find((i) => i.id === invId);
    if (!inv) return;
    const c = getClient(inv.clientId);
    const p = getProject(inv.projectId);
    const pInfo = getPlanInfo();
    const taxRate = Number(data.settings.taxRate) || 0;
    const taxUsd = inv.amountUsd * (taxRate / 100);
    const totalUsd = inv.amountUsd + taxUsd;
    const upi = buildUpiPayDetails(inv, c);

    showModal(`
      <div class="modal-head">
        <h2>Invoice ${esc(inv.number)}</h2>
        <button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="invoice-paper">
        <div class="inv-paper-head">
          <div style="display:flex;gap:12px;align-items:center;">
            ${pInfo.isPro && data.settings.logoDataUrl ? `<img src="${data.settings.logoDataUrl}" alt="" style="width:40px;height:40px;border-radius:8px;object-fit:cover;" />` : ""}
            <div>
              <h3>${esc(data.settings.studioName)}</h3>
              <div style="font-size:.76rem;color:#71717a;margin-top:2px;">${esc(data.settings.businessAddress)}</div>
            </div>
          </div>
          <div style="text-align:right">
            ${inv.status === "Paid" ? `<div class="inv-paid-stamp" style="margin-bottom:4px;">PAID ✓</div>` : ""}
            <div style="font-weight:700;font-size:.95rem">${esc(inv.number)}</div>
            <div style="font-size:.74rem;color:#71717a">Status: ${esc(inv.status)} · ${pInfo.isPro ? "0% Platform Fee" : "Starter Plan"}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:.8rem;margin-bottom:14px;">
          <div><div style="color:#71717a;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em">Bill To</div><strong>${esc(c.company)}</strong><br/>${esc(c.name)}<br/>${esc(c.email)}</div>
          <div style="text-align:right"><div style="color:#71717a;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em">Dates</div>Issued: ${fmtDate(inv.issueDate)}<br/>Due: ${fmtDate(inv.dueDate)}<br/>Project: ${esc(p ? p.title : "—")}</div>
        </div>
        <table class="inv-paper-table">
          <thead><tr><th>Description</th><th>Qty</th><th>Amount</th></tr></thead>
          <tbody>${inv.items.map((it) => `<tr><td>${esc(it.desc)}</td><td>${it.qty}</td><td>${money(it.rateUsd * it.qty)}</td></tr>`).join("")}</tbody>
        </table>
        <div style="display:flex;justify-content:space-between;font-size:.82rem;color:#52525b;padding:4px 0;"><span>Subtotal</span><span>${money(inv.amountUsd)}</span></div>
        ${taxRate > 0 ? `<div style="display:flex;justify-content:space-between;font-size:.82rem;color:#52525b;padding:4px 0;"><span>Tax / GST (${taxRate}%)</span><span>${money(taxUsd)}</span></div>` : ""}
        <div class="inv-paper-total"><span>Total (${esc(data.currency)})</span><span>${money(totalUsd)}</span></div>
        ${
          data.settings.upiId || data.settings.paymentLink
            ? `<div style="margin-top:16px;padding-top:12px;border-top:1px dashed #d4d4d8;font-size:.76rem;color:#52525b;">
                 ${data.settings.upiId ? `<div><strong>UPI:</strong> ${esc(data.settings.upiId)}</div>` : ""}
                 ${data.settings.paymentLink ? `<div><strong>Pay online:</strong> ${esc(data.settings.paymentLink)}</div>` : ""}
               </div>`
            : ""
        }
        ${!pInfo.whiteLabel ? `<div style="margin-top:14px;padding-top:10px;border-top:1px solid #e4e4e7;font-size:.7rem;color:#a1a1aa;text-align:center;">Powered by Vela Workshop · Client &amp; Invoice Portal</div>` : ""}
      </div>
      <div class="modal-actions">
        ${inv.status !== "Paid" && upi.upiDeepLink ? `<a class="btn-sm-primary" href="${esc(upi.upiDeepLink)}">Pay UPI (₹${upi.inrAmount.toLocaleString("en-IN")})</a>` : ""}
        ${inv.status !== "Paid" && safeUrl(data.settings.paymentLink) ? `<a class="btn-sm-secondary" href="${esc(safeUrl(data.settings.paymentLink))}" target="_blank" rel="noopener">Open payment link</a>` : ""}
        ${inv.status !== "Paid" ? `<button class="btn-sm-secondary" data-remind-inv="${esc(inv.id)}">${ICONS.bell} WhatsApp Pay Link</button>` : ""}
        <button class="btn-sm-secondary" id="printInvBtn">${ICONS.print} Print / Save PDF</button>
        ${inv.status !== "Paid" && !publicPortalSlug ? `<button class="btn-sm-success" data-pay-inv="${esc(inv.id)}">${ICONS.check} Mark paid</button>` : ""}
      </div>
    `);

    document.getElementById("printInvBtn").addEventListener("click", () => window.print());
  }

  function openCommandPalette() {
    if (!data || publicPortalSlug) return;
    const cmds = [
      { label: "Go to Overview Dashboard", hint: "Workspace", run: () => { activePage = "overview"; renderShell(); } },
      { label: "Find Work (0-Connects Jobs)", hint: "Marketplace", run: () => { activePage = "jobs"; renderShell(); } },
      { label: "View Proposals & Bids", hint: "Marketplace", run: () => { activePage = "proposals"; renderShell(); } },
      { label: "Browse Talent & Service Packages", hint: "Marketplace", run: () => { activePage = "services"; renderShell(); } },
      { label: "Open Messages", hint: "1-to-1 Chat", run: () => { activePage = "messages"; renderShell(); } },
      { label: "Open Projects & Hourly Work Diary", hint: "Workspace", run: () => { activePage = "projects"; renderShell(); } },
      { label: "Open Invoices & UPI Payments", hint: "Billing", run: () => { activePage = "invoices"; renderShell(); } },
      { label: "+ Create New Project", hint: "Action", run: () => openNewProjectModal() },
      { label: "+ Create Invoice", hint: "Action", run: () => openNewInvoiceModal() },
      { label: "+ Upload Deliverable", hint: "Action", run: () => openNewDeliverableModal() },
      { label: roleMode === "client" ? "Switch to Freelancer Studio" : "Switch to Client Preview Mode", hint: "Role", run: () => { roleMode = roleMode === "client" ? "freelancer" : "client"; if (roleMode === "client" && !previewClientId && data.clients[0]) previewClientId = data.clients[0].id; renderShell(); } },
      { label: "Toggle Light / Dark Theme", hint: "Appearance", run: () => { if (window.VelaUI) { window.VelaUI.setTheme(window.VelaUI.getTheme() === "dark" ? "light" : "dark"); renderShell(); } } },
      ...data.projects.slice(0, 6).map((p) => ({ label: `Open Project: ${p.title}`, hint: p.status, run: () => openProjectDrawer(p.id) }))
    ];

    showModal(`
      <div class="modal-head">
        <div><div class="card-eyebrow">Quick Launcher · Ctrl/⌘ + K</div><h2>Command Palette</h2></div>
        <button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button>
      </div>
      <input class="modal-input" id="cmdkInput" type="search" placeholder="Type a command, tab, or project name…" autofocus />
      <div class="cmdk-list" id="cmdkList"></div>
    `);

    const listEl = document.getElementById("cmdkList");
    const inpEl = document.getElementById("cmdkInput");
    let visibleCmds = cmds;
    const drawList = (q) => {
      const low = q.trim().toLowerCase();
      visibleCmds = low ? cmds.filter((c) => c.label.toLowerCase().includes(low) || c.hint.toLowerCase().includes(low)) : cmds;
      listEl.innerHTML = visibleCmds.length
        ? visibleCmds.map((c, idx) => `<button type="button" class="cmdk-item" data-cmdk-idx="${idx}"><strong>${esc(c.label)}</strong><span>${esc(c.hint)}</span></button>`).join("")
        : `<div style="font-size:.82rem;color:var(--text-muted);padding:14px 4px;">No matching commands.</div>`;
    };
    drawList("");
    if (inpEl) {
      inpEl.focus();
      inpEl.addEventListener("input", () => drawList(inpEl.value));
      inpEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" && visibleCmds[0]) {
          ev.preventDefault();
          closeModal();
          visibleCmds[0].run();
        }
      });
    }
    listEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-cmdk-idx]");
      if (!btn) return;
      const item = visibleCmds[Number(btn.dataset.cmdkIdx)];
      if (item) { closeModal(); item.run(); }
    });
  }

  function openNewProjectModal() {
    showModal(`
      <div class="modal-head"><h2>New Project</h2><button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button></div>
      <form class="modal-form" id="newProjectForm">
        <div class="field"><label class="field-label">Project title</label><input class="modal-input" name="title" placeholder="e.g. Mobile App Redesign" required /></div>
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Client</label><select class="modal-select" name="clientId">${data.clients.map((c) => `<option value="${esc(c.id)}">${esc(c.company)}</option>`).join("")}</select></div>
          <div class="field"><label class="field-label">Category</label><input class="modal-input" name="category" value="Web Design" required /></div>
        </div>
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Budget (USD base)</label><input class="modal-input" name="budgetUsd" type="number" min="50" step="50" value="1500" required /></div>
          <div class="field"><label class="field-label">Due date</label><input class="modal-input" name="dueDate" type="date" value="2027-01-30" required /></div>
        </div>
        <div class="field"><label class="field-label">Brief description</label><textarea class="modal-textarea" name="description" placeholder="Scope, goals, and key deliverables…"></textarea></div>
        <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Create project</button></div>
      </form>
    `);

    document.getElementById("newProjectForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const prj = {
        id: uid("prj"),
        clientId: f.clientId.value,
        title: f.title.value.trim(),
        category: f.category.value.trim() || "Design",
        status: "Active",
        dueDate: f.dueDate.value,
        budgetUsd: Number(f.budgetUsd.value) || 1000,
        description: f.description.value.trim() || "Client portal workspace ready for milestones and deliverable reviews.",
        milestones: [
          { id: uid("m"), title: "Kickoff & creative brief", done: true },
          { id: uid("m"), title: "First draft presentation", done: false },
          { id: uid("m"), title: "Client review & polish", done: false },
          { id: uid("m"), title: "Final handover & invoice", done: false }
        ],
        messages: [{ id: uid("msg"), author: "freelancer", sender: "You", time: "Just now", text: "Welcome to your new project portal!" }]
      };
      if (isCloud && window.VelaCloud) {
        try {
          const res = await window.VelaCloud.createProject(prj);
          if (res && res.prj) {
            prj.id = res.prj.id;
            prj.milestones = res.msRows.map((m) => ({ id: m.id, title: m.title, done: m.done }));
            window.VelaCloud.logActivity(`Created new project "${prj.title}"`, "blue");
          }
        } catch (err) {
          toast(err.message || "Failed to save project to cloud", "error");
          return;
        }
      }
      data.projects.unshift(prj);
      logActivity(`Created new project "${prj.title}"`, "blue");
      saveData();
      closeModal();
      activePage = "projects";
      renderShell();
      toast("Project created & saved!", "success");
    });
  }

  function openNewDeliverableModal() {
    let attachedDataUrl = "";
    showModal(`
      <div class="modal-head"><h2>Upload Deliverable</h2><button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button></div>
      <form class="modal-form" id="newDelForm">
        <div class="field"><label class="field-label">Deliverable title</label><input class="modal-input" name="title" placeholder="e.g. Landing Page Prototype" required /></div>
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Project</label><select class="modal-select" name="projectId">${data.projects.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("")}</select></div>
          <div class="field"><label class="field-label">Version</label><input class="modal-input" name="version" value="v1.0" required /></div>
        </div>
        <div class="field"><label class="field-label">Attach preview image (optional, max 1MB)</label><input class="modal-input" type="file" id="delFileInput" accept="image/*" /></div>
        <div class="field"><label class="field-label">External Figma / Drive / Loom URL (optional)</label><input class="modal-input" name="externalUrl" type="url" placeholder="https://figma.com/..." /></div>
        <div class="field"><label class="field-label">File type / label</label><input class="modal-input" name="type" value="Figma Prototype · Preview" required /></div>
        <div class="field"><label class="field-label">Note for client</label><textarea class="modal-textarea" name="note" placeholder="Highlight what changed in this version…"></textarea></div>
        <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Send for approval</button></div>
      </form>
    `);

    document.getElementById("delFileInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 1024 * 1024) {
        toast("Image must be under 1MB for browser storage", "error");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        attachedDataUrl = String(reader.result);
        toast("Preview image attached!", "success");
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("newDelForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const accents = ["amber", "blue", "emerald", "coral"];
      const del = {
        id: uid("del"),
        projectId: f.projectId.value,
        title: f.title.value.trim(),
        version: f.version.value.trim() || "v1.0",
        type: f.type.value.trim(),
        accent: accents[data.deliverables.length % accents.length],
        previewUrl: attachedDataUrl,
        externalUrl: f.externalUrl.value.trim(),
        status: "Pending Review",
        updatedAt: "Just now",
        note: f.note.value.trim() || "Ready for your review — click Approve or Changes."
      };
      const fileEl = document.getElementById("delFileInput");
      const rawFile = fileEl && fileEl.files && fileEl.files[0];
      if (isCloud && window.VelaCloud) {
        if (rawFile) {
          const uploadedUrl = await window.VelaCloud.uploadAssetFile(rawFile);
          if (uploadedUrl) del.previewUrl = uploadedUrl;
        }
        try {
          const created = await window.VelaCloud.createDeliverable(del);
          if (created) del.id = created.id;
          window.VelaCloud.logActivity(`Uploaded ${del.title} (${del.version}) for review`, "blue");
        } catch (err) {
          toast(err.message || "Failed to save deliverable", "error");
          return;
        }
      }
      data.deliverables.unshift(del);
      logActivity(`Uploaded ${del.title} (${del.version}) for review`, "blue");
      saveData();
      closeModal();
      activePage = "deliverables";
      renderShell();
      toast("Deliverable sent for approval!", "success");
    });
  }

  function openNewInvoiceModal() {
    const nextNum = `INV-${2040 + data.invoices.length + 1}`;
    showModal(`
      <div class="modal-head"><h2>Create Invoice</h2><button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button></div>
      <form class="modal-form" id="newInvForm">
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Invoice #</label><input class="modal-input" name="number" value="${nextNum}" required /></div>
          <div class="field"><label class="field-label">Due date</label><input class="modal-input" name="dueDate" type="date" value="2027-01-15" required /></div>
        </div>
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Client</label><select class="modal-select" name="clientId">${data.clients.map((c) => `<option value="${esc(c.id)}">${esc(c.company)}</option>`).join("")}</select></div>
          <div class="field"><label class="field-label">Subtotal (USD base)</label><input class="modal-input" name="amountUsd" type="number" min="10" step="10" value="950" required /></div>
        </div>
        <div class="field"><label class="field-label">Line item description</label><input class="modal-input" name="desc" placeholder="e.g. Phase 2 Design & Delivery" required /></div>
        <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Issue invoice</button></div>
      </form>
    `);

    document.getElementById("newInvForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const amt = Number(f.amountUsd.value) || 0;
      const matchedPrj = data.projects.find((p) => p.clientId === f.clientId.value);
      const inv = {
        id: uid("inv"),
        number: f.number.value.trim(),
        clientId: f.clientId.value,
        projectId: matchedPrj ? matchedPrj.id : "",
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: f.dueDate.value,
        amountUsd: amt,
        status: "Pending",
        items: [{ desc: f.desc.value.trim(), qty: 1, rateUsd: amt }]
      };
      if (isCloud && window.VelaCloud) {
        try {
          const created = await window.VelaCloud.createInvoice(inv);
          if (created) inv.id = created.id;
          window.VelaCloud.logActivity(`Issued ${inv.number} to ${getClient(inv.clientId).company}`, "amber");
        } catch (err) {
          toast(err.message || "Failed to save invoice", "error");
          return;
        }
      }
      data.invoices.unshift(inv);
      logActivity(`Issued ${inv.number} to ${getClient(inv.clientId).company}`, "amber");
      saveData();
      closeModal();
      activePage = "invoices";
      renderShell();
      toast(`Invoice ${inv.number} created!`, "success");
    });
  }

  function openNewClientModal() {
    if (getPlanInfo().isStarter && (data.clients || []).length >= 2) {
      requirePlan("pro", "Starter plan allows up to 2 client portals. Start your 14-day Pro Trial or upgrade for unlimited clients!");
      return;
    }
    showModal(`
      <div class="modal-head"><h2>Add Client</h2><button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button></div>
      <form class="modal-form" id="newClientForm">
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Contact name</label><input class="modal-input" name="name" placeholder="Riya Sharma" required /></div>
          <div class="field"><label class="field-label">Company</label><input class="modal-input" name="company" placeholder="Lumen Studios" required /></div>
        </div>
        <div class="modal-grid-2">
          <div class="field"><label class="field-label">Email address</label><input class="modal-input" name="email" type="email" placeholder="riya@lumen.co" required /></div>
          <div class="field"><label class="field-label">WhatsApp number</label><input class="modal-input" name="phone" placeholder="919876543210" /></div>
        </div>
        <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Add client</button></div>
      </form>
    `);

    document.getElementById("newClientForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const colors = ["amber", "blue", "emerald", "coral"];
      const c = {
        id: uid("cli"),
        name: f.name.value.trim(),
        company: f.company.value.trim(),
        email: f.email.value.trim(),
        phone: f.phone.value.trim(),
        color: colors[data.clients.length % colors.length],
        joined: new Date().toISOString().slice(0, 10)
      };
      if (isCloud && window.VelaCloud) {
        try {
          const created = await window.VelaCloud.createClient(c);
          if (created) {
            c.id = created.id;
            c.portalSlug = created.portal_slug;
          }
          window.VelaCloud.logActivity(`Added new client portal: ${c.company}`, "success");
        } catch (err) {
          toast(err.message || "Failed to add client", "error");
          return;
        }
      }
      data.clients.unshift(c);
      logActivity(`Added new client portal: ${c.company}`, "success");
      saveData();
      closeModal();
      activePage = "clients";
      renderShell();
      toast(`Client ${c.company} added!`, "success");
    });
  }

  function openChangesModal(delId) {
    const d = data.deliverables.find((x) => x.id === delId);
    if (!d) return;
    showModal(`
      <div class="modal-head"><h2>Request Changes</h2><button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button></div>
      <form class="modal-form" id="changesForm">
        <p style="margin:0;font-size:.84rem;color:var(--text-secondary)">Tell the studio what needs adjusting on <strong>${esc(d.title)} (${esc(d.version)})</strong>.</p>
        <textarea class="modal-textarea" name="note" placeholder="e.g. Make headline slightly larger on mobile…" required></textarea>
        <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-danger">Send revision note</button></div>
      </form>
    `);
    document.getElementById("changesForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      d.status = "Changes Requested";
      d.note = e.target.note.value.trim();
      d.updatedAt = "Just now";
      logActivity(`Revision requested on ${d.title}`, "danger");
      saveData();
      if (publicPortalSlug && window.VelaCloud) {
        await window.VelaCloud.publicReviewDeliverable(publicPortalSlug, d.id, "Changes Requested", d.note);
      } else if (isCloud && window.VelaCloud) {
        window.VelaCloud.updateDeliverable(d.id, "Changes Requested", d.note);
        window.VelaCloud.logActivity(`Revision requested on ${d.title}`, "danger");
      }
      closeModal();
      renderShell();
      toast("Revision note saved", "info");
    });
  }

  /* ======================================================================
     Global Events
     ====================================================================== */

  let eventsBound = false;
  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    document.addEventListener("click", async (e) => {
      const target = e.target;

      if (target.closest("[data-close-modal]") || target.hasAttribute("data-modal-backdrop")) {
        closeModal();
        return;
      }

      if (window.VelaWorkshop && !target.closest("#wsNotifToggle") && !target.closest(".notif-popover")) {
        // Close notification popover when clicking outside
      }

      if (window.VelaWorkshop && data && data.workshop) {
        const handled = await window.VelaWorkshop.handleClick(target, workshopCtx());
        if (handled) return;
      }

      const txBtn = target.closest("[data-tx-action]");
      if (txBtn) {
        const [kind, txId] = txBtn.dataset.txAction.split(":");
        const tx = (data.workshop.transactions || []).find((x) => x.id === txId);
        if (tx) {
          tx.status = kind === "refund" ? "Refunded" : "Cancelled";
          tx.note = `${kind === "refund" ? "Refund issued" : "Cancelled"} on ${new Date().toISOString().slice(0, 10)}`;
          if (isCloud && window.VelaCloud) await window.VelaCloud.requestRefundOrCancel(tx.id, kind, tx.note);
          saveData(); renderShell(); toast(`Transaction ${tx.status.toLowerCase()}.`, "info");
        }
        return;
      }

      const signBtn = target.closest("[data-sign-contract]");
      if (signBtn) {
        const [pId, ctId] = signBtn.dataset.signContract.split(":");
        const ct = (data.workshop.contracts || []).find((x) => x.id === ctId);
        if (ct) {
          ct.signedByClient = true;
          ct.signedAt = new Date().toISOString().slice(0, 10);
          if (publicPortalSlug && window.VelaCloud) await window.VelaCloud.publicSignContract(publicPortalSlug, ct.id);
          else if (isCloud && window.VelaCloud) await window.VelaCloud.signContract(ct.id);
          saveData(); openProjectDrawer(pId); toast("Agreement signed!", "success");
        }
        return;
      }

      const billBtn = target.closest("[data-bill-hours]");
      if (billBtn) {
        const pId = billBtn.dataset.billHours;
        const p = getProject(pId);
        const unbilled = (data.workshop.timeLogs || []).filter((tl) => tl.projectId === pId && !tl.billed);
        if (!p || !unbilled.length) return;
        const totalHours = unbilled.reduce((s, tl) => s + (Number(tl.hours) || 0), 0);
        const totalInr = unbilled.reduce((s, tl) => s + (Number(tl.hours) || 0) * (Number(tl.hourlyRateInr) || 1500), 0);
        const rate = (data.exchangeRates && data.exchangeRates.INR) ? data.exchangeRates.INR.rate : 84;
        const totalUsd = Number((totalInr / rate).toFixed(2));
        const inv = {
          id: uid("inv"),
          number: `INV-${2040 + data.invoices.length + 1}`,
          clientId: p.clientId,
          projectId: p.id,
          issueDate: new Date().toISOString().slice(0, 10),
          dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          amountUsd: totalUsd,
          status: "Pending",
          items: unbilled.map((tl) => ({
            desc: `${tl.workDate}: ${tl.memo} (${tl.hours}h @ ₹${tl.hourlyRateInr}/h)`,
            qty: 1,
            rateUsd: Number(((tl.hours * tl.hourlyRateInr) / rate).toFixed(2))
          }))
        };
        const ids = unbilled.map((tl) => tl.id);
        unbilled.forEach((tl) => { tl.billed = true; });
        if (isCloud && window.VelaCloud) {
          const created = await window.VelaCloud.createInvoice(inv);
          if (created) inv.id = created.id;
          await window.VelaCloud.markTimeLogsBilled(ids);
        }
        data.invoices.unshift(inv);
        logActivity(`Billed ${totalHours.toFixed(1)}h Work Diary on ${p.title} (${inv.number})`, "success");
        saveData();
        closeModal();
        activePage = "invoices";
        renderShell();
        toast(`Created ${inv.number} from ${totalHours.toFixed(1)} logged hrs!`, "success");
        return;
      }

      const reqChg = target.closest("[data-request-change]");
      if (reqChg) {
        const [pId, ctId] = reqChg.dataset.requestChange.split(":");
        const ct = (data.workshop.contracts || []).find((x) => x.id === ctId);
        if (!ct) return;
        showModal(`
          <div class="modal-head"><h2>Request Scope Change</h2><button class="modal-close" data-close-modal aria-label="Close">${ICONS.close}</button></div>
          <form class="modal-form" id="scopeChangeForm">
            <div class="field"><label class="field-label">Additional budget (INR ₹)</label><input class="modal-input" name="extraInr" type="number" min="500" value="8000" required /></div>
            <div class="field"><label class="field-label">Change details &amp; deliverables</label><textarea class="modal-textarea" name="note" placeholder="e.g. Add 2 extra landing sections + mobile optimization" required></textarea></div>
            <div class="modal-actions"><button type="button" class="btn-sm-secondary" data-close-modal>Cancel</button><button type="submit" class="btn-sm-primary">Send change request</button></div>
          </form>`);
        document.getElementById("scopeChangeForm").addEventListener("submit", async (e) => {
          e.preventDefault();
          const extra = Number(e.target.extraInr.value) || 0;
          const note = e.target.note.value.trim();
          ct.changeRequestInr = extra;
          ct.changeRequestNote = note;
          ct.changeRequestStatus = "Pending";
          if (isCloud && window.VelaCloud) await window.VelaCloud.requestContractChange(ct.id, extra, note);
          saveData(); openProjectDrawer(pId); toast("Scope change request sent!", "success");
        });
        return;
      }

      const appChg = target.closest("[data-approve-change]");
      const decChg = target.closest("[data-decline-change]");
      if (appChg || decChg) {
        const [pId, ctId] = (appChg || decChg).dataset[appChg ? "approveChange" : "declineChange"].split(":");
        const ct = (data.workshop.contracts || []).find((x) => x.id === ctId);
        const p = getProject(pId);
        if (ct) {
          if (appChg) {
            const added = Number(ct.changeRequestInr) || 0;
            ct.amountInr = (Number(ct.amountInr) || 0) + added;
            ct.changeRequestStatus = "Approved";
            if (p) p.budgetUsd = Number((p.budgetUsd + added / 84).toFixed(2));
            if (isCloud && window.VelaCloud) await window.VelaCloud.resolveContractChange(ct.id, "Approved", ct.amountInr);
            toast("Scope amendment approved & added to contract!", "success");
          } else {
            ct.changeRequestStatus = "Declined";
            if (isCloud && window.VelaCloud) await window.VelaCloud.resolveContractChange(ct.id, "Declined");
            toast("Scope change declined.", "info");
          }
          saveData(); openProjectDrawer(pId);
        }
        return;
      }

      const navBtn = target.closest("[data-nav]");
      if (navBtn && root() && !root().hidden) {
        activePage = navBtn.dataset.nav;
        root().classList.remove("is-nav-open");
        renderShell();
        return;
      }

      const roleBtn = target.closest("[data-role]");
      if (roleBtn) {
        roleMode = roleBtn.dataset.role;
        explicitClientPreview = false;
        if (roleMode === "client" && !previewClientId && data.clients[0]) previewClientId = data.clients[0].id;
        renderShell();
        toast(roleMode === "client" ? "Switched to Hiring (Client) Mode" : "Switched to Freelancer Studio", "info");
        return;
      }

      const prevCli = target.closest("[data-preview-client]");
      if (prevCli) {
        previewClientId = prevCli.dataset.previewClient;
        explicitClientPreview = true;
        roleMode = "client";
        activePage = "overview";
        renderShell();
        toast(`Previewing ${getClient(previewClientId).company}'s portal`, "info");
        return;
      }

      const accentBtn = target.closest("[data-accent]");
      if (accentBtn) {
        if (!requirePlan("pro", "Custom brand accent colors unlock on Pro Studio (or 14-day Free Trial).")) return;
        data.settings.accentHex = accentBtn.dataset.accent;
        saveData();
        if (isCloud && window.VelaCloud) window.VelaCloud.updateSettings(data.settings, data.currency);
        renderShell();
        toast("Accent color updated!", "success");
        return;
      }

      if (target.closest("[data-start-pro-trial]")) {
        activateProTrial();
        return;
      }

      const rmMemBtn = target.closest("[data-team-remove]");
      if (rmMemBtn) {
        const memId = rmMemBtn.dataset.teamRemove;
        if (isCloud && window.VelaCloud) {
          const ok = await window.VelaCloud.removeTeamMember(memId);
          if (!ok) { toast("Could not remove team seat", "error"); return; }
        }
        data.workshop.teamMembers = (data.workshop.teamMembers || []).filter((m) => m.id !== memId);
        logActivity("Removed a team seat from workspace", "info");
        saveData();
        renderShell();
        toast("Team seat removed.", "info");
        return;
      }

      const planBtn = target.closest("[data-select-plan]");
      if (planBtn) {
        const picked = planBtn.dataset.selectPlan;
        const pInfo = getPlanInfo();
        if (isCloud && picked !== pInfo.effectivePlan && picked !== "starter") {
          openUpgradeModal(picked);
          return;
        }
        if (isCloud && picked === "starter" && pInfo.basePlan !== "starter") {
          toast("Contact billing to downgrade your active subscription.", "info");
          return;
        }
        if (!isCloud) {
          data.settings.plan = picked;
          data.settings.effectivePlan = picked;
          if (picked === "starter") data.settings.trialEndsAt = "";
          if (picked === "agency" && !(data.workshop.teamMembers || []).length) {
            data.workshop.teamMembers = [
              { id: "mem_demo1", name: "Rohan Deshmukh", email: "rohan@velaworkshop.app", role: "editor", status: "active", createdAt: "2026-12-01" },
              { id: "mem_demo2", name: "Ananya Verma", email: "ananya@velaworkshop.app", role: "admin", status: "active", createdAt: "2026-12-05" }
            ];
          }
        }
        saveData();
        renderShell();
        toast(`Switched preview plan to ${picked.toUpperCase()}`, "success");
        return;
      }

      const upgBtn = target.closest("[data-upgrade-plan]");
      if (upgBtn) {
        openUpgradeModal(upgBtn.dataset.upgradePlan);
        return;
      }

      if (target.closest("[data-export-csv]")) { exportInvoicesCsv(); return; }
      if (target.closest("[data-export-json]")) {
        downloadFile("vela-workshop-backup.json", JSON.stringify(data, null, 2), "application/json");
        toast("Downloaded workspace backup JSON!", "success");
        return;
      }

      if (target.closest("[data-open-nav]")) { root().classList.add("is-nav-open"); return; }
      if (target.closest("[data-close-nav]")) { root().classList.remove("is-nav-open"); return; }
      if (target.closest("[data-toggle-theme]")) {
        if (window.VelaUI) {
          window.VelaUI.setTheme(window.VelaUI.getTheme() === "dark" ? "light" : "dark");
          renderShell();
        }
        return;
      }
      if (target.closest("[data-reset-demo]")) {
        data = ensureSettings(clone(window.VELA_SEED_DATA));
        saveData();
        renderShell();
        toast("Demo workspace restored", "info");
        return;
      }
      if (target.closest("[data-signout]")) { closeStudio(); return; }

      const filterBtn = target.closest("[data-filter-group]");
      if (filterBtn) {
        filters[filterBtn.dataset.filterGroup] = filterBtn.dataset.filterVal;
        renderShell();
        return;
      }

      const modalBtn = target.closest("[data-modal]");
      if (modalBtn) {
        const type = modalBtn.dataset.modal;
        if (type === "new-project") openNewProjectModal();
        else if (type === "new-deliverable") openNewDeliverableModal();
        else if (type === "new-invoice") openNewInvoiceModal();
        else if (type === "new-client") openNewClientModal();
        return;
      }

      const previewDel = target.closest("[data-preview-del]");
      if (previewDel) { openDeliverablePreview(previewDel.dataset.previewDel); return; }

      const remindInv = target.closest("[data-remind-inv]");
      if (remindInv) {
        if (!requirePlan("pro", "1-click WhatsApp & Email reminders unlock on Pro Studio (or 14-day Free Trial).")) return;
        const inv = data.invoices.find((i) => i.id === remindInv.dataset.remindInv);
        if (!inv) return;
        const c = getClient(inv.clientId);
        const upi = buildUpiPayDetails(inv, c);
        const upiNote = upi.upiId ? `\nUPI ID: ${upi.upiId} (₹${upi.inrAmount.toLocaleString("en-IN")})` : "";
        const portalNote = upi.portalLink ? `\nPay / Review Portal: ${upi.portalLink}` : "";
        openReminderModal({
          client: c,
          subject: `Payment link: Invoice ${inv.number} (${money(invoiceGrandTotalUsd(inv))})`,
          body: `Hi ${c.name},\n\nInvoice ${inv.number} for ${money(invoiceGrandTotalUsd(inv))} is ${inv.status === "Overdue" ? "past due" : "due on " + fmtDate(inv.dueDate)}.${upiNote}${portalNote}\n\nThank you!\n— ${data.settings.studioName}`
        });
        return;
      }

      const remindDel = target.closest("[data-remind-del]");
      if (remindDel) {
        if (!requirePlan("pro", "1-click WhatsApp & Email reminders unlock on Pro Studio (or 14-day Free Trial).")) return;
        const d = data.deliverables.find((x) => x.id === remindDel.dataset.remindDel);
        if (!d) return;
        const p = getProject(d.projectId);
        const c = getClient(p ? p.clientId : "");
        openReminderModal({
          client: c,
          subject: `Ready for review: ${d.title} (${d.version})`,
          body: `Hi ${c.name},\n\n${d.title} (${d.version}) is uploaded in your ${data.settings.studioName} portal and ready for your review.\n\nPlease take a quick look and click Approve or leave any notes when you get a moment!\n— ${data.settings.studioName}`
        });
        return;
      }

      const openPrj = target.closest("[data-open-project]");
      if (openPrj) { openProjectDrawer(openPrj.dataset.openProject); return; }

      const approveBtn = target.closest("[data-approve-del]");
      if (approveBtn) {
        const d = data.deliverables.find((x) => x.id === approveBtn.dataset.approveDel);
        if (d) {
          d.status = "Approved";
          d.updatedAt = "Just now";
          logActivity(`Approved deliverable: ${d.title} (${d.version})`, "success");
          saveData();
          if (publicPortalSlug && window.VelaCloud) {
            window.VelaCloud.publicReviewDeliverable(publicPortalSlug, d.id, "Approved");
          } else if (isCloud && window.VelaCloud) {
            window.VelaCloud.updateDeliverable(d.id, "Approved");
            window.VelaCloud.logActivity(`Approved deliverable: ${d.title} (${d.version})`, "success");
          }
          dispatchStudioWebhook("deliverable.approved", { deliverableId: d.id, title: d.title, version: d.version });
          closeModal();
          renderShell();
          if (approveBtn.dataset.reopenProject) openProjectDrawer(approveBtn.dataset.reopenProject);
          toast(`${d.title} approved!`, "success");
        }
        return;
      }

      const revBtn = target.closest("[data-request-changes]");
      if (revBtn) { openChangesModal(revBtn.dataset.requestChanges); return; }

      const payBtn = target.closest("[data-pay-inv]");
      if (payBtn) {
        const inv = data.invoices.find((i) => i.id === payBtn.dataset.payInv);
        if (inv) {
          inv.status = "Paid";
          const paidInr = Math.round(invoiceGrandTotalUsd(inv) * 84);
          (data.workshop.transactions ||= []).unshift({
            id: uid("tx"), txRef: `PAY_${Date.now().toString(36).toUpperCase()}`, invoiceId: inv.id,
            kind: "invoice_payment", method: "UPI / Card", amountInr: paidInr,
            status: "Completed", date: new Date().toISOString().slice(0, 10), note: `${inv.number} confirmed`
          });
          logActivity(`${inv.number} marked Paid (${money(invoiceGrandTotalUsd(inv))})`, "success");
          recalcMonthlyRevenue();
          saveData();
          if (isCloud && window.VelaCloud) {
            window.VelaCloud.markInvoicePaid(inv.id, paidInr, "UPI / Card", `${inv.number} confirmed`);
            window.VelaCloud.logActivity(`${inv.number} marked Paid (${money(invoiceGrandTotalUsd(inv))})`, "success");
          }
          dispatchStudioWebhook("invoice.paid", { invoiceNumber: inv.number, amountInr: paidInr });
          closeModal();
          renderShell();
          toast(`${inv.number} marked Paid!`, "success");
        }
        return;
      }

      const viewInv = target.closest("[data-view-inv]");
      if (viewInv) { openInvoiceModal(viewInv.dataset.viewInv); return; }

      if (target.closest("#cmdkTrigger")) { openCommandPalette(); return; }

      const cpPortal = target.closest("[data-copy-portal]");
      if (cpPortal) {
        const cli = getClient(cpPortal.dataset.copyPortal);
        copyLink("client portal", `portal/${cli.portalSlug || cli.id}`);
        return;
      }
      const waPortal = target.closest("[data-wa-portal]");
      if (waPortal) {
        const cli = getClient(waPortal.dataset.waPortal);
        const pUrl = `${window.location.origin}${window.location.pathname}?portal=${encodeURIComponent(cli.portalSlug || cli.id)}`;
        openReminderModal({
          client: cli,
          subject: `${data.settings.studioName} — Your Client Portal Link`,
          body: `Hi ${cli.name},\n\nHere is your live ${data.settings.studioName} Client Portal link to track milestones, approve deliverables, and view invoices:\n${pUrl}\n\nLooking forward to your feedback!`
        });
        return;
      }
      if (target.closest("[data-load-starter]")) {
        if (isCloud && window.VelaCloud) {
          toast("Adding starter client & project to your Cloud workspace…", "info");
          const ok = await window.VelaCloud.loadStarterSamplesToCloud(window.VELA_SEED_DATA);
          const sbSession = await window.VelaCloud.getSession();
          if (ok && sbSession && sbSession.user) {
            const fresh = await window.VelaCloud.loadWorkspace(sbSession.user);
            if (fresh) { data = fresh; ensureSettings(data); saveData(); renderShell(); toast("Starter sample added to Cloud!", "success"); }
          } else {
            toast("Could not load starter sample right now", "error");
          }
        } else {
          const s = clone(window.VELA_SEED_DATA);
          if (!data.clients.length && s.clients[0]) data.clients.push(s.clients[0]);
          if (!data.projects.length && s.projects[0]) data.projects.push(s.projects[0]);
          if (!data.deliverables.length && s.deliverables[0]) data.deliverables.push(s.deliverables[0]);
          if (!data.invoices.length && s.invoices[0]) data.invoices.push(s.invoices[0]);
          saveData(); renderShell(); toast("Starter templates loaded!", "success");
        }
        return;
      }
      const cpDel = target.closest("[data-copy-del]");
      if (cpDel) { copyLink("deliverable", `deliverable/${cpDel.dataset.copyDel}`); return; }
    });

    document.addEventListener("change", async (e) => {
      const roleSel = e.target.closest("[data-team-role]");
      if (roleSel) {
        const memId = roleSel.dataset.teamRole;
        const newRole = roleSel.value === "admin" ? "admin" : "editor";
        const mem = (data.workshop.teamMembers || []).find((m) => m.id === memId);
        if (mem) {
          mem.role = newRole;
          if (isCloud && window.VelaCloud) await window.VelaCloud.updateTeamMemberRole(memId, newRole);
          saveData();
          toast(`Updated ${mem.name}'s role to ${newRole}`, "success");
        }
        return;
      }
      const tkSel = e.target.closest("[data-task-status]");
      if (tkSel) {
        const [pId, tId] = tkSel.dataset.taskStatus.split(":");
        const tk = (data.workshop.tasks || []).find((x) => x.id === tId);
        if (tk) {
          tk.status = tkSel.value;
          if (isCloud && window.VelaCloud) await window.VelaCloud.updateTaskStatus(tId, tk.status);
          saveData();
          toast(`Task moved to ${tk.status}`, "info");
        }
        return;
      }
      const m = e.target.closest("[data-toggle-milestone]");
      if (m) {
        const [pId, mId] = m.dataset.toggleMilestone.split(":");
        const p = getProject(pId);
        if (!p) return;
        const ms = p.milestones.find((x) => x.id === mId);
        if (!ms) return;
        ms.done = m.checked;
        if (projectProgress(p) === 100) {
          p.status = "Completed";
          logActivity(`Completed all milestones on ${p.title}`, "success");
        } else if (p.status === "Completed") {
          p.status = "Active";
        }
        saveData();
        if (isCloud && window.VelaCloud) {
          window.VelaCloud.toggleMilestone(mId, ms.done, pId, p.status);
        }
        renderShell();
        openProjectDrawer(pId);
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k" && root() && !root().hidden) {
        e.preventDefault();
        openCommandPalette();
        return;
      }
      if (e.key === "Escape" && modalRoot().innerHTML) closeModal();
    });
  }

  async function openStudio(userSession) {
    publicPortalSlug = null;
    explicitClientPreview = false;
    session = userSession;
    saveSession(session);
    isCloud = false;

    if (window.VelaCloud && window.VelaCloud.isConfigured()) {
      try {
        const sbSession = await window.VelaCloud.getSession();
        if (sbSession && sbSession.user) {
          if (!sbSession.user.email_confirmed_at) {
            isCloud = true;
            openVerificationGate(sbSession.user);
            return;
          }
          const cloudData = await window.VelaCloud.loadWorkspace(sbSession.user);
          if (cloudData) {
            data = cloudData;
            isCloud = true;
            session.userId = sbSession.user.id;
            session.email = sbSession.user.email || session.email;
            session.name = (sbSession.user.user_metadata && sbSession.user.user_metadata.full_name) || session.name;
            session.initials = initials(session.name);
            saveSession(session);
          }
        }
      } catch (err) {
        toast("Cloud sync unavailable — using local backup", "error");
      }
    }

    if (!data) data = loadData();
    ensureSettings(data);
    previewClientId = data.clients[0] ? data.clients[0].id : null;
    const profRole = data.workshop && data.workshop.profile && data.workshop.profile.role;
    roleMode = (userSession.accountRole === "client" || profRole === "client") ? "client" : "freelancer";
    const hash = window.location.hash || "";
    const delMatch = hash.match(/^#deliverable\/([^/]+)/);
    const prjMatch = hash.match(/^#project\/([^/]+)/);
    activePage = delMatch ? "deliverables" : prjMatch ? "projects" : "overview";
    bindEvents();

    if (isCloud && window.VelaCloud && window.VelaCloud.subscribeRealtime) {
      window.VelaCloud.subscribeRealtime((kind, row) => {
        if (kind === "notification" && row) {
          data.workshop.notifications.unshift({
            id: row.id, kind: row.kind, title: row.title, body: row.body,
            linkTab: row.link_tab || "overview", isRead: false, time: "Just now"
          });
          renderShell();
          toast(row.title, "info");
        } else if (kind === "message" && row) {
          toast(`New message from ${row.sender_name}`, "info");
          renderShell();
        }
      });
    }

    if (landingEl()) landingEl().hidden = true;
    authShell().hidden = true;
    root().hidden = false;
    document.title = `${data.settings.studioName} — Client Portal`;
    renderShell();
    if (delMatch) openDeliverablePreview(decodeURIComponent(delMatch[1]));
    else if (prjMatch) openProjectDrawer(decodeURIComponent(prjMatch[1]));
    if (isCloud && pendingPickedPlan && getPlanInfo().isStarter) {
      const targetPlan = pendingPickedPlan;
      pendingPickedPlan = null;
      openUpgradeModal(targetPlan, "Activate your selected plan (or start your 14-day Pro Trial) to unlock paid features.");
    } else {
      pendingPickedPlan = null;
    }
  }

  async function openPublicPortal(slug) {
    if (!window.VelaCloud || !window.VelaCloud.isConfigured()) return false;
    const payload = await window.VelaCloud.fetchPublicPortal(slug);
    if (!payload) {
      toast("Client portal link not found or expired.", "error", 4500);
      return false;
    }
    publicPortalSlug = slug;
    isCloud = true;
    const portalSeed = clone(window.WORKSHOP_SEED || {});
    portalSeed.tasks = payload.tasks || [];
    portalSeed.contracts = payload.contracts || [];
    portalSeed.timeLogs = [];
    data = {
      currency: payload.currency || "INR",
      exchangeRates: window.VELA_SEED_DATA.exchangeRates,
      settings: payload.settings,
      monthlyRevenueUsd: [],
      clients: [payload.client],
      projects: payload.projects || [],
      deliverables: payload.deliverables || [],
      invoices: payload.invoices || [],
      activity: [],
      workshop: portalSeed
    };
    session = {
      name: payload.client.name,
      email: payload.client.email,
      initials: initials(payload.client.name),
      provider: "Portal"
    };
    previewClientId = payload.client.id;
    roleMode = "client";
    activePage = "overview";
    bindEvents();

    if (landingEl()) landingEl().hidden = true;
    authShell().hidden = true;
    root().hidden = false;
    document.title = `${payload.client.company} — ${data.settings.studioName}`;
    renderShell();
    return true;
  }

  function renderPublicPackagesHtml(services, selectedTiers, emptyMsg) {
    return (services || []).map((srv) => {
      const pkgs = srv.packages || {};
      const tKey = selectedTiers[srv.id] || (pkgs.standard ? "standard" : "basic");
      const p = pkgs[tKey] || { priceInr: 15000, days: 7, deliverables: "" };
      return `
        <article class="project-card" style="cursor:default;">
          <div class="card-eyebrow">${esc(srv.category)} · ${p.days || 7} days</div>
          <h3 class="card-title">${esc(srv.title)}</h3>
          <p class="card-desc">${esc(srv.summary)}</p>
          <div class="tier-grid">
            ${["basic", "standard", "premium"].filter((k) => pkgs[k]).map((k) => `
              <button type="button" class="tier-box ${tKey === k ? "is-selected" : ""}" data-pub-tier="${esc(srv.id)}:${k}">
                <span>${esc(pkgs[k].label || k)}</span>
                <strong>₹${(Number(pkgs[k].priceInr) || 0).toLocaleString("en-IN")}</strong>
                <small>${pkgs[k].days}d</small>
              </button>`).join("")}
          </div>
          ${p.deliverables ? `<div style="font-size:.78rem;color:var(--text-secondary);padding:9px 11px;border-radius:10px;background:var(--surface);border:1px solid var(--border);">${esc(p.deliverables)}</div>` : ""}
          <div class="card-meta-row">
            <strong>₹${(Number(p.priceInr) || 0).toLocaleString("en-IN")} <span style="font-weight:400;color:var(--text-muted)">(${esc(p.label || tKey)})</span></strong>
            <span class="trust-chip trust-chip--emerald">0% Commission</span>
          </div>
        </article>`;
    }).join("") || `<div class="empty-state">${emptyMsg}</div>`;
  }

  function renderPublicReviewsHtml(reviews, badgeText) {
    return (reviews || []).map((rv) => `
      <article class="project-card" style="cursor:default;">
        <div class="card-head-row">
          <div><div class="card-eyebrow">${esc(rv.projectTitle || "Verified Project")}</div><strong>${esc(rv.reviewerName || "Client")}</strong></div>
          <span class="stars">${"★".repeat(Math.max(1, Math.min(5, Math.round(rv.rating || 5))))}</span>
        </div>
        <p class="card-desc" style="-webkit-line-clamp:4;">"${esc(rv.comment)}"</p>
        <div class="card-meta-row"><span>${esc(rv.createdAt || "")}</span><span class="verified-chip">${esc(badgeText)}</span></div>
      </article>`).join("");
  }

  async function openPublicTalent(talentId) {
    let payload = null;
    if (window.VelaCloud && window.VelaCloud.isConfigured() && /^[0-9a-f-]{36}$/i.test(talentId)) {
      payload = await window.VelaCloud.fetchPublicTalent(talentId);
    }
    if (!payload && window.WORKSHOP_SEED) {
      const seedTal = (window.WORKSHOP_SEED.talent || []).find((t) => t.id === talentId);
      if (seedTal) {
        payload = {
          ...seedTal,
          portfolio: window.WORKSHOP_SEED.portfolio || [],
          services: (window.WORKSHOP_SEED.services || []).filter((s) => s.freelancerId === seedTal.id),
          reviews: (window.WORKSHOP_SEED.reviews || []).filter((r) => r.revieweeId === seedTal.id || r.reviewerRole === "client")
        };
      }
    }
    if (!payload) {
      toast("Public freelancer showcase not found or private.", "error", 4000);
      return false;
    }

    if (landingEl()) landingEl().hidden = true;
    authShell().hidden = true;
    const r = root();
    r.hidden = false;
    document.title = `${payload.fullName} — Vela Workshop Showcase`;
    const rateInr = Number(payload.hourlyRateInr) || 1500;
    const selectedTiers = {};

    const drawShowcase = () => {
      const pkgHtml = renderPublicPackagesHtml(payload.services, selectedTiers, `Ask ${esc(payload.fullName)} for a custom package quote.`);
      const revHtml = renderPublicReviewsHtml(payload.reviews, "✓ Verified Work");

      r.innerHTML = `
        <div style="grid-column:1 / -1;min-height:100dvh;padding:32px clamp(16px,5vw,64px);max-width:1100px;margin:0 auto;width:100%;">
          <header style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:20px;border-bottom:1px solid var(--border);margin-bottom:24px;">
            <a href="${esc(window.location.pathname)}" class="landing-brand">
              <span class="brand-mark"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4.5 18.75L12 4.25L19.5 18.75L12 14.35L4.5 18.75Z" fill="currentColor"/></svg></span>
              <span>Vela Workshop · Talent Showcase</span>
            </a>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${safeUrl(payload.introVideoUrl) ? `<a class="btn-sm-secondary" href="${esc(safeUrl(payload.introVideoUrl))}" target="_blank" rel="noopener">▶ Watch 30s Intro</a>` : ""}
              <a class="btn-sm-primary" href="${esc(window.location.pathname)}">Hire on Vela Workshop →</a>
            </div>
          </header>

          <section class="panel" style="margin-bottom:20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:14px;">
                <span class="avatar" style="width:62px;height:62px;font-size:1.1rem;">${payload.avatarUrl ? `<img src="${esc(payload.avatarUrl)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;" />` : initials(payload.fullName)}</span>
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <h1 style="margin:0;font-size:1.45rem;">${esc(payload.fullName)}</h1>
                    ${payload.verifiedBadge ? `<span class="verified-chip">✓ Verified</span>` : ""}
                    <span class="trust-chip">${esc(payload.niche || "Specialist")}</span>
                  </div>
                  <div style="color:var(--text-secondary);font-size:.9rem;margin-top:4px;">${esc(payload.headline)}</div>
                </div>
              </div>
              <div style="text-align:right;">
                <strong style="font-size:1.25rem;">₹${rateInr.toLocaleString("en-IN")}/hr</strong>
                <div style="font-size:.76rem;color:var(--text-muted);">${payload.rating || "5.0"} ★ (${payload.completedProjects || 0} completed) · Replies ${esc(payload.responseTime || "~1 hr")}</div>
              </div>
            </div>
            <p style="margin:14px 0;color:var(--text-secondary);line-height:1.6;">${esc(payload.bio || "")}</p>
            <div class="tag-row">${(payload.skills || []).map((sk) => `<span class="skill-tag">${esc(sk)}</span>`).join("")}</div>
          </section>

          <h2 style="font-size:1.05rem;margin:0 0 12px;">Service Packages (0% Marketplace Fee)</h2>
          <div class="card-grid" style="margin-bottom:24px;">${pkgHtml}</div>

          <h2 style="font-size:1.05rem;margin:0 0 12px;">Verified Portfolio</h2>
          <div class="portfolio-grid" style="margin-bottom:24px;">
            ${(payload.portfolio || []).map((pf) => `<article class="portfolio-tile"><div class="portfolio-thumb">${pf.imageUrl ? `<img src="${esc(pf.imageUrl)}" alt="" />` : `<span>Sample</span>`}</div><div style="padding:14px;"><div class="card-eyebrow">${esc(pf.category)}</div><strong>${esc(pf.title)}</strong><p style="font-size:.77rem;color:var(--text-secondary);">${esc(pf.summary)}</p></div></article>`).join("") || `<div class="empty-state">No public portfolio samples yet.</div>`}
          </div>

          ${revHtml ? `<h2 style="font-size:1.05rem;margin:0 0 12px;">Verified Client Reviews (${(payload.reviews || []).length})</h2><div class="card-grid">${revHtml}</div>` : ""}
        </div>`;

      r.querySelectorAll("[data-pub-tier]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const [sid, k] = btn.dataset.pubTier.split(":");
          selectedTiers[sid] = k;
          drawShowcase();
        })
      );
    };
    drawShowcase();
    return true;
  }

  async function openAgencyPortal(studioSlug) {
    let payload = null;
    if (window.VelaCloud && window.VelaCloud.isConfigured() && window.VelaCloud.fetchAgencyPortal) {
      payload = await window.VelaCloud.fetchAgencyPortal(studioSlug);
    }
    if (!payload) {
      const seedSt = clone(window.VELA_SEED_DATA.settings);
      const wSeed = clone(window.WORKSHOP_SEED || {});
      if (String(studioSlug || "").toLowerCase() === String(seedSt.customSlug || "vela-studio").toLowerCase()) {
        payload = {
          studio: {
            studioName: seedSt.studioName,
            tagline: seedSt.tagline,
            accentHex: seedSt.accentHex,
            logoDataUrl: seedSt.logoDataUrl,
            businessAddress: seedSt.businessAddress,
            customSlug: studioSlug,
            teamSeats: 3,
            whiteLabel: true
          },
          profile: wSeed.profile,
          services: wSeed.services || [],
          portfolio: wSeed.portfolio || [],
          reviews: wSeed.reviews || []
        };
      }
    }
    if (!payload || !payload.studio) {
      toast("White-label Agency hub not found or plan inactive.", "error", 4500);
      return false;
    }

    const r = root();
    if (!r) return false;
    if (landingEl()) landingEl().hidden = true;
    authShell().hidden = true;
    r.hidden = false;
    const st = payload.studio;
    const prof = payload.profile || {};
    document.documentElement.style.setProperty("--accent-amber", st.accentHex || "#f5b971");
    document.title = `${st.studioName} — Client & Project Hub`;
    const selectedTiers = {};

    const drawAgency = () => {
      const pkgHtml = renderPublicPackagesHtml(payload.services, selectedTiers, `Contact ${esc(st.studioName)} for custom agency retainers.`);
      const revHtml = renderPublicReviewsHtml(payload.reviews, "✓ Verified Delivery");

      r.innerHTML = `
        <div style="grid-column:1 / -1;min-height:100dvh;padding:32px clamp(16px,5vw,64px);max-width:1100px;margin:0 auto;width:100%;">
          <header style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:20px;border-bottom:1px solid var(--border);margin-bottom:24px;">
            <div class="landing-brand">
              ${
                st.logoDataUrl
                  ? `<span class="brand-mark" style="overflow:hidden;padding:0;background:transparent;"><img src="${esc(st.logoDataUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:9px;" /></span>`
                  : `<span class="brand-mark" style="font-weight:800;font-size:.85rem;">${initials(st.studioName)}</span>`
              }
              <span>${esc(st.studioName)}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <span class="verified-chip">${st.teamSeats || 1}-Person Agency Team</span>
              <a class="btn-sm-primary" href="${esc(window.location.pathname)}">Start Project →</a>
            </div>
          </header>

          <section class="panel" style="margin-bottom:20px;">
            <h1 style="margin:0 0 6px;font-size:1.55rem;">${esc(st.studioName)}</h1>
            <div style="color:var(--text-secondary);font-size:.95rem;margin-bottom:10px;">${esc(st.tagline || prof.headline || "Dedicated Digital Agency")}</div>
            <p style="margin:0 0 12px;color:var(--text-secondary);line-height:1.6;">${esc(prof.bio || "Full-service creative studio managing client milestones, deliverables, and transparent retainers.")}</p>
            ${st.businessAddress ? `<div style="font-size:.78rem;color:var(--text-muted);">${esc(st.businessAddress)}</div>` : ""}
          </section>

          <h2 style="font-size:1.05rem;margin:0 0 12px;">Agency Retainers &amp; Packages</h2>
          <div class="card-grid" style="margin-bottom:24px;">${pkgHtml}</div>

          <h2 style="font-size:1.05rem;margin:0 0 12px;">Selected Agency Work</h2>
          <div class="portfolio-grid" style="margin-bottom:24px;">
            ${(payload.portfolio || []).map((pf) => `<article class="portfolio-tile"><div class="portfolio-thumb">${pf.imageUrl ? `<img src="${esc(pf.imageUrl)}" alt="" />` : `<span>Sample</span>`}</div><div style="padding:14px;"><div class="card-eyebrow">${esc(pf.category)}</div><strong>${esc(pf.title)}</strong><p style="font-size:.77rem;color:var(--text-secondary);">${esc(pf.summary)}</p></div></article>`).join("") || `<div class="empty-state">No public case studies added yet.</div>`}
          </div>

          ${revHtml ? `<h2 style="font-size:1.05rem;margin:0 0 12px;">Client Testimonials (${(payload.reviews || []).length})</h2><div class="card-grid">${revHtml}</div>` : ""}
        </div>`;

      r.querySelectorAll("[data-pub-tier]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const [sid, k] = btn.dataset.pubTier.split(":");
          selectedTiers[sid] = k;
          drawAgency();
        })
      );
    };
    drawAgency();
    return true;
  }

  async function closeStudio() {
    if (isCloud && window.VelaCloud) {
      await window.VelaCloud.signOut();
    }
    isCloud = false;
    data = null;
    saveSession(null);
    closeModal();
    root().hidden = true;
    if (landingEl()) landingEl().hidden = true;
    authShell().hidden = false;
    document.title = `Sign in — Vela Workshop`;
    const pwd = document.getElementById("signinPassword");
    if (pwd) pwd.value = "";
    toast("Signed out of Vela Workshop", "info");
  }

  async function restoreSession() {
    const params = new URLSearchParams(window.location.search);
    const agencySlug = params.get("studio");
    if (agencySlug) {
      const ok = await openAgencyPortal(agencySlug);
      if (ok) return;
    }
    const talentId = params.get("talent");
    if (talentId) {
      const ok = await openPublicTalent(talentId);
      if (ok) return;
    }
    const slug = params.get("portal");
    if (slug && window.VelaCloud && window.VelaCloud.isConfigured()) {
      const ok = await openPublicPortal(slug);
      if (ok) return;
    }
    if (window.VelaCloud && window.VelaCloud.isConfigured()) {
      const sbSession = await window.VelaCloud.getSession();
      if (sbSession && sbSession.user) {
        const name = (sbSession.user.user_metadata && sbSession.user.user_metadata.full_name) || sbSession.user.email.split("@")[0];
        await openStudio({ name, email: sbSession.user.email, initials: initials(name), provider: "Cloud" });
        return;
      }
    }
    try {
      const raw = localStorage.getItem(STORE_SESSION);
      if (raw) await openStudio(JSON.parse(raw));
    } catch (e) {}
  }

  window.VelaStudio = { open: openStudio, close: closeStudio, restoreSession, openPublicPortal, openPublicTalent, openAgencyPortal };
})();
