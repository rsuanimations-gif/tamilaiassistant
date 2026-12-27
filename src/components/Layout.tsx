import { useState } from 'react';
import type { Strings } from '../lib/i18n';
import { useApp } from '../context/AppContext';
import type { Page } from '../App';
import {
  Sprout, Mic, CloudSun, TrendingUp, Bug, Landmark, Menu, X,
} from 'lucide-react';
import { Button } from './ui/button';

interface Props {
  page: Page;
  navigate: (p: Page) => void;
  lang: 'ta' | 'en';
  setLang: (l: 'ta' | 'en') => void;
  t: Strings;
  children: React.ReactNode;
}

export default function Layout({ page, navigate, lang, setLang, t, children }: Props) {
  const [open, setOpen] = useState(false);

  const items: { key: Page; label: string; icon: JSX.Element }[] = [
    { key: 'home', label: t.nav_home, icon: <Sprout className="h-5 w-5" /> },
    { key: 'assistant', label: t.nav_assistant, icon: <Mic className="h-5 w-5" /> },
    { key: 'weather', label: t.nav_weather, icon: <CloudSun className="h-5 w-5" /> },
    { key: 'market', label: t.nav_market, icon: <TrendingUp className="h-5 w-5" /> },
    { key: 'pest', label: t.nav_pest, icon: <Bug className="h-5 w-5" /> },
    { key: 'schemes', label: t.nav_schemes, icon: <Landmark className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50 via-background to-emerald-50/60">
      <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2 font-bold text-lg sm:text-xl"
          >
            <Sprout className="h-7 w-7 text-accent" />
            <span>{t.appName}</span>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {items.slice(1).map((it) => (
              <button
                key={it.key}
                onClick={() => navigate(it.key)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  page === it.key
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'text-primary-foreground/85 hover:bg-primary-foreground/10'
                }`}
              >
                {it.icon}
                {it.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex rounded-md overflow-hidden border border-primary-foreground/30">
              {(['ta', 'en'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
                    lang === l
                      ? 'bg-accent text-accent-foreground'
                      : 'text-primary-foreground/80 hover:bg-primary-foreground/10'
                  }`}
                >
                  {l === 'ta' ? 'தமிழ்' : 'EN'}
                </button>
              ))}
            </div>
            <button
              className="lg:hidden p-2 rounded-md hover:bg-primary-foreground/10"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="lg:hidden border-t border-primary-foreground/20 px-4 pb-4 pt-2 flex flex-col gap-1">
            {items.map((it) => (
              <button
                key={it.key}
                onClick={() => { navigate(it.key); setOpen(false); }}
                className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium ${
                  page === it.key
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'text-primary-foreground/85 hover:bg-primary-foreground/10'
                }`}
              >
                {it.icon}
                {it.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8">{children}</main>

      <footer className="bg-primary text-primary-foreground/80 py-4 text-center text-xs">
        <p>{t.appName} · {t.tagline}</p>
      </footer>

      {/* Mobile bottom nav for quick access to the mic */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t flex justify-around py-1.5">
        {items.slice(1, 5).map((it) => (
          <Button
            key={it.key}
            variant="ghost"
            onClick={() => navigate(it.key)}
            className={`flex flex-col h-auto py-1.5 px-2 gap-0.5 text-[10px] ${
              page === it.key ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            {it.icon}
            {it.label}
          </Button>
        ))}
      </div>
      <div className="lg:hidden h-16" />
    </div>
  );
}
