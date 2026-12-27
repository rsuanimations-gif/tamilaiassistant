import { useEffect, useRef, useState } from 'react';
import { Mic, Send, Volume2, RotateCw, Trash2, Image as ImageIcon, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askAssistant, type ChatTurn } from '../lib/api';
import { supabase } from '../lib/supabaseClient';

interface Message extends ChatTurn {
  id: string;
  intent?: string;
  disclaimer?: string;
  hasImage?: boolean;
}

const INTENT_BADGES: Record<string, { ta: string; en: string; cls: string }> = {
  weather: { ta: 'வானிலை', en: 'Weather', cls: 'bg-sky-100 text-sky-800' },
  market: { ta: 'சந்தை விலை', en: 'Market', cls: 'bg-amber-100 text-amber-800' },
  pest: { ta: 'பயிர் நோய்', en: 'Pest', cls: 'bg-rose-100 text-rose-800' },
  schemes: { ta: 'அரசு திட்டம்', en: 'Schemes', cls: 'bg-violet-100 text-violet-800' },
  advice: { ta: 'ஆலோசனை', en: 'Advice', cls: 'bg-emerald-100 text-emerald-800' },
};

export default function AssistantPage() {
  const { t, lang, deviceId } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<{ base64: string; mime: string } | null>(null);
  const recognitionRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('id, role, content, intent, has_image')
        .eq('device_id', deviceId)
        .order('created_at', { ascending: true })
        .limit(50);
      if (data) {
        setMessages(
          data.map((m: any) => ({
            id: m.id, role: m.role, content: m.content,
            intent: m.intent ?? undefined, hasImage: m.has_image,
          })),
        );
      }
    })();
  }, [deviceId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ta-IN';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || thinking) return;
    setError(null);
    setInput('');
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: q, hasImage: !!image };
    const history = messages.slice(-8).map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);
    try {
      await supabase.from('chat_messages').insert({
        device_id: deviceId,
        role: 'user',
        content: q,
        has_image: !!image,
      });
      const res = await askAssistant({
        question: q, lang, history,
        imageBase64: image?.base64 ?? null, imageMime: image?.mime,
      });
      const aiMsg: Message = {
        id: crypto.randomUUID(), role: 'assistant', content: res.answer,
        intent: res.intent, disclaimer: res.disclaimer,
      };
      setMessages((prev) => [...prev, aiMsg]);
      await supabase.from('chat_messages').insert({
        device_id: deviceId, role: 'assistant', content: res.answer, intent: res.intent,
      });
      speak(res.answer);
    } catch (e: any) {
      const msg = e?.message === 'gemini_not_configured'
        ? (lang === 'ta' ? 'AI சேவை இன்னும் இணைக்கப்படவில்லை.' : 'AI service is not connected yet.')
        : t.error_generic;
      setError(msg);
    } finally {
      setThinking(false);
      setImage(null);
    }
  };

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setError(lang === 'ta' ? 'இந்த உலாவியில் குரல் அறிதல் இல்லை. தயவுசெய்து தட்டச்சு செய்யவும்.' : 'Voice recognition is not supported in this browser. Please type instead.');
      return;
    }
    const rec = new SR();
    rec.lang = 'ta-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev: any) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
      setListening(false);
      if (transcript) ask(transcript);
    };
    rec.onerror = () => {
      setListening(false);
      setError(t.error_mic);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setError(null);
    setListening(true);
    rec.start();
  };

  const clearChat = async () => {
    await supabase.from('chat_messages').delete().eq('device_id', deviceId);
    setMessages([]);
  };

  const pickImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) {
      setError(lang === 'ta' ? '4MB-க்கும் குறைவான படத்தை தேர்ந்தெடுங்கள்.' : 'Please choose an image under 4MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.split(',')[1];
      if (base64) setImage({ base64, mime: file.type });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-4">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-1">{t.nav_assistant}</h1>
        <p className="text-muted-foreground text-sm">{t.mic_hint}</p>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm text-center">
          {error}
        </div>
      )}

      <div className="flex flex-col items-center gap-4 py-4">
        <button
          onClick={toggleMic}
          disabled={thinking}
          aria-label={listening ? t.mic_listening : t.mic_idle}
          className={`relative w-28 h-28 rounded-full flex items-center justify-center text-primary-foreground shadow-xl transition-transform active:scale-95 disabled:opacity-50 ${
            listening ? 'mic-pulse bg-destructive' : 'bg-primary hover:bg-primary/90'
          }`}
        >
          <Mic className="h-12 w-12" />
        </button>
        <p className={`text-sm font-medium ${listening ? 'text-destructive' : 'text-muted-foreground'}`}>
          {listening ? t.mic_listening : thinking ? t.thinking : t.mic_idle}
        </p>
        {listening && (
          <div className="flex items-end gap-1 h-6">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="wave-bar w-1.5 rounded-full bg-primary"
                style={{ animationDelay: `${i * 0.12}s`, height: '60%' }}
              />
            ))}
          </div>
        )}
      </div>

      {image && (
        <div className="flex items-center gap-3 rounded-lg bg-secondary px-4 py-2 text-sm">
          <ImageIcon className="h-4 w-4" />
          <span>{lang === 'ta' ? 'படம் இணைக்கப்பட்டது' : 'Image attached'}</span>
          <button onClick={() => setImage(null)} aria-label="Remove image">
            <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && ask(input)}
          placeholder={t.type_placeholder}
          className="flex-1 rounded-lg border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pickImage(e.target.files?.[0])}
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border bg-card px-3 text-muted-foreground hover:text-primary transition-colors"
          aria-label={t.upload_image}
        >
          <ImageIcon className="h-5 w-5" />
        </button>
        <button
          onClick={() => ask(input)}
          disabled={!input.trim() || thinking}
          className="rounded-lg bg-primary text-primary-foreground px-4 disabled:opacity-40"
          aria-label={t.send}
        >
          <Send className="h-5 w-5" />
        </button>
      </div>

      {messages.length > 0 && (
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold text-muted-foreground">{t.crop_history}</h2>
          <button
            onClick={clearChat}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            {t.clear_chat}
          </button>
        </div>
      )}

      <div className="space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed shadow-sm ${
                m.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                  : 'bg-card border rounded-bl-sm'
              }`}
            >
              {m.hasImage && m.role === 'user' && (
                <span className="inline-flex items-center gap-1 text-xs opacity-80 mb-1">
                  <ImageIcon className="h-3 w-3" />
                  {lang === 'ta' ? 'படத்துடன்' : 'with image'}
                </span>
              )}
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.role === 'assistant' && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {m.intent && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${INTENT_BADGES[m.intent]?.cls ?? 'bg-muted'}`}>
                      {INTENT_BADGES[m.intent]?.[lang] ?? m.intent}
                    </span>
                  )}
                  <button
                    onClick={() => speak(m.content)}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t.replay}
                  </button>
                  <RotateCw className="h-3 w-3 text-muted-foreground/40" />
                </div>
              )}
              {m.disclaimer && (
                <p className="mt-2 text-xs text-muted-foreground border-t pt-2">{m.disclaimer}</p>
              )}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex justify-start">
            <div className="bg-card border rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
