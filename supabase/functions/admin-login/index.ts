import { serve } from "https://deno.land/std@0.203.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const { password } = await req.json();

    if (!password) {
      return new Response("Bad Request", {
        status: 400,
        headers: corsHeaders,
      });
    }

    const ADMIN_HASH = Deno.env.get("ADMIN_PASSWORD_HASH");
    if (!ADMIN_HASH) {
      return new Response("Server misconfigured", {
        status: 500,
        headers: corsHeaders,
      });
    }

    // Hash password
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hash = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (hash !== ADMIN_HASH) {
      return new Response("Unauthorized", {
        status: 401,
        headers: corsHeaders,
      });
    }

    return new Response(
      JSON.stringify({ ok: true }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch {
    return new Response("Internal Server Error", {
      status: 500,
      headers: corsHeaders,
    });
  }
});
