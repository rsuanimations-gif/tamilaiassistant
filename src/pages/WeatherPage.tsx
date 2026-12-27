import { useState } from 'react';
import { CloudSun, Droplets, Wind, CloudRain, MapPin, AlertTriangle, Info, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchWeather, type WeatherData } from '../lib/api';

const TN_PLACES: { name: string; lat: number; lon: number }[] = [
  { name: 'சென்னை / Chennai', lat: 13.08, lon: 80.27 },
  { name: 'மதுரை / Madurai', lat: 9.93, lon: 78.12 },
  { name: 'கோயம்புத்தூர் / Coimbatore', lat: 11.02, lon: 76.96 },
  { name: 'தஞ்சாவூர் / Thanjavur', lat: 10.79, lon: 79.14 },
  { name: 'சேலம் / Salem', lat: 11.66, lon: 78.15 },
  { name: 'திருச்சிராப்பள்ளி / Trichy', lat: 10.79, lon: 78.70 },
  { name: 'திருநெல்வேலி / Tirunelveli', lat: 8.71, lon: 77.76 },
  { name: 'இராமநாதபுரம் / Ramanathapuram', lat: 9.36, lon: 78.84 },
];

export default function WeatherPage() {
  const { t, lang, location, setLocation } = useApp();
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>(TN_PLACES[0].name);

  const load = async (lat: number, lon: number, place: string) => {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const d = await fetchWeather(lat, lon, lang, place);
      setData(d);
      setLocation({ lat, lon, place });
    } catch {
      setError(t.error_generic);
    } finally {
      setLoading(false);
    }
  };

  const useGps = () => {
    if (!navigator.geolocation) {
      setError(t.error_generic);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const place = lang === 'ta' ? 'எனது இடம்' : 'My location';
        load(pos.coords.latitude, pos.coords.longitude, place);
      },
      () => setError(t.error_mic),
      { timeout: 10000 },
    );
  };

  const fmt = (n: number | null, unit: string) => (n == null ? '–' : `${Math.round(n * 10) / 10}${unit}`);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-1">{t.weather_title}</h1>
        <p className="text-muted-foreground text-sm">{t.weather_desc}</p>
      </div>

      <div className="rounded-xl bg-card border p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              const p = TN_PLACES.find((x) => x.name === e.target.value);
              if (p) load(p.lat, p.lon, p.name);
            }}
            className="flex-1 rounded-lg border bg-background px-4 py-3 text-base"
          >
            <option value="">{t.district}</option>
            {TN_PLACES.map((p) => (
              <option key={p.name} value={p.name}>{p.name}</option>
            ))}
          </select>
          <button
            onClick={useGps}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary text-primary px-4 py-3 text-sm font-medium hover:bg-primary/5"
          >
            <MapPin className="h-4 w-4" />
            {t.use_my_location}
          </button>
        </div>
        {location && (
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {location.place}
          </p>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>{t.thinking}</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm text-center">{error}</div>
      )}

      {data && (
        <>
          <div className="rounded-xl bg-primary text-primary-foreground p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sm opacity-90">
                <CloudSun className="h-5 w-5" />
                {data.place}
              </div>
              <span className="text-[11px] opacity-70">
                {t.source}: {data.source} · {t.last_updated}: {new Date(data.fetched_at).toLocaleTimeString(lang === 'ta' ? 'ta-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs opacity-75 mb-1">வெப்பநிலை / Temp</p>
                <p className="text-3xl font-bold">{fmt(data.current.temperature, '°C')}</p>
              </div>
              <div>
                <p className="text-xs opacity-75 mb-1 flex items-center gap-1"><Droplets className="h-3 w-3" />ஈரப்பதம்</p>
                <p className="text-3xl font-bold">{fmt(data.current.humidity, '%')}</p>
              </div>
              <div>
                <p className="text-xs opacity-75 mb-1 flex items-center gap-1"><CloudRain className="h-3 w-3" />மழை</p>
                <p className="text-3xl font-bold">{fmt(data.current.rain_mm, 'mm')}</p>
              </div>
              <div>
                <p className="text-xs opacity-75 mb-1 flex items-center gap-1"><Wind className="h-3 w-3" />காற்று</p>
                <p className="text-3xl font-bold">{fmt(data.current.wind_speed, ' km/h')}</p>
              </div>
            </div>
            <p className="mt-4 text-lg font-medium">{data.current.description}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              {t.alerts}
            </h2>
            {data.alerts.map((a, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-lg px-4 py-3 text-sm ${
                  a.level === 'warning' ? 'bg-amber-50 text-amber-900 border border-amber-200' : 'bg-sky-50 text-sky-900 border border-sky-200'
                }`}
              >
                {a.level === 'warning' ? <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" /> : <Info className="h-4 w-4 mt-0.5 shrink-0" />}
                {a.message}
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">7 நாள் முன்னறிவிப்பு / 7-day forecast</h2>
              <span className="text-xs text-muted-foreground">
                {t.rain_7day}: {data.summary.total_rain_7day_mm} mm
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {data.daily.map((d, i) => (
                <div key={d.date} className="rounded-lg border bg-card p-3 text-center space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    {i === 0 ? t.today : i === 1 ? t.tomorrow : new Date(d.date).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'short' })}
                  </p>
                  <p className="text-2xl font-bold text-primary">{fmt(d.max_temp, '°')}</p>
                  <p className="text-xs text-muted-foreground">{fmt(d.min_temp, '°')}</p>
                  <p className="text-xs flex items-center justify-center gap-1 text-sky-700">
                    <CloudRain className="h-3 w-3" />
                    {fmt(d.rain_mm, '')} mm
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-tight">{d.description}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
