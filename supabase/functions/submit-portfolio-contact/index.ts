import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = (Deno.env.get("PORTFOLIO_SITE_ORIGIN") ?? "").trim();
const consentVersion = "portfolio-contact-v1";
const corsHeaders = {
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

function respond(body: Record<string, boolean | string>, status: number, origin: string) {
  const headers = new Headers(corsHeaders);
  headers.set("Content-Type", "application/json");
  if (origin && origin === allowedOrigin) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

function requiredText(value: unknown, maximum: number): string {
  if (typeof value !== "string") throw new Error("Invalid form data.");
  const result = value.trim();
  if (!result || result.length > maximum || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(result)) {
    throw new Error("Invalid form data.");
  }
  return result;
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  if (!allowedOrigin || origin !== allowedOrigin) {
    return respond({ error: "This origin is not allowed." }, 403, "");
  }
  if (request.method === "OPTIONS") return respond({ ok: true }, 200, origin);
  if (request.method !== "POST") return respond({ error: "Method not allowed." }, 405, origin);
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return respond({ error: "Expected JSON." }, 415, origin);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12000) return respond({ error: "Request is too large." }, 413, origin);

  let payload: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 12000) return respond({ error: "Request is too large." }, 413, origin);
    payload = JSON.parse(body);
    if (!payload || Array.isArray(payload) || typeof payload !== "object") {
      return respond({ error: "Invalid form data." }, 400, origin);
    }
  } catch {
    return respond({ error: "Invalid JSON." }, 400, origin);
  }

  try {
    if (payload.consent !== true) return respond({ error: "Consent is required." }, 400, origin);
    if (payload.website !== "") return respond({ error: "Invalid form submission." }, 400, origin);

    const fullName = requiredText(payload.fullName, 120);
    const email = requiredText(payload.email, 254).toLowerCase();
    const projectSummary = requiredText(payload.projectSummary, 2000);
    const serviceInterest = payload.serviceInterest;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return respond({ error: "Enter a valid email address." }, 400, origin);
    }
    if (projectSummary.length < 10) {
      return respond({ error: "Please add a little more detail about your project." }, 400, origin);
    }
    if (
      serviceInterest !== "website-design" &&
      serviceInterest !== "ecommerce" &&
      serviceInterest !== "portfolio" &&
      serviceInterest !== "other"
    ) {
      return respond({ error: "Choose a project type." }, 400, origin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const secretKeysValue = Deno.env.get("SUPABASE_SECRET_KEYS");
    let secretKey = "";
    if (secretKeysValue) {
      try {
        const keys = JSON.parse(secretKeysValue);
        secretKey = typeof keys.default === "string" ? keys.default : "";
      } catch {
        console.error("Supabase secret key configuration is invalid.");
      }
    }
    if (!secretKey) secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!supabaseUrl || !secretKey) {
      console.error("Portfolio lead storage is missing server-side configuration.");
      return respond({ error: "Lead storage is unavailable." }, 503, origin);
    }

    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    try {
      const { error } = await supabase.from("portfolio_contact_submissions").insert({
        full_name: fullName,
        email,
        service_interest: serviceInterest,
        project_summary: projectSummary,
        consent_version: consentVersion,
        consented_at: new Date().toISOString()
      });
      if (error) {
        console.error("Portfolio lead insert failed:", error.code ?? "unknown database error");
        return respond({ error: "Lead storage is unavailable." }, 503, origin);
      }
    } catch {
      console.error("Portfolio lead insert request failed.");
      return respond({ error: "Lead storage is unavailable." }, 503, origin);
    }

    return respond({ ok: true }, 201, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid form data.";
    return respond({ error: message }, 400, origin);
  }
});
