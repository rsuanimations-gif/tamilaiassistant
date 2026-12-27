# Project memory

## Product intent & audience

- **உழவர் AI – Tamil Farmer Assistant**: AI voice assistant for Tamil-speaking farmers in Tamil Nadu, India.
- Core services: Tamil voice assistant (speech-to-text, AI answers, Tamil TTS with replay), location weather + farmer alerts, crop market prices (AGMARKNET via data.gov.in), pest/disease photo diagnosis, government schemes (PM-KISAN, TN schemes).
- AI intent routing classifies questions into: weather, prices, pest/disease, schemes, general advice.
- Tamil-first UI with English toggle; mobile-first; hackathon-demo quality.
- Hard rule: never fabricate live data; distinguish verified data from AI-generated explanations; show source + last-updated timestamps; no fake/pretend API connections.

## Brand personality & voice

- Warm, trustworthy, simple — answers in plain Tamil for farmers with low literacy assumptions.
- Honest about uncertainty: pest diagnosis always carries a "not a confirmed diagnosis" warning; AI replies carry a disclaimer line.

## Visual design & UX direction

- Modern agricultural green theme; Tamil-first with English option (language context in app layer).
- Voice Assistant: large pulsing mic button, animated "listening" waves, clear recording status, typed-question fallback, replay button per reply, intent badge on each answer.
- Mobile-first, large accessible controls; quick-access service cards on home; per-service pages with navigation.
- Loading indicators and error handling on all async flows; reusable components, clean structure (vite-react, React + TypeScript, Tailwind, shadcn/ui, lucide-react).

## Decisions, constraints & rationale

- Stack per `.bolt/prompt`; no extra UI/icon packages.
- Supabase backend: tables for device-keyed language preference and chat history, RLS enabled. No user sign-in — data is intentionally shared, keyed by device; documented as such (a self-referencing policy bug was found and fixed by making shared-by-device explicit).
- Server-side (edge) functions proxy all third-party calls so API keys never reach the client: AI assistant (Gemini), weather (Open-Meteo), market prices (data.gov.in AGMARKNET).
- Gemini key not available in environment — stored as placeholder project secret; AI features return clear "AI service not connected yet" message until the key is added. Weather and prices work live now.
- Tamil speech recognition uses browser speech recognition set to `ta-IN`; answers spoken via browser Tamil TTS (not a separate cloud STT/TTS service yet).
- Pest doctor: AI vision describes symptoms, lists likely causes, never states confirmed diagnosis.

## Open questions & assumptions

- Gemini API key must be added to Supabase server secrets (user may provide one from Google AI Studio).
- "Cloud-based Tamil Speech-to-Text / TTS" from the spec is currently approximated with browser APIs; may need a cloud provider later for reliability/accuracy.
- Weather uses Open-Meteo (no key); confirm it satisfies the "live agricultural API" requirement or if a government weather source is preferred.
- Auth model is device-keyed, anonymous — confirm whether persistent accounts are needed later.