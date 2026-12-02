import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = Deno.env.get("SITE_ORIGIN") ?? "";
const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};
const consentVersion = "lead-notice-v1";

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

function optionalText(value: unknown, maximum: number): string | null {
  if (value === undefined || value === null || value === "") return null;
  return requiredText(value, maximum);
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
  if (contentLength > 120000) return respond({ error: "Request is too large." }, 413, origin);

  let payload: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 120000) return respond({ error: "Request is too large." }, 413, origin);
    payload = JSON.parse(body);
  } catch {
    return respond({ error: "Invalid JSON." }, 400, origin);
  }

  try {
    if (payload.consent !== true || payload.website !== "") {
      return respond({ error: "Consent is required." }, 400, origin);
    }

    const formType = payload.formType;
    if (formType !== "access_request" && formType !== "buyer_inquiry") {
      return respond({ error: "Invalid form type." }, 400, origin);
    }

    const fullName = requiredText(payload.fullName, 120);
    const company = requiredText(payload.company, 160);
    const workEmail = requiredText(payload.workEmail, 254).toLowerCase();
    const countryOrDestination = requiredText(payload.countryOrDestination, 160);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      return respond({ error: "Enter a valid work email." }, 400, origin);
    }

    let visitorType: string | null = null;
    let requirements: string | null = null;
    let products: string[] = [];

    if (formType === "access_request") {
      const visitor = payload.visitorType;
      if (visitor !== "buyer" && visitor !== "grower" && visitor !== "careers") {
        return respond({ error: "Select a visitor type." }, 400, origin);
      }
      visitorType = visitor;
    } else {
      requirements = optionalText(payload.requirements, 2000);
      if (!Array.isArray(payload.products) || payload.products.length > 1060) {
        return respond({ error: "Invalid product selection." }, 400, origin);
      }
      products = payload.products.map((product) => requiredText(product, 100));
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
      console.error("Lead storage is missing server-side configuration.");
      return respond({ error: "Lead storage is unavailable." }, 503, origin);
    }

    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    try {
      const { error } = await supabase.from("lead_submissions").insert({
        form_type: formType,
        full_name: fullName,
        company,
        work_email: workEmail,
        country_or_destination: countryOrDestination,
        visitor_type: visitorType,
        requirements,
        products,
        consent_version: consentVersion,
        consented_at: new Date().toISOString()
      });

      if (error) {
        console.error("Lead insert failed:", error.code ?? "unknown database error");
        return respond({ error: "Lead storage is unavailable." }, 503, origin);
      }
    } catch {
      console.error("Lead insert request failed.");
      return respond({ error: "Lead storage is unavailable." }, 503, origin);
    }
    return respond({ ok: true }, 201, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid form data.";
    return respond({ error: message }, 400, origin);
  }
});
