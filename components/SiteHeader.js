'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAME } from '@/lib/config';
import { LANGS } from '@/lib/i18n';
import { useLang } from './LangProvider';

export const Logo = () => (
  <Link href="/" className="logo"><svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)" /><path d="M43.5 24A14 14 0 1 0 43.5 40" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><circle cx="47.5" cy="32" r="4.5" fill="var(--accent2)" /></svg><span className="logo-t">{APP_NAME}</span></Link>
);

function LangPicker() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const f = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f);
  }, []);
  const cur = LANGS.find(l => l.code === lang) || LANGS[1];
  return (
    <div className="lang" ref={ref}>
      <button type="button" className="lang-b" onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label="Language">
        <span className="fl">{cur.flag}</span><span className="lc">{cur.code.toUpperCase()}</span><span className="car">▾</span>
      </button>
      {open && (
        <ul className="lang-m" role="listbox">
          {LANGS.map(l => (
            <li key={l.code}><button type="button" role="option" aria-selected={l.code === lang} onClick={() => { setLang(l.code); setOpen(false); }}><span className="fl">{l.flag}</span>{l.name}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const home = usePathname() === '/';
  const { t } = useLang();
  return (
    <header className={'s-head' + (home ? ' dark' : '')}>
      <div className="s-in">
        <Logo />
        <nav className="s-nav">
          <Link href="/connexion">{t.space}</Link>
          <LangPicker />
        </nav>
        <Link href="/onboarding" className={'btn sm' + (home ? ' white' : '')}>{t.cta}</Link>
      </div>
    </header>
  );
}
