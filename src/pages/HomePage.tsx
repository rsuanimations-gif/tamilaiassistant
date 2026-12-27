import { useApp } from '../context/AppContext';
import type { Page } from '../App';
import { Mic, CloudSun, TrendingUp, Bug, Landmark, ArrowRight, Sprout } from 'lucide-react';

interface Props {
  navigate: (p: Page) => void;
}

export default function HomePage({ navigate }: Props) {
  const { t } = useApp();

  const cards: { key: Page; icon: JSX.Element; title: string; desc: string }[] = [
    { key: 'assistant', icon: <Mic className="h-8 w-8" />, title: t.nav_assistant, desc: t.mic_hint },
    { key: 'weather', icon: <CloudSun className="h-8 w-8" />, title: t.weather_title, desc: t.weather_desc },
    { key: 'market', icon: <TrendingUp className="h-8 w-8" />, title: t.market_title, desc: t.market_desc },
    { key: 'pest', icon: <Bug className="h-8 w-8" />, title: t.pest_title, desc: t.pest_desc },
    { key: 'schemes', icon: <Landmark className="h-8 w-8" />, title: t.schemes_title, desc: t.schemes_desc },
  ];

  return (
    <div className="space-y-10">
      <section className="text-center py-8 sm:py-14">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary mb-6">
          <Sprout className="h-11 w-11" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-primary mb-4 leading-tight">
          {t.appName}
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
          {t.tagline}
        </p>
        <button
          onClick={() => navigate('assistant')}
          className="inline-flex items-center gap-3 rounded-full bg-primary text-primary-foreground px-8 py-4 text-lg font-semibold shadow-lg hover:bg-primary/90 transition-colors"
        >
          <Mic className="h-6 w-6" />
          {t.nav_assistant}
          <ArrowRight className="h-5 w-5" />
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.key}
            onClick={() => navigate(c.key)}
            className="group text-left rounded-xl border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all"
          >
            <div className="w-14 h-14 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              {c.icon}
            </div>
            <h2 className="text-lg font-semibold mb-1.5">{c.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
              {t.apply_filters === 'Search' ? 'Open' : 'திற'}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}
