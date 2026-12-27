import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import HomePage from './pages/HomePage';
import AssistantPage from './pages/AssistantPage';
import WeatherPage from './pages/WeatherPage';
import MarketPage from './pages/MarketPage';
import PestPage from './pages/PestPage';
import SchemesPage from './pages/SchemesPage';
import Layout from './components/Layout';

export type Page = 'home' | 'assistant' | 'weather' | 'market' | 'pest' | 'schemes';

function Shell() {
  const { lang, setLang, t } = useApp();
  const [page, setPage] = useState<Page>('home');

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0 });
  };

  const pages: Record<Page, JSX.Element> = {
    home: <HomePage navigate={navigate} />,
    assistant: <AssistantPage />,
    weather: <WeatherPage />,
    market: <MarketPage />,
    pest: <PestPage />,
    schemes: <SchemesPage />,
  };

  return (
    <Layout page={page} navigate={navigate} lang={lang} setLang={setLang} t={t}>
      {pages[page]}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
