'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { DICT } from '@/lib/i18n';

const Ctx = createContext({ lang: 'fr', setLang: () => {}, t: DICT.fr });
export const useLang = () => useContext(Ctx);

export default function LangProvider({ children }) {
  const [lang, setL] = useState('fr');
  useEffect(() => {
    try {
      const s = localStorage.getItem('lang');
      if (s && DICT[s]) setL(s);
      else { const n = (navigator.language || 'fr').slice(0, 2); if (DICT[n]) setL(n); }
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = c => { setL(c); try { localStorage.setItem('lang', c); } catch {} };
  return <Ctx.Provider value={{ lang, setLang, t: DICT[lang] }}>{children}</Ctx.Provider>;
}
