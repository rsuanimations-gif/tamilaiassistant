import { useState } from 'react';
import { TrendingUp, Loader2, Search, IndianRupee, Building2, Wheat } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchMarketPrices, type MarketData } from '../lib/api';

const DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
  'Dindigul', 'Erode', 'Kallakurichi', 'Kancheepuram', 'Kanniyakumari', 'Karur',
  'Krishnagiri', 'Madurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur',
  'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi',
  'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur',
  'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar',
];

export default function MarketPage() {
  const { t, lang } = useApp();
  const [district, setDistrict] = useState('');
  const [crop, setCrop] = useState('');
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await fetchMarketPrices(district || undefined, crop || undefined);
      setData(d);
    } catch (e: any) {
      setError(e?.message === 'no_data' ? t.no_data : t.error_generic);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const fmt = (n: number | null) => (n == null ? '–' : n.toLocaleString('en-IN'));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-1">{t.market_title}</h1>
        <p className="text-muted-foreground text-sm">{t.market_desc}</p>
      </div>

      <div className="rounded-xl bg-card border p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-1 block">{t.district}</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-lg border bg-background px-4 py-3 text-base"
            >
              <option value="">— {t.district} —</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-1 block">{t.crop}</label>
            <input
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder="Tomato, Onion, Rice..."
              className="w-full rounded-lg border bg-background px-4 py-3 text-base"
            />
          </div>
        </div>
        <button
          onClick={search}
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {t.search_prices}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm text-center">{error}</div>
      )}

      {data && data.records.length > 0 && (
        <>
          <p className="text-xs text-muted-foreground">
            {t.source}: {data.source} · {t.last_updated}: {data.latest_date || '–'} · {data.total} {lang === 'ta' ? 'பதிவுகள்' : 'records'}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.records.slice(0, 60).map((r, i) => (
              <div key={i} className="rounded-xl border bg-card p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold flex items-center gap-1.5">
                      <Wheat className="h-4 w-4 text-primary" />
                      {r.crop || '—'}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Building2 className="h-3 w-3" />
                      {r.market || '—'}, {r.district || '—'}
                    </p>
                  </div>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">{r.price_date}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="rounded-lg bg-muted/60 py-2">
                    <p className="text-[11px] text-muted-foreground">{t.min_price}</p>
                    <p className="font-bold text-sm flex items-center justify-center gap-0.5">
                      <IndianRupee className="h-3 w-3" />{fmt(r.min_price)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted/60 py-2">
                    <p className="text-[11px] text-muted-foreground">{t.modal_price}</p>
                    <p className="font-bold text-sm text-primary flex items-center justify-center gap-0.5">
                      <IndianRupee className="h-3 w-3" />{fmt(r.modal_price)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted/60 py-2">
                    <p className="text-[11px] text-muted-foreground">{t.max_price}</p>
                    <p className="font-bold text-sm flex items-center justify-center gap-0.5">
                      <IndianRupee className="h-3 w-3" />{fmt(r.max_price)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
