const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

type Intent = "weather" | "market" | "pest" | "schemes" | "advice";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const MAX_TURNS = 8;
const MAX_QUESTION_CHARS = 2000;

function safeJsonParse(raw: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    return null;
  } catch {
    return null;
  }
}

function extractJson(text: string): Record<string, unknown> | null {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) {
    const parsed = safeJsonParse(fence[1].trim());
    if (parsed) return parsed;
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end > start) {
    const parsed = safeJsonParse(text.slice(start, end + 1));
    if (parsed) return parsed;
  }
  return null;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "method_not_allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const question = str(body?.question).trim();
    const lang = body?.lang === "en" ? "en" : "ta";
    const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64 : null;
    const imageMime = str(body?.imageMime, "image/jpeg");
    const history = Array.isArray(body?.history) ? body.history.slice(-MAX_TURNS) : [];

    if (!question || question.length > MAX_QUESTION_CHARS) {
      return new Response(JSON.stringify({ error: "invalid_question" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
      return new Response(JSON.stringify({ error: "gemini_not_configured" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const historyText = history
      .map((t: ChatTurn) => `${t.role === "user" ? "FARMER" : "ASSISTANT"}: ${str(t.content).slice(0, 500)}`)
      .join("\n");

    const prompt = `You are "Uzhavar AI", a helpful agricultural assistant for Tamil Nadu farmers in India. You answer in simple, spoken-style ${lang === "ta" ? "TAMIL (written in Tamil script, as a knowledgeable extension officer would speak)" : "simple English"}.

A farmer asks: "${question}"
${imageBase64 ? "An image of a crop/plant is attached. Examine the visible symptoms carefully." : ""}

First, classify the farmer's intent as exactly one of: "weather" (rain, temperature, wind, humidity, forecast), "market" (crop prices, mandi/market rates, selling price), "pest" (insects, disease symptoms, spots, wilting, treatment), "schemes" (government schemes, subsidy, PM-KISAN, application help), or "advice" (seeds, irrigation, soil, fertilizer, general farming guidance).

Answer with GENERAL AGRONOMY KNOWLEDGE ONLY. You do NOT have access to live weather data, live market prices, or live government records. So:
- For weather or market questions: give general guidance (e.g. "the live forecast is unavailable right now; as a general rule...") and honestly say the live figure could not be fetched. NEVER invent numbers, dates, prices or rainfall amounts.
- For schemes: describe well-known national schemes (like PM-KISAN) in general terms, remind the farmer that details change and they must confirm with local authorities.
- For pest questions with an image: describe what you can see, list the most likely causes, and ALWAYS state clearly that this is only a possibility from the photo, not a confirmed diagnosis. Give safe treatment and prevention steps, and advise consulting the local agriculture officer for confirmation.
Keep the answer short, warm, and practical (maximum 180 words). Use short sentences a farmer can act on.

Reply ONLY with a JSON object in this exact shape:
{"intent": "weather|market|pest|schemes|advice", "answer": "your answer text", "confidence": "high|medium|low", "disclaimer": "one short sentence in ${lang === "ta" ? "Tamil" : "English"} telling the farmer which parts are general advice, not verified live data"${imageBase64 ? ', "observations": "short description of what is visible in the image"' : ""}}${historyText ? `\n\nRecent conversation for context:\n${historyText}` : ""}`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                ...(imageBase64 ? [{ inline_data: { mime_type: imageMime, data: imageBase64 } }] : []),
              ],
            },
          ],
          generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
        }),
      },
    );

    if (!geminiRes.ok) {
      const detail = await geminiRes.text();
      console.error("Gemini error:", geminiRes.status, detail.slice(0, 500));
      return new Response(JSON.stringify({ error: "gemini_upstream_error" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const geminiJson = await geminiRes.json();
    const rawText: string =
      geminiJson?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") ?? "";

    if (!rawText.trim()) {
      return new Response(JSON.stringify({ error: "empty_model_response" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = extractJson(rawText);
    const VALID: Intent[] = ["weather", "market", "pest", "schemes", "advice"];
    const rawIntent = str(parsed?.intent, "advice") as Intent;

    const result = {
      intent: VALID.includes(rawIntent) ? rawIntent : "advice",
      answer: str(parsed?.answer, rawText.slice(0, 1500)),
      confidence: str(parsed?.confidence, "medium"),
      disclaimer: str(parsed?.disclaimer),
      observations: str(parsed?.observations),
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("assistant function error:", err);
    return new Response(JSON.stringify({ error: "internal_error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
