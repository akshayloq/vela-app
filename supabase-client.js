/**
 * Vela Studio — Real Supabase Cloud Backend Adapter
 * Activates automatically whenever `supabaseUrl` & `supabaseAnonKey` are set
 * (via supabase-config.js or Settings -> Cloud Backend).
 * Handles: Real Auth, OAuth, Studio Bootstrapping, Full CRUD Sync,
 * Storage Uploads, and Unauthenticated Public Client Portals (?portal=<slug>).
 */
(function () {
  "use strict";

  const STORE_OVERRIDE = "vela_cloud_keys_v1";
  let client = null;
  let activeStudioId = null;
  let activeUserId = null;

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
      const res = await fetch(`${k.url}/auth/v1/settings`, {
        headers: { apikey: k.key }
      });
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

  async function signUp(name, email, password) {
    const sb = getClient();
    if (!sb) return { error: new Error("Cloud backend not configured.") };
    const emailRedirectTo = window.location.origin + window.location.pathname;
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { full_name: name }, emailRedirectTo }
    });
    return { data, error };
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

  /* ---- Razorpay Card + UPI Subscription Checkout (via verified Edge Function) ---- */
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
    activeStudioId = null;
    activeUserId = null;
    if (sb) await sb.auth.signOut();
  }

  /* ---- Workspace Bootstrapping & Full Hydration ---- */
  async function ensureStudio(user) {
    const sb = getClient();
    if (!sb || !user) return null;
    activeUserId = user.id;
    const { data: existing } = await sb
      .from("studios")
      .select("*")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (existing) {
      activeStudioId = existing.id;
      return existing;
    }

    const displayName =
      (user.user_metadata && user.user_metadata.full_name) ||
      (user.email || "My").split("@")[0];
    const { data: created, error } = await sb
      .from("studios")
      .insert({
        owner_id: user.id,
        studio_name: `${displayName}'s Workshop`,
        tagline: "Client Portal",
        currency: "USD"
      })
      .select("*")
      .single();

    if (error) throw error;
    activeStudioId = created.id;
    return created;
  }

  async function loadWorkspace(user) {
    const sb = getClient();
    const studio = await ensureStudio(user);
    if (!sb || !studio) return null;

    const [clientsRes, projectsRes, milestonesRes, delRes, msgRes, invRes, actRes] = await Promise.all([
      sb.from("clients").select("*").eq("studio_id", studio.id).order("created_at", { ascending: false }),
      sb.from("projects").select("*").eq("studio_id", studio.id).order("created_at", { ascending: false }),
      sb.from("milestones").select("*").order("sort_order", { ascending: true }),
      sb.from("deliverables").select("*").eq("studio_id", studio.id).order("updated_at", { ascending: false }),
      sb.from("messages").select("*").order("created_at", { ascending: true }),
      sb.from("invoices").select("*").eq("studio_id", studio.id).order("created_at", { ascending: false }),
      sb.from("activity_logs").select("*").eq("studio_id", studio.id).order("created_at", { ascending: false }).limit(8)
    ]);

    const projectIds = new Set((projectsRes.data || []).map((p) => p.id));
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

    // Build 6-month revenue chart dynamically from Paid invoices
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
    (invRes.data || []).forEach((inv) => {
      if (inv.status !== "Paid") return;
      const key = String(inv.due_date || inv.issue_date || "").slice(0, 7);
      if (monthlyMap[key]) monthlyMap[key].amount += Number(inv.amount_usd) || 0;
    });

    return {
      currency: studio.currency || "USD",
      exchangeRates: window.VELA_SEED_DATA.exchangeRates,
      settings: {
        studioName: studio.studio_name,
        tagline: studio.tagline,
        accentHex: studio.accent_hex,
        logoDataUrl: studio.logo_url || "",
        businessAddress: studio.business_address || "",
        taxRate: Number(studio.tax_rate) || 0,
        upiId: studio.upi_id || "",
        paymentLink: studio.payment_link || "",
        plan: studio.plan || "starter",
        supabaseUrl: getKeys().url,
        supabaseAnonKey: getKeys().key
      },
      monthlyRevenueUsd: months.map((k) => monthlyMap[k]),
      clients: (clientsRes.data || []).map((c) => ({
        id: c.id,
        portalSlug: c.portal_slug,
        name: c.name,
        company: c.company,
        email: c.email,
        phone: c.phone || "",
        color: c.color || "amber",
        joined: c.joined
      })),
      projects: (projectsRes.data || []).map((p) => ({
        id: p.id,
        clientId: p.client_id,
        title: p.title,
        category: p.category,
        status: p.status,
        dueDate: p.due_date,
        budgetUsd: Number(p.budget_usd) || 0,
        description: p.description || "",
        milestones: milestonesByPrj[p.id] || [],
        messages: msgsByPrj[p.id] || []
      })),
      deliverables: (delRes.data || []).map((d) => ({
        id: d.id,
        projectId: d.project_id,
        title: d.title,
        version: d.version,
        type: d.file_type || "Preview",
        accent: d.accent || "amber",
        previewUrl: d.preview_url || "",
        externalUrl: d.external_url || "",
        status: d.status,
        note: d.note || "",
        updatedAt: new Date(d.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      })),
      invoices: (invRes.data || []).map((i) => ({
        id: i.id,
        number: i.number,
        clientId: i.client_id,
        projectId: i.project_id || "",
        issueDate: i.issue_date,
        dueDate: i.due_date,
        amountUsd: Number(i.amount_usd) || 0,
        status: i.status,
        items: Array.isArray(i.items) ? i.items : []
      })),
      activity: (actRes.data || []).map((a) => ({
        id: a.id,
        text: a.text,
        tone: a.tone || "amber",
        time: new Date(a.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      }))
    };
  }

  /* ---- CRUD Writers ---- */
  async function updateSettings(settings, currency) {
    const sb = getClient();
    if (!sb || !activeStudioId) return;
    // Never send `plan` from the browser — plan upgrades happen strictly via verified checkout trigger.
    await sb.from("studios").update({
      studio_name: settings.studioName,
      tagline: settings.tagline,
      accent_hex: settings.accentHex,
      logo_url: settings.logoDataUrl,
      business_address: settings.businessAddress,
      tax_rate: settings.taxRate,
      upi_id: settings.upiId,
      payment_link: settings.paymentLink,
      currency: currency || "USD",
      updated_at: new Date().toISOString()
    }).eq("id", activeStudioId);
  }

  async function logActivity(text, tone) {
    const sb = getClient();
    if (!sb || !activeStudioId) return;
    await sb.from("activity_logs").insert({ studio_id: activeStudioId, text, tone });
  }

  async function createClient(c) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data, error } = await sb.from("clients").insert({
      studio_id: activeStudioId,
      name: c.name,
      company: c.company,
      email: c.email,
      phone: c.phone || "",
      color: c.color || "amber"
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function createProject(p) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data: prj, error } = await sb.from("projects").insert({
      studio_id: activeStudioId,
      client_id: p.clientId,
      title: p.title,
      category: p.category,
      status: p.status,
      due_date: p.dueDate,
      budget_usd: p.budgetUsd,
      description: p.description
    }).select("*").single();
    if (error) throw error;

    const msPayload = p.milestones.map((m, idx) => ({
      project_id: prj.id,
      title: m.title,
      done: m.done,
      sort_order: idx
    }));
    const { data: msRows } = await sb.from("milestones").insert(msPayload).select("*");
    return { prj, msRows: msRows || [] };
  }

  async function toggleMilestone(milestoneId, done, projectId, newProjectStatus) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("milestones").update({ done }).eq("id", milestoneId);
    if (projectId && newProjectStatus) {
      await sb.from("projects").update({ status: newProjectStatus }).eq("id", projectId);
    }
  }

  async function createDeliverable(d) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data, error } = await sb.from("deliverables").insert({
      studio_id: activeStudioId,
      project_id: d.projectId,
      title: d.title,
      version: d.version,
      file_type: d.type,
      accent: d.accent,
      preview_url: d.previewUrl || "",
      external_url: d.externalUrl || "",
      status: d.status,
      note: d.note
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
    await sb.from("messages").insert({
      project_id: projectId,
      author,
      sender_name: senderName,
      body
    });
  }

  async function createInvoice(inv) {
    const sb = getClient();
    if (!sb || !activeStudioId) return null;
    const { data, error } = await sb.from("invoices").insert({
      studio_id: activeStudioId,
      client_id: inv.clientId,
      project_id: inv.projectId || null,
      number: inv.number,
      issue_date: inv.issueDate,
      due_date: inv.dueDate,
      amount_usd: inv.amountUsd,
      status: inv.status,
      items: inv.items
    }).select("*").single();
    if (error) throw error;
    return data;
  }

  async function markInvoicePaid(invoiceId) {
    const sb = getClient();
    if (!sb) return;
    await sb.from("invoices").update({ status: "Paid" }).eq("id", invoiceId);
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

  /* ---- Public Client Portal (No Login Required!) ---- */
  async function fetchPublicPortal(slug) {
    const sb = getClient();
    if (!sb || !slug) return null;
    const { data, error } = await sb.rpc("get_public_portal", { p_slug: slug });
    if (error || !data) return null;
    return data;
  }

  async function publicReviewDeliverable(slug, deliverableId, status, note) {
    const sb = getClient();
    if (!sb) return false;
    const { data, error } = await sb.rpc("public_review_deliverable", {
      p_slug: slug,
      p_deliverable_id: deliverableId,
      p_status: status,
      p_note: note || null
    });
    return !error && Boolean(data);
  }

  async function publicPostMessage(slug, projectId, body) {
    const sb = getClient();
    if (!sb) return false;
    const { data, error } = await sb.rpc("public_post_message", {
      p_slug: slug,
      p_project_id: projectId,
      p_body: body
    });
    return !error && Boolean(data);
  }

  window.VelaCloud = {
    getKeys,
    saveKeys,
    isConfigured,
    getEnabledProviders,
    getSession,
    signUp,
    resendVerification,
    refreshUser,
    invokeCheckout,
    signIn,
    signInOAuth,
    resetPassword,
    signOut,
    loadWorkspace,
    updateSettings,
    logActivity,
    createClient,
    createProject,
    toggleMilestone,
    createDeliverable,
    updateDeliverable,
    postMessage,
    createInvoice,
    markInvoicePaid,
    uploadAssetFile,
    fetchPublicPortal,
    publicReviewDeliverable,
    publicPostMessage
  };
})();
