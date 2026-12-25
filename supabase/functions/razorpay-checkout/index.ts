import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

// Authoritative server-side pricing in smallest currency unit (paise / cents).
// Never trust prices sent from the browser!
const PLAN_PRICING: Record<string, Record<string, Record<string, number>>> = {
  pro: {
    monthly: { INR: 159900, USD: 1900 },   // ₹1,599 / $19
    yearly:  { INR: 1535000, USD: 18200 }  // ₹15,350 / $182 (20% off)
  },
  agency: {
    monthly: { INR: 411600, USD: 4900 },   // ₹4,116 / $49
    yearly:  { INR: 3951400, USD: 47000 }  // ₹39,514 / $470 (20% off)
  }
};

function jsonRes(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
  });
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return jsonRes({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const rzpKeyId = (Deno.env.get("RAZORPAY_KEY_ID") ?? "").trim();
  const rzpKeySecret = (Deno.env.get("RAZORPAY_KEY_SECRET") ?? "").trim();
  const rzpConfigured = Boolean(rzpKeyId && rzpKeySecret);

  const authHeader = req.headers.get("Authorization") ?? "";
  const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!jwt) {
    return jsonRes({ error: "Sign in required." }, 401);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);
  const { data: userData, error: userErr } = await admin.auth.getUser(jwt);
  if (userErr || !userData?.user) {
    return jsonRes({ error: "Invalid or expired session." }, 401);
  }
  const user = userData.user;

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return jsonRes({ error: "Invalid JSON body." }, 400);
  }

  const action = String(body.action ?? "status");

  if (action === "status") {
    return jsonRes({
      configured: rzpConfigured,
      keyId: rzpConfigured ? rzpKeyId : null,
      methods: ["upi", "card", "netbanking"]
    });
  }

  if (!user.email_confirmed_at) {
    return jsonRes({ error: "Please verify your real email address before upgrading." }, 403);
  }

  if (!rzpConfigured) {
    return jsonRes({
      configured: false,
      error: "Live Card + UPI checkout awaits RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Supabase Edge Function secrets."
    }, 503);
  }

  const { data: studio } = await admin
    .from("studios")
    .select("id, studio_name, plan")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!studio) {
    return jsonRes({ error: "Studio workspace not found." }, 404);
  }

  if (action === "create_order") {
    const plan = String(body.plan ?? "");
    const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
    const currency = body.currency === "USD" ? "USD" : "INR";

    const amountMinor = PLAN_PRICING[plan]?.[billingCycle]?.[currency];
    if (!amountMinor) {
      return jsonRes({ error: "Invalid plan, billing cycle, or currency." }, 400);
    }

    const rzpAuth = btoa(`${rzpKeyId}:${rzpKeySecret}`);
    const receipt = `vs_${studio.id.slice(0, 8)}_${Date.now().toString(36)}`;
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${rzpAuth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountMinor,
        currency,
        receipt,
        notes: {
          studio_id: studio.id,
          owner_id: user.id,
          plan,
          billing_cycle: billingCycle
        }
      })
    });

    if (!orderRes.ok) {
      const errTxt = await orderRes.text();
      return jsonRes({ error: `Razorpay order creation failed: ${errTxt.slice(0, 200)}` }, 502);
    }

    const order = await orderRes.json();
    await admin.from("subscriptions").insert({
      studio_id: studio.id,
      owner_id: user.id,
      plan,
      billing_cycle: billingCycle,
      currency,
      amount_minor: amountMinor,
      status: "pending",
      razorpay_order_id: order.id
    });

    return jsonRes({
      configured: true,
      keyId: rzpKeyId,
      orderId: order.id,
      amount: amountMinor,
      currency,
      plan,
      billingCycle,
      studioName: studio.studio_name,
      email: user.email
    });
  }

  if (action === "verify_payment") {
    const orderId = String(body.razorpay_order_id ?? "");
    const paymentId = String(body.razorpay_payment_id ?? "");
    const signature = String(body.razorpay_signature ?? "");

    if (!orderId || !paymentId || !signature) {
      return jsonRes({ error: "Missing payment verification fields." }, 400);
    }

    const expected = await hmacSha256Hex(rzpKeySecret, `${orderId}|${paymentId}`);
    if (!timingSafeEqualHex(expected, signature)) {
      return jsonRes({ error: "Payment signature verification failed." }, 400);
    }

    const { data: sub } = await admin
      .from("subscriptions")
      .select("*")
      .eq("razorpay_order_id", orderId)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (!sub) {
      return jsonRes({ error: "Matching subscription order not found." }, 404);
    }

    const periodDays = sub.billing_cycle === "yearly" ? 365 : 30;
    const periodEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000).toISOString();

    await admin.from("payment_events").upsert({
      provider: "razorpay",
      event_key: `verify_${paymentId}`,
      owner_id: user.id,
      payload: { order_id: orderId, payment_id: paymentId, plan: sub.plan, billing_cycle: sub.billing_cycle }
    }, { onConflict: "event_key" });

    await admin.from("subscriptions").update({
      status: "active",
      razorpay_payment_id: paymentId,
      current_period_end: periodEnd,
      updated_at: new Date().toISOString()
    }).eq("id", sub.id);

    await admin.from("studios").update({
      plan: sub.plan,
      updated_at: new Date().toISOString()
    }).eq("id", studio.id);

    await admin.from("activity_logs").insert({
      studio_id: studio.id,
      text: `Upgraded to ${sub.plan.toUpperCase()} (${sub.billing_cycle}) via Card/UPI`,
      tone: "success"
    });

    return jsonRes({
      ok: true,
      plan: sub.plan,
      status: "active",
      currentPeriodEnd: periodEnd
    });
  }

  return jsonRes({ error: "Unknown action." }, 400);
});
