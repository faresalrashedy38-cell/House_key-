import { Fragment, createContext, useContext, useEffect, useState } from 'react';
import { setLang } from '../i18n';

const SettingsContext = createContext(null);
const read = (k, fallback) => { try { return localStorage.getItem(k) || fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

function initialTheme() {
  const saved = read('aqarai.theme', null);
  if (saved) return saved;
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch { return 'light'; }
}

// Language (en / ar) and theme (light / dark). Both are remembered in the browser.
export function SettingsProvider({ children }) {
  const [lang, setLangState] = useState(() => read('aqarai.lang', 'en'));
  const [theme, setTheme] = useState(initialTheme);
  setLang(lang); // before children render, so t() uses the right language

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    write('aqarai.lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    write('aqarai.theme', theme);
  }, [theme]);

  const value = {
    lang, theme,
    toggleLang: () => setLangState((l) => (l === 'ar' ? 'en' : 'ar')),
    toggleTheme: () => setTheme((m) => (m === 'dark' ? 'light' : 'dark')),
  };
  // Re-mount the page tree when the language changes so every t() re-runs.
  return <SettingsContext.Provider value={value}><Fragment key={lang}>{children}</Fragment></SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
