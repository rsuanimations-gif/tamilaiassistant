const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const API_URL = "https://api.data.gov.in/resource/9ef942zu-d242-461f-9cd7-3bc5d16c687e";

interface AgmarkRow {
  crop?: string;
  district?: string;
  market?: string;
  min_price?: string;
  max_price?: string;
  modal_price?: string;
  price_date?: string;
  arrival?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const state = url.searchParams.get("state") || "Tamil Nadu";
    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "500", 10) || 500, 1), 2000);

    const key = Deno.env.get("DATA_GOV_IN_API_KEY") || "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b";
    if (!key) {
      return new Response(JSON.stringify({ error: "data_gov_not_configured" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const params = new URLSearchParams({
      api_key: key,
      format: "json",
      limit: String(limit),
      "filters[state]": state,
    });
    const district = url.searchParams.get("district");
    if (district) params.set("filters[district]", district);
    const crop = url.searchParams.get("crop");
    if (crop) params.set("filters[crop]", crop);

    const res = await fetch(`${API_URL}?${params.toString()}`);
    if (!res.ok) {
      console.error("data.gov.in error:", res.status);
      return new Response(JSON.stringify({ error: "data_gov_upstream_error", status: res.status }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const json = await res.json();
    const records: AgmarkRow[] = Array.isArray(json?.records) ? json.records : [];

    if (records.length === 0) {
      return new Response(JSON.stringify({ error: "no_data", source: "AGMARKNET via data.gov.in", records: [] }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prices = records.map((r) => {
      const toNum = (v?: string) => {
        const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
        return Number.isFinite(n) ? n : null;
      };
      return {
        crop: (r.crop || "").trim(),
        district: (r.district || "").trim(),
        market: (r.market || "").trim(),
        min_price: toNum(r.min_price),
        max_price: toNum(r.max_price),
        modal_price: toNum(r.modal_price),
        price_date: (r.price_date || "").trim(),
        arrival: r.arrival ? String(r.arrival).trim() : "",
      };
    });

    let latestDate = "";
    for (const p of prices) {
      if (p.price_date > latestDate) latestDate = p.price_date;
    }

    return new Response(
      JSON.stringify({
        source: "AGMARKNET (agmarknet.gov.in) via data.gov.in",
        fetched_at: new Date().toISOString(),
        total: prices.length,
        latest_date: latestDate,
        records: prices,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("market-prices function error:", err);
    return new Response(JSON.stringify({ error: "internal_error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
