/**
 * Vela Workshop — Real Supabase Cloud Backend Adapter (v3.0)
 * Handles Auth, OAuth, Studio Bootstrapping (INR default), Full CRUD Sync,
 * Marketplace (Jobs, Proposals, Services, Talent, Reviews, Chat, Realtime),
 * Trust & Safety, Support, Transactions, Admin Dashboard, & Public Portals.
 */
(function () {
  "use strict";

  const STORE_OVERRIDE = "vela_cloud_keys_v1";
  const STORE_ACTIVE_STUDIO = "vela_active_studio_id";
  let client = null;
  let activeStudioId = null;
  let activeStudioRole = "owner";
  let availableStudios = [];
  let activeUserId = null;
  let activeUserEmail = "";
  let realtimeSub = null;

  function getKeys() {
    let local = {};
    try {
      const raw = localStorage.getItem(STORE_OVERRIDE);
      if (raw) local = JSON.parse(raw);
    } catch (e) {}
    const file = window.VELA_CLOUD_CONFIG || {};
    return {
      url: String(local.supabaseUrl || file.supabaseUrl || "").trim(),
      key: String(local.supabaseAnonKey || file.supabaseAnonKey || "").trim(),
      bucket: file.storageBucket || "vela-assets"
    };
  }

  function saveKeys(supabaseUrl, supabaseAnonKey) {
    try {
      if (!supabaseUrl && !supabaseAnonKey) localStorage.removeItem(STORE_OVERRIDE);
      else localStorage.setItem(STORE_OVERRIDE, JSON.stringify({ supabaseUrl, supabaseAnonKey }));
    } catch (e) {}
    client = null;
    activeStudioId = null;
    activeStudioRole = "owner";
    availableStudios = [];
  }

  function isConfigured() {
    const k = getKeys();
    return Boolean(k.url.startsWith("https://") && k.key.length > 20 && window.supabase && typeof window.supabase.createClient === "function");
  }

  function getClient() {
    if (!isConfigured()) return null;
    if (!client) {
      const k = getKeys();
      client = window.supabase.createClient(k.url, k.key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    }
    return client;
  }

  /* ---- Auth ---- */
  let cachedProviders = null;

  async function getEnabledProviders() {
    if (cachedProviders) return cachedProviders;
    const k = getKeys();
    if (!k.url || !k.key) return null;
    try {
      const res = await fetch(`${k.url}/auth/v1/settings`, { headers: { apikey: k.key } });
      if (!res.ok) return null;
      const json = await res.json();
      cachedProviders = (json && json.external) || null;
      return cachedProviders;
    } catch (e) {
      return null;
    }
  }

  async function getSession() {
    const sb = getClient();
    if (!sb) return null;
    const { data, error } = await sb.auth.getSession();
    if (error) return null;
    return data && data.session ? data.session : null;
  }

  async function signUp(name, email, password, accountRole) {
    const sb = getClient();
    if (!sb) return { error: new Error("Cloud backend not configured.") };
    const safeRole = accountRole === "client" ? "client" : "freelancer";
    const emailRedirectTo = window.location.origin + window.location.pathname;
    return sb.auth.signUp({ email, password, options: { data: { full_name: name, account_role: safeRole }, emailRedirectTo } });
  }

  async function resendVerification(email) {
    const sb = getClient();
    if (!sb) return { error: new Error("Cloud backend not configured.") };
    const emailRedirectTo = window.location.origin + window.location.pathname;
    return sb.auth.resend({ type: "signup", email, options: { emailRedirectTo } });
  }

  async function refreshUser() {
    const sb = getClient();
    if (!sb) return null;
    await sb.auth.refreshSession();
    const { data } = await sb.auth.getUser();
    return data && data.user ? data.user : null;
  }

  async function invokeCheckout(payload) {
    const sb = getClient();
    if (!sb) return { error: "Cloud backend not connected." };
    const { data, error } = await sb.functions.invoke("razorpay-checkout", { body: payload });
    if (error) {
      let msg = error.message || "Checkout request failed.";
      try {
        if (error.context && typeof error.context.json === "function") {
          const parsed = await error.context.json();
          if (parsed && parsed.error) msg = parsed.error;
        }
      } catch (e) {}
      return { data: null, error: msg };
    }
    return { data, error: null };
  }

  async function signIn(email, password) {
    const sb = getClient();
    if (!sb) return { error: new Error("Cloud backend not configured.") };
    return sb.auth.signInWithPassword({ email, password });
  }

  async function signInOAuth(provider) {
    const sb = getClient();
    if (!sb) return { error: new Error("Cloud backend not configured.") };
    const redirectTo = window.location.origin + window.location.pathname;
    return sb.auth.signInWithOAuth({ provider, options: { redirectTo } });
  }

  async function resetPassword(email) {
    const sb = getClient();
    if (!sb) return { error: new Error("Cloud backend not configured.") };
    const redirectTo = window.location.origin + window.location.pathname;
    return sb.auth.resetPasswordForEmail(email, { redirectTo });
  }

  async function signOut() {
    const sb = getClient();
    if (realtimeSub && sb) {
      try { sb.removeChannel(realtimeSub); } catch (e) {}
      realtimeSub = null;
    }
    activeStudioId = null;
    activeUserId = null;
    activeUserEmail = "";
    if (sb) await sb.auth.signOut();
  }

  /* ---- Studio + Profile Bootstrapping ---- */
  async function ensureStudioAndProfile(user) {
    const sb = getClient();
    if (!sb || !user) return {};
    activeUserId = user.id;
    activeUserEmail = String(user.email || "").toLowerCase();

    let { data: ownStudio } = await sb.from("studios").select("*").eq("owner_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
    const displayName = (user.user_metadata && user.user_metadata.full_name) || (user.email || "User").split("@")[0];

    if (!ownStudio) {
      const res = await sb
        .from("studios")
        .insert({
          owner_id: user.id,
          studio_name: `${displayName}'s Workshop`,
          tagline: "Client Portal",
          currency: "INR"
        })
        .select("*")
        .single();
      if (res.error) throw res.error;
      ownStudio = res.data;
    }

    let teamStudios = [];
    try {
      const { data: claimed } = await sb.rpc("claim_my_studio_memberships");
      if (Array.isArray(claimed)) teamStudios = claimed;
    } catch (e) {}

    availableStudios = [
      { studioId: ownStudio.id, studioName: ownStudio.studio_name, plan: ownStudio.plan || "starter", role: "owner" },
      ...teamStudios.filter((t) => t && t.studioId && t.studioId !== ownStudio.id)
    ];

    let studio = ownStudio;
    activeStudioRole = "owner";
    let desiredId = "";
    try { desiredId = localStorage.getItem(STORE_ACTIVE_STUDIO) || ""; } catch (e) {}
    if (desiredId && desiredId !== ownStudio.id) {
      const match = availableStudios.find((s) => s.studioId === desiredId);
      if (match) {
        const { data: teamSt } = await sb.from("studios").select("*").eq("id", match.studioId).maybeSingle();
        if (teamSt) {
          studio = teamSt;
          activeStudioRole = match.role || "editor";
        }
      }
    }

    activeStudioId = studio.id;

    let { data: profile } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (!profile) {
      const isOwnerAdmin = activeUserEmail === "akshay80775@gmail.com";
      const metaRole = (user.user_metadata && user.user_metadata.account_role === "client") ? "client" : "freelancer";
      const pRes = await sb
        .from("profiles")
        .insert({
          id: user.id,
          role: isOwnerAdmin ? "admin" : metaRole,
          full_name: displayName,
          email: user.email || "",
          headline: metaRole === "client" ? "Hiring on Vela Workshop" : "Freelancer on Vela Workshop",
          skills: metaRole === "client" ? ["Product", "Hiring"] : ["Design", "Development"],
          hourly_rate_inr: 1500,
          company_name: studio.studio_name
        })
        .select("*")
        .single();
      profile = pRes.data || null;
    }

    return { studio, profile };
  }

  function buildMonthlyRevenue(invoices, taxRate) {
    const now = new Date();
    const monthlyMap = {};
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString("en-US", { month: "short" });
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap[key] = { month: label, amount: 0 };
      months.push(key);
    }
    const mult = 1 + (Number(taxRate) || 0) / 100;
    invoices.forEach((inv) => {
      if (inv.status !== "Paid") return;
      const amt = (Number(inv.amount_usd != null ? inv.amount_usd : inv.amountUsd) || 0) * mult;
      const key = String(inv.issue_date || inv.issueDate || inv.due_date || inv.dueDate || "").slice(0, 7);
      if (monthlyMap[key]) monthlyMap[key].amount += amt;
      else monthlyMap[months[months.length - 1]].amount += amt;
    });
    return months.map((k) => monthlyMap[k]);
  }

  async function loadWorkspace(user) {
    const sb = getClient();
    const { studio, profile } = await ensureStudioAndProfile(user);
    if (!sb || !studio) return null;

    const [
      clientsRes, projectsRes, milestonesRes, delRes, msgRes, invRes, actRes,
      jobsRes, savedRes, propRes, srvRes, tasksRes, ctrRes, revRes, ntfRes,
      txRes, repRes, blkRes, supRes, pfRes, talentRes, dmRes, subsRes, timeRes, membersRes
    ] = await Promise.all([
      sb.from("clients").select("*").eq("studio_id", studio.id).order("created_at", { ascending: false }),
      sb.from("projects").select("*").or(`studio_id.eq.${studio.id},freelancer_user_id.eq.${user.id},client_user_id.eq.${user.id}`).order("created_at", { ascending: false }),
      sb.from("milestones").select("*").order("sort_order", { ascending: true }),
      sb.from("deliverables").select("*").order("updated_at", { ascending: false }),
      sb.from("messages").select("*").order("created_at", { ascending: true }),
      sb.from("invoices").select("*").order("created_at", { ascending: false }),
      sb.from("activity_logs").select("*").eq("studio_id", studio.id).order("created_at", { ascending: false }).limit(10),
      sb.from("jobs").select("*").order("created_at", { ascending: false }),
      sb.from("saved_jobs").select("job_id").eq("user_id", user.id),
      sb.from("proposals").select("*").order("created_at", { ascending: false }),
      sb.from("services").select("*").order("created_at", { ascending: false }),
      sb.from("project_tasks").select("*").order("created_at", { ascending: false }),
      sb.from("contracts").select("*").order("created_at", { ascending: false }),
      sb.from("reviews").select("*").order("created_at", { ascending: false }),
      sb.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
      sb.from("transactions").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
      sb.from("reports_disputes").select("*").order("created_at", { ascending: false }),
      sb.from("blocked_users").select("*").eq("blocker_id", user.id),
      sb.from("support_tickets").select("*").order("created_at", { ascending: false }),
      sb.from("portfolio_items").select("*").order("created_at", { ascending: false }),
      sb.from("profiles").select("*").order("created_at", { ascending: false }),
      sb.from("direct_messages").select("*").order("created_at", { ascending: true }),
      sb.from("subscriptions").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
      sb.from("time_logs").select("*").order("work_date", { ascending: false }),
      sb.from("studio_members").select("*").eq("studio_id", studio.id).neq("status", "revoked").order("created_at", { ascending: true })
    ]);

    const projectIds = new Set((projectsRes.data || []).map((p) => p.id));
    const scopeItem = (row) => row.studio_id === studio.id || (row.project_id && projectIds.has(row.project_id));
    const scopedDeliverables = (delRes.data || []).filter(scopeItem);
    const scopedInvoices = (invRes.data || []).filter(scopeItem);
    const scopedContracts = (ctrRes.data || []).filter(scopeItem);
    const scopedTimeLogs = (timeRes.data || []).filter(scopeItem);
    const milestonesByPrj = {};
    (milestonesRes.data || []).forEach((m) => {
      if (!projectIds.has(m.project_id)) return;
      (milestonesByPrj[m.project_id] ||= []).push({ id: m.id, title: m.title, done: m.done });
    });

    const msgsByPrj = {};
    (msgRes.data || []).forEach((m) => {
      if (!projectIds.has(m.project_id)) return;
      (msgsByPrj[m.project_id] ||= []).push({
        id: m.id,
        author: m.author,
        sender: m.sender_name,
        text: m.body,
        time: new Date(m.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      });
    });

    const taxRate = Number(studio.tax_rate) || 0;
    const invoicesRaw = scopedInvoices;
    const savedSet = new Set((savedRes.data || []).map((s) => s.job_id));

    // Group DMs into threads cleanly
    const dmMap = {};
    (dmRes.data || []).forEach((m) => {
      const otherId = m.sender_id === user.id ? m.recipient_id : m.sender_id;
      if (!dmMap[otherId]) {
        const prof = (talentRes.data || []).find((p) => p.id === otherId);
        dmMap[otherId] = {
          id: `dm_${otherId}`,
          partnerId: otherId,
          partnerName: (prof && prof.full_name) || m.sender_name || "User",
          partnerCompany: (prof && prof.company_name) || m.context_label || "Vela Workshop",
          contextLabel: m.context_label || "Direct Message",
          unread: 0,
          blocked: false,
          messages: []
        };
      }
      if (m.recipient_id === user.id && !m.is_read) dmMap[otherId].unread += 1;
      dmMap[otherId].messages.push({
        id: m.id,
        from: m.sender_id === user.id ? "me" : "partner",
        sender: m.sender_id === user.id ? "You" : m.sender_name,
        time: new Date(m.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        body: m.body,
        attachmentUrl: m.attachment_url || "",
        attachmentName: m.attachment_name || ""
      });
    });

    const workshop = {
      profile: profile
        ? {
            id: profile.id,
            role: profile.role,
            fullName: profile.full_name,
            email: profile.email || user.email,
            avatarUrl: profile.avatar_url || "",
            headline: profile.headline || "",
            niche: profile.niche || "Web & Portals",
            introVideoUrl: profile.intro_video_url || "",
            responseTime: profile.response_time || "~1 hr",
            availability: profile.availability || "Available Now",
            languages: Array.isArray(profile.languages) ? profile.languages : ["English", "Hindi"],
            bio: profile.bio || "",
            skills: Array.isArray(profile.skills) ? profile.skills : [],
            experienceYears: Number(profile.experience_years) || 1,
            hourlyRateInr: Number(profile.hourly_rate_inr) || 1500,
            companyName: profile.company_name || studio.studio_name,
            companyWebsite: profile.company_website || "",
            verifiedBadge: Boolean(profile.verified_badge || user.email_confirmed_at),
            privacyPublicProfile: profile.privacy_public_profile !== false
          }
        : window.WORKSHOP_SEED.profile,
      portfolio: (pfRes.data || []).map((p) => ({
        id: p.id, ownerId: p.owner_id, title: p.title, category: p.category,
        imageUrl: p.image_url, projectUrl: p.project_url, summary: p.summary
      })),
      talent: (talentRes.data || []).map((t) => {
        const tReviews = (revRes.data || []).filter((r) => r.reviewee_id === t.id);
        const avg = tReviews.length ? (tReviews.reduce((s, r) => s + r.rating, 0) / tReviews.length).toFixed(1) : "5.0";
        return {
          id: t.id, fullName: t.full_name, headline: t.headline, bio: t.bio,
          niche: t.niche || "Web & Portals", introVideoUrl: t.intro_video_url || "",
          responseTime: t.response_time || "~1 hr",
          availability: t.availability || "Available Now",
          languages: Array.isArray(t.languages) ? t.languages : ["English", "Hindi"],
          skills: Array.isArray(t.skills) ? t.skills : [], experienceYears: t.experience_years || 1,
          hourlyRateInr: Number(t.hourly_rate_inr) || 1500, rating: Number(avg),
          completedProjects: tReviews.length, verifiedBadge: Boolean(t.verified_badge),
          companyName: t.company_name || "", avatarUrl: t.avatar_url || "", shortlisted: false
        };
      }),
      jobs: (jobsRes.data || []).map((j) => ({
        id: j.id, clientId: j.client_id, clientName: j.client_name, companyName: j.company_name,
        title: j.title, description: j.description, category: j.category,
        experienceLevel: j.experience_level, pricingType: j.pricing_type,
        budgetInr: Number(j.budget_inr) || 0, deadline: j.deadline || "",
        maxBids: Number(j.max_bids) || 12, clientHireRate: j.client_hire_rate != null ? Number(j.client_hire_rate) : 92,
        verifiedPayment: j.verified_payment !== false,
        skillsRequired: Array.isArray(j.skills_required) ? j.skills_required : [],
        status: j.status, saved: savedSet.has(j.id),
        createdAt: new Date(j.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      })),
      proposals: (propRes.data || []).map((p) => ({
        id: p.id, jobId: p.job_id, freelancerId: p.freelancer_id, freelancerName: p.freelancer_name,
        coverLetter: p.cover_letter, bidInr: Number(p.bid_inr) || 0,
        deliveryDays: p.delivery_days || 7, termsNotes: p.terms_notes || "",
        introVideoUrl: p.intro_video_url || "", milestonesPlan: p.milestones_plan || "",
        status: p.status, updatedAt: new Date(p.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      })),
      services: (srvRes.data || []).map((s) => ({
        id: s.id, freelancerId: s.freelancer_id, freelancerName: s.freelancer_name,
        title: s.title, category: s.category, summary: s.summary, sampleUrl: s.sample_url || "",
        packages: s.packages || {}, addons: Array.isArray(s.addons) ? s.addons : []
      })),
      tasks: (tasksRes.data || []).filter((t) => projectIds.has(t.project_id)).map((t) => ({
        id: t.id, projectId: t.project_id, title: t.title, assignee: t.assignee,
        priority: t.priority, dueDate: t.due_date || "", status: t.status
      })),
      contracts: scopedContracts.map((c) => ({
        id: c.id, projectId: c.project_id, title: c.title, terms: c.terms,
        amountInr: Number(c.amount_inr) || 0, escrowProtected: c.escrow_protected !== false,
        signedByFreelancer: c.signed_by_freelancer,
        signedByClient: c.signed_by_client, signedAt: c.signed_at ? String(c.signed_at).slice(0, 10) : "",
        changeRequestNote: c.change_request_note || "",
        changeRequestInr: Number(c.change_request_inr) || 0,
        changeRequestStatus: c.change_request_status || "None"
      })),
      timeLogs: scopedTimeLogs.map((tl) => ({
        id: tl.id, projectId: tl.project_id, loggedBy: tl.logged_by,
        workDate: tl.work_date, hours: Number(tl.hours) || 0,
        hourlyRateInr: Number(tl.hourly_rate_inr) || 1500,
        memo: tl.memo || "", billed: Boolean(tl.billed)
      })),
      directThreads: Object.values(dmMap),
      reviews: (revRes.data || []).map((r) => ({
        id: r.id, reviewerName: r.reviewer_name, revieweeId: r.reviewee_id,
        revieweeName: r.reviewee_name, reviewerRole: r.reviewer_role,
        projectTitle: r.project_title, rating: r.rating, comment: r.comment,
        verified: r.verified, createdAt: new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      })),
      notifications: (ntfRes.data || []).map((n) => ({
        id: n.id, kind: n.kind, title: n.title, body: n.body, linkTab: n.link_tab || "overview",
        isRead: n.is_read, time: new Date(n.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      })),
      transactions: (txRes.data || []).map((t) => ({
        id: t.id, txRef: t.tx_ref, invoiceId: t.invoice_id || "", kind: t.kind,
        method: t.method, amountInr: Number(t.amount_inr) || 0, status: t.status,
        date: String(t.created_at).slice(0, 10), note: t.note || ""
      })),
      reports: (repRes.data || []).map((r) => ({
        id: r.id, reporterEmail: r.reporter_email, targetLabel: r.target_label,
        kind: r.kind, reason: r.reason, status: r.status, resolutionNote: r.resolution_note || "",
        createdAt: String(r.created_at).slice(0, 10)
      })),
      blockedLabels: (blkRes.data || []).map((b) => b.blocked_label),
      supportTickets: (supRes.data || []).map((s) => ({
        id: s.id, category: s.category, subject: s.subject, message: s.message,
        status: s.status, createdAt: String(s.created_at).slice(0, 10)
      })),
      billingHistory: (subsRes.data || []).map((s) => ({
        id: s.id, plan: s.plan, cycle: s.billing_cycle, currency: s.currency,
        amount: (Number(s.amount_minor) || 0) / 100, status: s.status,
        date: String(s.created_at).slice(0, 10)
      })),
      teamMembers: (membersRes.data || []).map((m) => ({
        id: m.id, email: m.member_email, name: m.member_name || m.member_email.split("@")[0],
        role: m.role || "editor", status: m.status || "invited",
        createdAt: String(m.created_at || "").slice(0, 10)
      }))
    };

    const trialEndsAt = studio.trial_ends_at || "";
    const trialActive = studio.plan === "starter" && trialEndsAt && new Date(trialEndsAt).getTime() > Date.now();
    const effectivePlan = (studio.plan === "agency" || studio.plan === "pro") ? studio.plan : (trialActive ? "pro" : "starter");

    const ownClients = (clientsRes.data || []).map((c) => ({
      id: c.id, portalSlug: c.portal_slug, name: c.name, company: c.company,
      email: c.email, phone: c.phone || "", color: c.color || "amber", joined: c.joined
    }));
    const clientIdsSeen = new Set(ownClients.map((c) => c.id));
    (projectsRes.data || []).forEach((p) => {
      if (p.client_id && !clientIdsSeen.has(p.client_id)) {
        clientIdsSeen.add(p.client_id);
        const partnerId = p.client_user_id === user.id ? p.freelancer_user_id : p.client_user_id;
        const prof = (talentRes.data || []).find((pr) => pr.id === partnerId);
        ownClients.push({
          id: p.client_id, portalSlug: "", name: (prof && prof.full_name) || "Marketplace Partner",
          company: (prof && (prof.company_name || prof.full_name)) || "Connected Contract",
          email: (prof && prof.email) || "", phone: "", color: "emerald", joined: String(p.created_at || "").slice(0, 10), isSharedCounterpart: true
        });
      }
    });

    return {
      currency: studio.currency || "INR",
      exchangeRates: window.VELA_SEED_DATA.exchangeRates,
      settings: {
        studioName: studio.studio_name,
        tagline: studio.tagline,
        accentHex: studio.accent_hex,
        logoDataUrl: studio.logo_url || "",
        businessAddress: studio.business_address || "",
        taxRate,
        upiId: studio.upi_id || "",
        paymentLink: studio.payment_link || "",
        plan: studio.plan || "starter",
        effectivePlan,
        trialEndsAt,
        trialUsed: Boolean(studio.trial_used),
        customSlug: studio.custom_slug || "",
        customDomain: studio.custom_domain || "",
        webhookUrl: studio.webhook_url || "",
        apiKey: activeStudioRole === "owner" ? (studio.api_key || "") : "",
        workspaceRole: activeStudioRole,
        activeStudioId: studio.id,
        userId: user.id,
        availableStudios,
        supabaseUrl: getKeys().url,
        supabaseAnonKey: getKeys().key
      },
      monthlyRevenueUsd: buildMonthlyRevenue(invoicesRaw, taxRate),
      clients: ownClients,
      projects: (projectsRes.data || []).map((p) => ({
        id: p.id, studioId: p.studio_id, clientId: p.client_id, title: p.title, category: p.category,
        status: p.status, dueDate: p.due_date, budgetUsd: Number(p.budget_usd) || 0,
        description: p.description || "",
        freelancerUserId: p.freelancer_user_id || "", clientUserId: p.client_user_id || "", hiredVia: p.hired_via || "direct",
        milestones: milestonesByPrj[p.id] || [], messages: msgsByPrj[p.id] || []
      })),
      deliverables: scopedDeliverables.map((d) => ({
        id: d.id, projectId: d.project_id, title: d.title, version: d.version,
        type: d.file_type || "Preview", accent: d.accent || "amber",
        previewUrl: d.preview_url || "", externalUrl: d.external_url || "",
        status: d.status, note: d.note || "",
        updatedAt: new Date(d.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      })),
      invoices: invoicesRaw.map((i) => ({
        id: i.id, number: i.number, clientId: i.client_id, projectId: i.project_id || "",
        issueDate: i.issue_date, dueDate: i.due_date, amountUsd: Number(i.amount_usd) || 0,
        status: i.status, items: Array.isArray(i.items) ? i.items : []
      })),
      activity: (actRes.data || []).map((a) => ({
        id: a.id, text: a.text, tone: a.tone || "amber",
        time: new Date(a.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      })),
      workshop
    };
  }

  function subscribeRealtime(onChange) {
    const sb = getClient();
    if (!sb || !activeUserId) return;
    if (realtimeSub) {
      try { sb.removeChannel(realtimeSub); } catch (e) {}
    }
    realtimeSub = sb
      .channel(`vela_rt_${activeUserId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, (payload) => {
        if (payload.new && (payload.new.recipient_id === activeUserId || payload.new.sender_id === activeUserId)) {
          onChange("message", payload.new);
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${activeUserId}` }, (payload) => {
        onChange("notification", payload.new);
      })
      .subscribe();
  }

  /* ---- Core & Marketplace Writers ---- */
  async function updateSettings(settings, currency) {
    const sb = getClient();
    if (!sb || !activeStudioId) return { ok: false, error: "Not connected" };
    if (activeStudioRole !== "owner") return { ok: false, error: "Only the studio owner can update studio settings." };
    const cleanSlug = String(settings.customSlug || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 36);
    const { error } = await sb.from("studios").update({
      studio_name: settings.studioName, tagline: settings.tagline, accent_hex: settings.accentHex,
      logo_url: settings.logoDataUrl, business_address: settings.businessAddress,
      tax_rate: settings.taxRate, upi_id: settings.upiId, payment_link: settings.paymentLink,
      custom_slug: cleanSlug, custom_domain: String(settings.customDomain || "").trim(),
      webhook_url: String(settings.webhookUrl || "").trim(),
      currency: currency || "INR", updated_at: new Date().toISOString()
    }).eq("id", activeStudioId);
    if (error) return { ok: false, error: error.message };
    return { ok: true, customSlug: cleanSlug };
  }

  async function updateProfile(p) {
    const sb = getClient();
    if (!sb || !activeUserId) return;
    await sb.from("profiles").update({
      role: p.role === "admin" ? "admin" : p.role,
      full_name: p.fullName, headline: p.headline, niche: p.niche || "Web & Portals",
      intro_video_url: p.introVideoUrl || "", response_time: p.responseTime || "~1 hr",
      availability: p.availability || "Available Now",
      languages: Array.isArray(p.languages) ? p.languages : ["English", "Hindi"],
      bio: p.bio,
      skills: p.skills, experience_years: p.experienceYears, hourly_rate_inr: p.hourlyRateInr,
      company_name: p.companyName, company_website: p.companyWebsite,
      avatar_url: p.avatarUrl || "", privacy_public_profile: p.privacyPublicProfile,
      updated_at: new Date().toISOString()
    }).eq("id", activeUserId);
  }

  async function logActivity(text, tone) {
    const sb = getClient();
    if (!sb || !activeStudioId) return;
    await sb.from("activity_logs").insert({ studio_id: activeStudioId, text, tone });
  }

  async function addNotification(userId, kind, title, body, linkTab) {
    const sb = getClient();
    if (!sb) return;
    if (userId && userId !== activeUserId) {
      await sb.rpc("notify_marketplace_user", {
        p_target_user_id: userId, p_kind: kind, p_title: title, p_body: body, p_link_tab: linkTab || "overview"
      });
      return;
    }
    await sb.from("notifications").insert({ user_id: activeUserId, kind, title, body, link_tab: linkTab || "overview" });
  }

  async function markAllNotificationsRead() {
    const sb = getClient();
    if (!sb || !activeUserId) return;
    await sb.from("notifications").update({ is_read: true }).eq("user_id", activeUserId).eq("is_read", false);
  }

  async function createClient(c) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data, error } = await sb.from("clients").insert({
      studio_id: activeStudioId, name: c.name, company: c.company, email: c.email, phone: c.phone || "", color: c.color || "amber"
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function createProject(p) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data: prj, error } = await sb.from("projects").insert({
      studio_id: activeStudioId, client_id: p.clientId, title: p.title, category: p.category,
      status: p.status, due_date: p.dueDate, budget_usd: p.budgetUsd, description: p.description
    }).select("*").single();
    if (error) throw error;
    const msPayload = p.milestones.map((m, idx) => ({ project_id: prj.id, title: m.title, done: m.done, sort_order: idx }));
    const { data: msRows } = await sb.from("milestones").insert(msPayload).select("*");
    return { prj, msRows: msRows || [] };
  }

  async function toggleMilestone(milestoneId, done, projectId, newProjectStatus) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("milestones").update({ done }).eq("id", milestoneId);
    if (projectId && newProjectStatus) await sb.from("projects").update({ status: newProjectStatus }).eq("id", projectId);
  }

  async function createDeliverable(d) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data, error } = await sb.from("deliverables").insert({
      studio_id: activeStudioId, project_id: d.projectId, title: d.title, version: d.version,
      file_type: d.type, accent: d.accent, preview_url: d.previewUrl || "", external_url: d.externalUrl || "",
      status: d.status, note: d.note
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function updateDeliverable(id, status, note) {
    const sb = getClient();
    if (!sb) return;
    const patch = { status, updated_at: new Date().toISOString() };
    if (note !== undefined) patch.note = note;
    await sb.from("deliverables").update(patch).eq("id", id);
  }

  async function postMessage(projectId, author, senderName, body) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("messages").insert({ project_id: projectId, author, sender_name: senderName, body });
  }

  async function createInvoice(inv) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data, error } = await sb.from("invoices").insert({
      studio_id: activeStudioId, client_id: inv.clientId, project_id: inv.projectId || null,
      number: inv.number, issue_date: inv.issueDate, due_date: inv.dueDate,
      amount_usd: inv.amountUsd, status: inv.status, items: inv.items
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function markInvoicePaid(invoiceId, amountInr, method, note) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("invoices").update({ status: "Paid" }).eq("id", invoiceId);
    if (activeStudioId && activeUserId) {
      await sb.from("transactions").insert({
        studio_id: activeStudioId, owner_id: activeUserId, invoice_id: invoiceId,
        tx_ref: `PAY_${Date.now().toString(36).toUpperCase()}`, kind: "invoice_payment",
        method: method || "UPI", amount_inr: amountInr || 0, status: "Completed", note: note || "Invoice payment confirmed"
      });
    }
  }

  async function createTask(t) {
    const sb = getClient();
    if (!sb) return null;
    const { data } = await sb.from("project_tasks").insert({
      project_id: t.projectId, title: t.title, assignee: t.assignee, priority: t.priority, due_date: t.dueDate || null, status: t.status || "Todo"
    }).select("*").single();
    return data;
  }

  async function updateTaskStatus(taskId, status) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("project_tasks").update({ status }).eq("id", taskId);
  }

  async function createContract(c) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data } = await sb.from("contracts").insert({
      studio_id: activeStudioId, project_id: c.projectId || null, title: c.title,
      terms: c.terms, amount_inr: c.amountInr, escrow_protected: c.escrowProtected !== false,
      signed_by_freelancer: true, signed_by_client: false
    }).select("*").single();
    return data;
  }

  async function signContract(contractId) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("contracts").update({ signed_by_client: true, signed_at: new Date().toISOString() }).eq("id", contractId);
  }

  async function requestContractChange(contractId, extraInr, note) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("contracts").update({
      change_request_inr: extraInr || 0,
      change_request_note: note || "",
      change_request_status: "Pending"
    }).eq("id", contractId);
  }

  async function resolveContractChange(contractId, status, newAmountInr) {
    const sb = getClient();
    if (!sb) return;
    const patch = { change_request_status: status };
    if (status === "Approved" && newAmountInr != null) patch.amount_inr = newAmountInr;
    await sb.from("contracts").update(patch).eq("id", contractId);
  }

  async function createTimeLog(tl) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data } = await sb.from("time_logs").insert({
      studio_id: activeStudioId, project_id: tl.projectId, logged_by: tl.loggedBy || "You",
      work_date: tl.workDate || new Date().toISOString().slice(0, 10),
      hours: tl.hours, hourly_rate_inr: tl.hourlyRateInr || 1500, memo: tl.memo || "", billed: false
    }).select("*").single();
    return data;
  }

  async function markTimeLogsBilled(logIds) {
    const sb = getClient();
    if (!sb || !logIds || !logIds.length) return;
    await sb.from("time_logs").update({ billed: true }).in("id", logIds);
  }

  async function createJob(j) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data, error } = await sb.from("jobs").insert({
      client_id: activeUserId, client_name: j.clientName, company_name: j.companyName,
      title: j.title, description: j.description, category: j.category,
      experience_level: j.experienceLevel, pricing_type: j.pricingType, budget_inr: j.budgetInr,
      max_bids: j.maxBids || 12, client_hire_rate: j.clientHireRate || 95, verified_payment: j.verifiedPayment !== false,
      deadline: j.deadline || null, skills_required: j.skillsRequired || [], status: "Open"
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function toggleSavedJob(jobId, save) {
    const sb = getClient();
    if (!sb || !activeUserId) return;
    if (save) await sb.from("saved_jobs").upsert({ user_id: activeUserId, job_id: jobId }, { onConflict: "user_id,job_id" });
    else await sb.from("saved_jobs").delete().eq("user_id", activeUserId).eq("job_id", jobId);
  }

  async function submitProposal(p) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data, error } = await sb.from("proposals").insert({
      job_id: p.jobId, freelancer_id: activeUserId, freelancer_name: p.freelancerName,
      cover_letter: p.coverLetter, bid_inr: p.bidInr, delivery_days: p.deliveryDays,
      terms_notes: p.termsNotes, intro_video_url: p.introVideoUrl || "", milestones_plan: p.milestonesPlan || "",
      status: "Submitted"
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function updateProposal(proposalId, status, termsNotes) {
    const sb = getClient();
    if (!sb) return;
    const patch = { status, updated_at: new Date().toISOString() };
    if (termsNotes !== undefined) patch.terms_notes = termsNotes;
    await sb.from("proposals").update(patch).eq("id", proposalId);
  }

  async function createService(s) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data, error } = await sb.from("services").insert({
      freelancer_id: activeUserId, freelancer_name: s.freelancerName, title: s.title,
      category: s.category, summary: s.summary, packages: s.packages, addons: s.addons, sample_url: s.sampleUrl || ""
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function addPortfolioItem(item) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data } = await sb.from("portfolio_items").insert({
      owner_id: activeUserId, title: item.title, category: item.category,
      image_url: item.imageUrl || "", project_url: item.projectUrl || "", summary: item.summary || ""
    }).select("*").single();
    return data;
  }

  async function postReview(r) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data } = await sb.from("reviews").insert({
      reviewer_id: activeUserId, reviewee_id: r.revieweeId || activeUserId,
      reviewer_name: r.reviewerName, reviewee_name: r.revieweeName,
      project_title: r.projectTitle, reviewer_role: r.reviewerRole, rating: r.rating, comment: r.comment
    }).select("*").single();
    return data;
  }

  async function sendDirectMessage(recipientId, senderName, contextLabel, body, attachmentUrl, attachmentName) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data } = await sb.from("direct_messages").insert({
      sender_id: activeUserId, recipient_id: recipientId || activeUserId,
      sender_name: senderName, context_type: "direct", context_label: contextLabel || "Direct Message",
      body, attachment_url: attachmentUrl || "", attachment_name: attachmentName || ""
    }).select("*").single();
    return data;
  }

  async function createReport(rep) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data } = await sb.from("reports_disputes").insert({
      reporter_id: activeUserId, reporter_email: activeUserEmail,
      target_label: rep.targetLabel, kind: rep.kind, reason: rep.reason
    }).select("*").single();
    return data;
  }

  async function blockUser(label, blockedUserId) {
    const sb = getClient();
    if (!sb || !activeUserId) return;
    await sb.from("blocked_users").insert({
      blocker_id: activeUserId, blocked_user_id: blockedUserId || null, blocked_label: label
    });
  }

  async function createSupportTicket(t) {
    const sb = getClient();
    if (!sb || !activeUserId) return null;
    const { data } = await sb.from("support_tickets").insert({
      user_id: activeUserId, user_email: activeUserEmail,
      category: t.category, subject: t.subject, message: t.message
    }).select("*").single();
    return data;
  }

  async function requestRefundOrCancel(txId, kind, reason) {
    const sb = getClient();
    if (!sb || !activeUserId) return;
    const nextStatus = kind === "refund" ? "Refunded" : "Cancelled";
    await sb.from("transactions").update({ status: nextStatus, note: reason }).eq("id", txId);
    await sb.from("reports_disputes").insert({
      reporter_id: activeUserId, reporter_email: activeUserEmail,
      target_label: `Tx ${txId}`, kind, reason, status: "Open"
    });
  }

  /* ---- Admin Operations (enforced by is_platform_admin() RLS!) ---- */
  function isAdminUser() {
    return activeUserEmail === "akshay80775@gmail.com";
  }

  async function loadAdminSnapshot() {
    const sb = getClient();
    if (!sb || !isAdminUser()) return null;
    const [profiles, studios, projects, jobs, transactions, reports, subs, tickets] = await Promise.all([
      sb.from("profiles").select("*").order("created_at", { ascending: false }),
      sb.from("studios").select("*").order("created_at", { ascending: false }),
      sb.from("projects").select("*").order("created_at", { ascending: false }),
      sb.from("jobs").select("*").order("created_at", { ascending: false }),
      sb.from("transactions").select("*").order("created_at", { ascending: false }),
      sb.from("reports_disputes").select("*").order("created_at", { ascending: false }),
      sb.from("subscriptions").select("*").order("created_at", { ascending: false }),
      sb.from("support_tickets").select("*").order("created_at", { ascending: false })
    ]);
    return {
      profiles: profiles.data || [],
      studios: studios.data || [],
      projects: projects.data || [],
      jobs: jobs.data || [],
      transactions: transactions.data || [],
      reports: reports.data || [],
      subscriptions: subs.data || [],
      tickets: tickets.data || []
    };
  }

  async function adminAction(type, id, patch) {
    const sb = getClient();
    if (!sb || !isAdminUser()) return false;
    const tableMap = {
      profile: "profiles",
      studio: "studios",
      job: "jobs",
      report: "reports_disputes",
      ticket: "support_tickets",
      transaction: "transactions"
    };
    const tbl = tableMap[type];
    if (!tbl) return false;
    const { error } = await sb.from(tbl).update(patch).eq("id", id);
    return !error;
  }

  async function uploadAssetFile(file) {
    const sb = getClient();
    if (!sb || !activeUserId || !file) return null;
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${activeUserId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from(getKeys().bucket).upload(path, file, { upsert: true });
    if (error) return null;
    const { data } = sb.storage.from(getKeys().bucket).getPublicUrl(path);
    return data && data.publicUrl ? data.publicUrl : null;
  }

  /* ---- Public Client Portal & Freelancer Showcase ---- */
  async function fetchPublicPortal(slug) {
    const sb = getClient();
    if (!sb || !slug) return null;
    const { data, error } = await sb.rpc("get_public_portal", { p_slug: slug });
    if (error || !data) return null;
    return data;
  }

  async function fetchPublicTalent(talentId) {
    const sb = getClient();
    if (!sb || !talentId) return null;
    const { data, error } = await sb.rpc("get_public_talent", { p_talent_id: talentId });
    if (error || !data) return null;
    return data;
  }

  async function loadStarterSamplesToCloud(seedData) {
    const sb = getClient();
    if (!sb || !activeStudioId || !seedData) return false;
    try {
      const cliSeed = (seedData.clients || [])[0] || { name: "Meera Nair", company: "Kova Coffee Co.", email: "meera@kovacoffee.in", phone: "919876543210", color: "amber" };
      const cli = await createClient(cliSeed);
      if (!cli) return false;
      const prjSeed = (seedData.projects || [])[0] || {
        title: "Sample Brand & Website Launch", category: "Web Design", status: "In Review", dueDate: "2027-01-20", budgetUsd: 1200,
        description: "Starter showcase project ready for milestone tracking and 1-click approvals.",
        milestones: [
          { title: "Discovery & moodboard", done: true },
          { title: "Visual design & responsive layout", done: true },
          { title: "Final QA & launch", done: false }
        ]
      };
      const prjRes = await createProject({ ...prjSeed, clientId: cli.id });
      if (prjRes && prjRes.prj) {
        await createDeliverable({
          projectId: prjRes.prj.id, title: "Homepage Hero & Pricing UI", version: "v1.0",
          type: "Preview Link", accent: "amber", previewUrl: "", externalUrl: window.location.origin + window.location.pathname,
          status: "Pending Review", note: "Click Approve or Request Changes to test your client workflow."
        });
        await createInvoice({
          clientId: cli.id, projectId: prjRes.prj.id, number: `INV-${Math.floor(2040 + Math.random() * 50)}`,
          issueDate: new Date().toISOString().slice(0, 10), dueDate: "2027-01-15",
          amountUsd: 600, status: "Pending",
          items: [{ desc: "Phase 1 Milestone Deposit", qty: 1, rateUsd: 600 }]
        });
      }
      await logActivity("Loaded starter showcase client, project & invoice", "success");
      return true;
    } catch (e) {
      return false;
    }
  }

  async function requestManualPlanUpgrade(plan, cycle, cur, amountLabel, upiRef) {
    const sb = getClient();
    if (!sb || !activeUserId) return false;
    const { error } = await sb.from("support_tickets").insert({
      user_id: activeUserId,
      user_email: activeUserEmail,
      category: "billing",
      subject: `UPI Plan Activation: ${String(plan).toUpperCase()} (${cycle}) — ${amountLabel}`,
      message: `Studio: ${activeStudioId || "n/a"} | Currency: ${cur} | UPI UTR/Ref: ${upiRef}`
    });
    return !error;
  }

  async function publicReviewDeliverable(slug, deliverableId, status, note) {
    const sb = getClient();
    if (!sb) return false;
    const { data, error } = await sb.rpc("public_review_deliverable", {
      p_slug: slug, p_deliverable_id: deliverableId, p_status: status, p_note: note || null
    });
    return !error && Boolean(data);
  }

  async function publicSignContract(slug, contractId) {
    const sb = getClient();
    if (!sb) return false;
    const { data, error } = await sb.rpc("public_sign_contract", { p_slug: slug, p_contract_id: contractId });
    return !error && Boolean(data);
  }

  async function publicPostMessage(slug, projectId, body) {
    const sb = getClient();
    if (!sb) return false;
    const { data, error } = await sb.rpc("public_post_message", { p_slug: slug, p_project_id: projectId, p_body: body });
    return !error && Boolean(data);
  }

  function switchStudioWorkspace(studioId) {
    try {
      if (studioId) localStorage.setItem(STORE_ACTIVE_STUDIO, studioId);
      else localStorage.removeItem(STORE_ACTIVE_STUDIO);
    } catch (e) {}
  }

  async function startProTrial() {
    const sb = getClient();
    if (!sb) return { ok: false, error: "Supabase not connected" };
    const { data, error } = await sb.rpc("start_pro_trial");
    if (error) return { ok: false, error: error.message };
    return data || { ok: false, error: "Could not start trial" };
  }

  async function inviteTeamMember(email, name, role) {
    const sb = getClient();
    if (!sb || !activeStudioId || !activeUserId) return { data: null, error: "Not connected" };
    const cleanEmail = String(email || "").trim().toLowerCase();
    const { data, error } = await sb.from("studio_members").insert({
      studio_id: activeStudioId,
      member_email: cleanEmail,
      member_name: String(name || cleanEmail.split("@")[0]).trim(),
      role: role === "admin" ? "admin" : "editor",
      status: "invited",
      invited_by: activeUserId
    }).select("*").single();
    if (error) return { data: null, error: error.message };
    return {
      data: {
        id: data.id, email: data.member_email, name: data.member_name,
        role: data.role, status: data.status, createdAt: String(data.created_at).slice(0, 10)
      },
      error: null
    };
  }

  async function updateTeamMemberRole(memberId, role) {
    const sb = getClient();
    if (!sb || !memberId) return false;
    const { error } = await sb.from("studio_members").update({
      role: role === "admin" ? "admin" : "editor",
      updated_at: new Date().toISOString()
    }).eq("id", memberId);
    return !error;
  }

  async function removeTeamMember(memberId) {
    const sb = getClient();
    if (!sb || !memberId) return false;
    const { error } = await sb.from("studio_members").delete().eq("id", memberId);
    return !error;
  }

  async function regenerateApiKey() {
    const sb = getClient();
    if (!sb) return { ok: false, error: "Not connected" };
    const { data, error } = await sb.rpc("regenerate_agency_api_key");
    if (error) return { ok: false, error: error.message };
    return data || { ok: false, error: "Failed to rotate API key" };
  }

  async function fetchAgencyPortal(slug) {
    const sb = getClient();
    if (!sb || !slug) return null;
    const { data, error } = await sb.rpc("get_agency_portal", { p_studio_slug: slug });
    if (error || !data) return null;
    return data;
  }

  async function triggerWebhook(webhookUrl, eventName, payload) {
    const url = String(webhookUrl || "").trim();
    if (!/^https:\/\/.+/i.test(url)) return { ok: false, error: "Valid HTTPS webhook URL required" };
    try {
      await fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: eventName, sentAt: new Date().toISOString(), studioId: activeStudioId || "demo", payload })
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || "Webhook dispatch failed" };
    }
  }

  async function acceptProposalAndHire(proposalId) {
    const sb = getClient();
    if (!sb || !proposalId) return { ok: false, error: "Not connected" };
    const { data, error } = await sb.rpc("accept_proposal_and_hire", { p_proposal_id: proposalId });
    if (error) return { ok: false, error: error.message };
    return data || { ok: false, error: "Could not accept proposal" };
  }

  async function orderServiceAndHire(serviceId, tier, totalInr, brief) {
    const sb = getClient();
    if (!sb || !serviceId) return { ok: false, error: "Not connected" };
    const { data, error } = await sb.rpc("order_service_and_hire", {
      p_service_id: serviceId, p_tier: tier || "standard", p_total_inr: Number(totalInr) || 15000, p_brief: brief || ""
    });
    if (error) return { ok: false, error: error.message };
    return data || { ok: false, error: "Could not book service" };
  }

  async function inviteTalentToJob(freelancerId, jobId, note) {
    const sb = getClient();
    if (!sb || !freelancerId || !jobId) return { ok: false, error: "Not connected" };
    const { data, error } = await sb.rpc("invite_talent_to_job", {
      p_freelancer_id: freelancerId, p_job_id: jobId, p_note: note || ""
    });
    if (error) return { ok: false, error: error.message };
    return data || { ok: false, error: "Could not send invite" };
  }

  window.VelaCloud = {
    getKeys, saveKeys, isConfigured, getEnabledProviders, getSession, signUp, resendVerification,
    refreshUser, invokeCheckout, signIn, signInOAuth, resetPassword, signOut, loadWorkspace,
    subscribeRealtime, updateSettings, updateProfile, logActivity, addNotification,
    markAllNotificationsRead, createClient, createProject, toggleMilestone, createDeliverable,
    updateDeliverable, postMessage, createInvoice, markInvoicePaid, createTask, updateTaskStatus,
    createContract, signContract, requestContractChange, resolveContractChange,
    createTimeLog, markTimeLogsBilled, createJob, toggleSavedJob, submitProposal, updateProposal,
    createService, addPortfolioItem, postReview, sendDirectMessage, createReport, blockUser,
    createSupportTicket, requestRefundOrCancel, isAdminUser, loadAdminSnapshot, adminAction,
    uploadAssetFile, fetchPublicPortal, fetchPublicTalent, loadStarterSamplesToCloud,
    requestManualPlanUpgrade, publicReviewDeliverable, publicSignContract, publicPostMessage,
    switchStudioWorkspace, startProTrial, inviteTeamMember, updateTeamMemberRole,
    removeTeamMember, regenerateApiKey, fetchAgencyPortal, triggerWebhook,
    acceptProposalAndHire, orderServiceAndHire, inviteTalentToJob
  };
})();
