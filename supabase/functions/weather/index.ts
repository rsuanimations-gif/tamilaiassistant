const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface WeatherCodes {
  [key: number]: { ta: string; en: string };
}

const WEATHER_CODES: WeatherCodes = {
  0: { ta: "தெளிவான வானம்", en: "Clear sky" },
  1: { ta: "முக்கியமாக தெளிவு", en: "Mainly clear" },
  2: { ta: "ஓரளவு மேகமூட்டம்", en: "Partly cloudy" },
  3: { ta: "மேகமூட்டம்", en: "Overcast" },
  45: { ta: "பனிமூட்டம்", en: "Fog" },
  48: { ta: "உறைந்த பனிமூட்டம்", en: "Freezing fog" },
  51: { ta: "லேசாக தூறல்", en: "Light drizzle" },
  53: { ta: "தூறல்", en: "Drizzle" },
  55: { ta: "அடர்ந்த தூறல்", en: "Heavy drizzle" },
  61: { ta: "லேசான மழை", en: "Light rain" },
  63: { ta: "மழை", en: "Rain" },
  65: { ta: "கனமழை", en: "Heavy rain" },
  71: { ta: "லேசான பனிப்பொழிவு", en: "Light snow" },
  80: { ta: "சிறுதடையற்ற மழை", en: "Rain showers" },
  81: { ta: "மழைப்பொழிவு", en: "Rain showers" },
  82: { ta: "பலத்த மழைப்பொழிவு", en: "Violent rain showers" },
  95: { ta: "இடி மின்னலுடன் மழை", en: "Thunderstorm" },
  96: { ta: "ஆலங்கட்டி மழை", en: "Thunderstorm with hail" },
  99: { ta: "கடும் ஆலங்கட்டி மழை", en: "Severe thunderstorm with hail" },
};

interface Daily {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  relative_humidity_2m_mean: number[];
  wind_speed_10m_max: number[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const lat = parseFloat(url.searchParams.get("lat") || "");
    const lon = parseFloat(url.searchParams.get("lon") || "");
    const lang = url.searchParams.get("lang") === "en" ? "en" : "ta";
    const place = (url.searchParams.get("place") || "").slice(0, 100);

    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return new Response(JSON.stringify({ error: "invalid_coordinates" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,precipitation` +
      `&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,relative_humidity_2m_mean,wind_speed_10m_max` +
      `&timezone=auto&forecast_days=7`;

    const res = await fetch(apiUrl);
    if (!res.ok) {
      console.error("Open-Meteo error:", res.status);
      return new Response(JSON.stringify({ error: "weather_upstream_error" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const cur = data?.current;
    const daily: Daily | undefined = data?.daily;

    if (!cur || !daily || !Array.isArray(daily.time)) {
      return new Response(JSON.stringify({ error: "unexpected_weather_format" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const describe = (code: number) => {
      const found = WEATHER_CODES[code];
      return found ? found[lang] : (lang === "ta" ? "வானிலை தகவல்" : "Weather info");
    };

    const totalRain7 = daily.precipitation_sum.reduce((s: number, v: number) => s + (v || 0), 0);
    const maxRainDay = Math.max(...daily.precipitation_sum);

    const alerts: { level: "info" | "warning"; message: string }[] = [];
    if (maxRainDay >= 20) {
      alerts.push({
        level: "warning",
        message:
          lang === "ta"
            ? "அடுத்த 7 நாட்களில் கனமழை எதிர்பார்க்கப்படுகிறது. பயிர் தண்ணீர் வடிகால் ஏற்பாடு செய்யுங்கள்."
            : "Heavy rain is expected in the next 7 days. Arrange drainage for your crops.",
      });
    }
    if (Math.max(...daily.temperature_2m_max) >= 38) {
      alerts.push({
        level: "warning",
        message:
          lang === "ta"
            ? "அதிக வெப்பம் எதிர்பார்க்கப்படுகிறது. பயிர்களுக்கு நீர்ப்பாசனம் விடுவதை காலை அல்லது மாலை நேரத்தில் செய்யுங்கள்."
            : "Very hot days ahead. Irrigate crops early morning or evening.",
      });
    }
    if (Math.min(...daily.temperature_2m_min) <= 15) {
      alerts.push({
        level: "info",
        message:
          lang === "ta"
            ? "இரவு நேர குளிர் உள்ளது. நாற்றுகளுக்கு பாதுகாப்பு அவசியம்."
            : "Cold nights expected. Protect young seedlings.",
      });
    }
    if (alerts.length === 0) {
      alerts.push({
        level: "info",
        message:
          lang === "ta"
            ? "அடுத்த 7 நாட்களுக்கு எந்த சிறப்பு எச்சரிக்கையும் இல்லை."
            : "No special warnings for the next 7 days.",
      });
    }

    const result = {
      source: "Open-Meteo (live weather API)",
      fetched_at: new Date().toISOString(),
      place: place || (lang === "ta" ? "உங்கள் இடம்" : "Your location"),
      current: {
        temperature: cur.temperature_2m,
        humidity: cur.relative_humidity_2m,
        rain_mm: cur.precipitation,
        wind_speed: cur.wind_speed_10m,
        wind_direction: cur.wind_direction_10m,
        description: describe(cur.weather_code),
      },
      daily: daily.time.map((day: string, i: number) => ({
        date: day,
        max_temp: daily.temperature_2m_max[i],
        min_temp: daily.temperature_2m_min[i],
        rain_mm: daily.precipitation_sum[i],
        rain_probability: daily.precipitation_probability_max?.[i] ?? null,
        humidity: daily.relative_humidity_2m_mean?.[i] ?? null,
        wind_speed_max: daily.wind_speed_10m_max?.[i] ?? null,
        description: describe(daily.weathercode[i]),
      })),
      summary: {
        total_rain_7day_mm: Math.round(totalRain7 * 10) / 10,
      },
      alerts,
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("weather function error:", err);
    return new Response(JSON.stringify({ error: "internal_error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
