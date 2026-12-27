import { useRef, useState } from 'react';
import { Bug, Upload, Loader2, Image as ImageIcon, X, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askAssistant } from '../lib/api';

interface Result {
  answer: string;
  observations: string;
  disclaimer: string;
}

export default function PestPage() {
  const { t, lang } = useApp();
  const [preview, setPreview] = useState<string | null>(null);
  const [image, setImage] = useState<{ base64: string; mime: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) {
      setError(lang === 'ta' ? '4MB-க்கும் குறைவான படத்தை தேர்ந்தெடுங்கள்.' : 'Please choose an image under 4MB.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPreview(result);
      const base64 = result.split(',')[1];
      if (base64) setImage({ base64, mime: file.type });
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await askAssistant({
        question:
          lang === 'ta'
            ? 'இந்த பயிர் படத்தில் என்ன நோய் அல்லது பூச்சி தாக்குதல் தெரிகிறது? சிகிச்சை மற்றும் தடுப்பு முறைகளை சொல்லுங்கள்.'
            : 'What disease or pest is visible in this crop image? Give treatment and prevention steps.',
        lang,
        history: [],
        imageBase64: image.base64,
        imageMime: image.mime,
      });
      setResult({ answer: res.answer, observations: res.observations, disclaimer: res.disclaimer });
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
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-1">{t.pest_title}</h1>
        <p className="text-muted-foreground text-sm">{t.pest_desc}</p>
      </div>

      <div
        onClick={() => fileRef.current?.click()}
        className="cursor-pointer rounded-xl border-2 border-dashed border-primary/40 bg-card p-8 text-center hover:border-primary/70 hover:bg-primary/5 transition-colors"
      >
        {preview ? (
          <div className="relative inline-block">
            <img src={preview} alt="crop" className="max-h-64 rounded-lg mx-auto" />
            <button
              onClick={(e) => { e.stopPropagation(); setPreview(null); setImage(null); }}
              className="absolute -top-2 -right-2 rounded-full bg-destructive text-destructive-foreground p-1"
              aria-label="Remove"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-muted-foreground">
            <Upload className="h-10 w-10 mx-auto text-primary" />
            <p className="font-medium text-foreground">{t.upload_image}</p>
            <p className="text-xs">{t.pest_upload_hint}</p>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>

      <button
        onClick={analyze}
        disabled={!image || loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground px-6 py-4 text-lg font-semibold hover:bg-primary/90 disabled:opacity-40"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Bug className="h-5 w-5" />}
        {t.analyze_image}
      </button>

      {error && (
        <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm text-center">{error}</div>
      )}

      {result && (
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <h2 className="font-semibold flex items-center gap-2 text-primary">
            <ImageIcon className="h-4 w-4" />
            {t.ai_answer}
          </h2>
          {result.observations && (
            <div className="rounded-lg bg-muted/60 px-4 py-3 text-sm">
              <p className="font-medium text-xs text-muted-foreground mb-1">
                {lang === 'ta' ? 'படத்தில் காணப்படுவது' : 'What is visible'}
              </p>
              {result.observations}
            </div>
          )}
          <p className="whitespace-pre-wrap leading-relaxed">{result.answer}</p>
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
            <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
            {result.disclaimer ||
              (lang === 'ta'
                ? 'இது AI மதிப்பீடு மட்டுமே. உறுதிப்படுத்த உள்ளூர் வேளாண் அதிகாரியை அணுகவும்.'
                : 'This is only an AI assessment. Consult your local agriculture officer to confirm.')}
          </div>
        </div>
      )}
    </div>
  );
}
