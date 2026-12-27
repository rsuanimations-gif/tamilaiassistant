import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { strings, type Lang, type Strings } from '../lib/i18n';
import { getDeviceId } from '../lib/device';
import { supabase } from '../lib/supabaseClient';

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Strings;
  deviceId: string;
  location: { lat: number; lon: number; place: string } | null;
  setLocation: (loc: { lat: number; lon: number; place: string } | null) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ta');
  const [location, setLocationState] = useState<AppState['location']>(null);
  const deviceId = getDeviceId();

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('user_preferences')
        .select('language, location_name, latitude, longitude')
        .eq('device_id', deviceId)
        .maybeSingle();
      if (data) {
        if (data.language === 'ta' || data.language === 'en') setLangState(data.language);
        if (data.location_name && data.latitude != null && data.longitude != null) {
          setLocationState({
            lat: data.latitude,
            lon: data.longitude,
            place: data.location_name,
          });
        }
      } else {
        await supabase
          .from('user_preferences')
          .insert({ device_id: deviceId, language: 'ta' });
      }
    })();
  }, [deviceId]);

  const setLang = (l: Lang) => {
    setLangState(l);
    supabase
      .from('user_preferences')
      .update({ language: l, updated_at: new Date().toISOString() })
      .eq('device_id', deviceId)
      .then(() => {}, () => {});
  };

  const setLocation = (loc: AppState['location']) => {
    setLocationState(loc);
    if (loc) {
      supabase
        .from('user_preferences')
        .update({
          location_name: loc.place,
          latitude: loc.lat,
          longitude: loc.lon,
          updated_at: new Date().toISOString(),
        })
        .eq('device_id', deviceId)
        .then(() => {}, () => {});
    }
  };

  return (
    <AppContext.Provider
      value={{ lang, setLang, t: strings[lang], deviceId, location, setLocation }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
