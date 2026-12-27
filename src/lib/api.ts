export type Lang = 'ta' | 'en';

export interface WeatherData {
  source: string;
  fetched_at: string;
  place: string;
  current: {
    temperature: number;
    humidity: number;
    rain_mm: number;
    wind_speed: number;
    wind_direction: number;
    description: string;
  };
  daily: {
    date: string;
    max_temp: number;
    min_temp: number;
    rain_mm: number;
    rain_probability: number | null;
    humidity: number | null;
    wind_speed_max: number | null;
    description: string;
  }[];
  summary: { total_rain_7day_mm: number };
  alerts: { level: 'info' | 'warning'; message: string }[];
}

export interface MarketRecord {
  crop: string;
  district: string;
  market: string;
  min_price: number | null;
  max_price: number | null;
  modal_price: number | null;
  price_date: string;
  arrival: string;
}

export interface MarketData {
  source: string;
  fetched_at: string;
  total: number;
  latest_date: string;
  records: MarketRecord[];
}

export interface AssistantResponse {
  intent: 'weather' | 'market' | 'pest' | 'schemes' | 'advice';
  answer: string;
  confidence: string;
  disclaimer: string;
  observations: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

async function callFunction<T>(name: string, path: string): Promise<T> {
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}${path}`, {
    headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `request_failed_${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchWeather(
  lat: number,
  lon: number,
  lang: Lang,
  place: string,
): Promise<WeatherData> {
  const q = `?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&lang=${lang}&place=${encodeURIComponent(place)}`;
  return callFunction<WeatherData>('weather', q);
}

export async function fetchMarketPrices(
  district?: string,
  crop?: string,
): Promise<MarketData> {
  const params = new URLSearchParams();
  if (district) params.set('district', district);
  if (crop) params.set('crop', crop);
  return callFunction<MarketData>('market-prices', `?${params.toString()}`);
}

export async function askAssistant(opts: {
  question: string;
  lang: Lang;
  history: ChatTurn[];
  imageBase64?: string | null;
  imageMime?: string;
}): Promise<AssistantResponse> {
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/assistant`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(opts),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `request_failed_${res.status}`);
  }
  return res.json() as Promise<AssistantResponse>;
}
