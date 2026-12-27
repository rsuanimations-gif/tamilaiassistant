import { useState } from 'react';
import { Landmark, ExternalLink, FileText, CheckCircle2, Loader2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askAssistant } from '../lib/api';

const OFFICIAL_LINKS = [
  { ta: 'PM-KISAN அதிகாரப்பூர்வ தளம்', en: 'PM-KISAN official website', url: 'https://pmkisan.gov.in' },
  { ta: 'தமிழ்நாடு வேளாண் துறை', en: 'Tamil Nadu Agriculture Department', url: 'https://www.tnagrisnet.tn.gov.in' },
  { ta: 'உழவன் திட்டம் / Uzhavan app', en: 'Uzhavan app (TNAU / TN Govt)', url: 'https://www.tn.gov.in' },
  { ta: 'விவசாயிகள் சந்தை (மாநில அரசு)', en: 'Farmer markets (TN Govt)', url: 'https://tnagrimarket.tn.gov.in' },
];

export default function SchemesPage() {
  const { t, lang } = useApp();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await askAssistant({
        question: `Government scheme question: ${q}`,
        lang,
        history: [],
      });
      setAnswer(res.answer);
    } catch (e: any) {
      setError(
        e?.message === 'gemini_not_configured'
          ? (lang === 'ta' ? 'AI சேவை இன்னும் இணைக்கப்படவில்லை.' : 'AI service is not connected yet.')
          : t.error_generic,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-1">{t.schemes_title}</h1>
        <p className="text-muted-foreground text-sm">{t.schemes_desc}</p>
      </div>

      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 flex items-start gap-2">
        <Info className="h-4 w-4 mt-0.5 shrink-0" />
        {lang === 'ta'
          ? 'திட்ட விதிமுறைகள் காலத்திற்கு காலம் மாறும். விண்ணப்பிக்கும் முன் அதிகாரப்பூர்வ இணையதளம் அல்லது உள்ளூர் வேளாண் அலுவலகத்தில் உறுதிப்படுத்திக் கொள்ளுங்கள்.'
          : 'Scheme rules change over time. Always confirm on the official website or with your local agriculture office before applying.'}
      </div>

      <div className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Landmark className="h-5 w-5 text-primary" />
          {lang === 'ta' ? 'திட்டங்கள் பற்றி கேளுங்கள்' : 'Ask about a scheme'}
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask(question)}
            placeholder={lang === 'ta' ? 'உதாரணம்: PM-KISAN திட்டம் என்றால் என்ன?' : 'e.g. What is the PM-KISAN scheme?'}
            className="flex-1 rounded-lg border bg-background px-4 py-3 text-base"
          />
          <button
            onClick={() => ask(question)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t.send}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { ta: 'PM-KISAN திட்டம் என்றால் என்ன?', en: 'What is PM-KISAN?' },
            { ta: 'PM-KISAN-க்கு என்ன ஆவணங்கள் தேவை?', en: 'Documents needed for PM-KISAN?' },
            { ta: 'தமிழ்நாடு விவசாய மான்யங்கள்', en: 'Tamil Nadu farm subsidies' },
          ].map((s) => (
            <button
              key={s.en}
              onClick={() => { setQuestion(s[lang]); ask(s[lang]); }}
              className="rounded-full border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary hover:text-primary"
            >
              {s[lang]}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm text-center">{error}</div>
      )}

      {answer && (
        <div className="rounded-xl border bg-card p-5 space-y-3">
          <h2 className="font-semibold text-primary flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {t.ai_answer}
          </h2>
          <p className="whitespace-pre-wrap leading-relaxed">{answer}</p>
          <p className="text-xs text-muted-foreground border-t pt-2">{t.ai_general}</p>
        </div>
      )}

      <div className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          {lang === 'ta' ? 'அதிகாரப்பூர்வ இணைப்புகள்' : 'Official sources'}
        </h2>
        <ul className="space-y-2">
          {OFFICIAL_LINKS.map((l) => (
            <li key={l.url}>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm hover:border-primary hover:bg-primary/5 transition-colors"
              >
                <span>{l[lang]}</span>
                <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground mt-3">
          {lang === 'ta'
            ? 'இணைப்புகள் அனைத்தும் அரசாங்க இணையதளங்களுக்கு செல்கின்றன.'
            : 'All links go to government websites.'}
        </p>
      </div>
    </div>
  );
}
