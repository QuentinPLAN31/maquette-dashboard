'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAME } from '@/lib/config';
import { LANGS } from '@/lib/i18n';
import BrandLogo from './BrandLogo';
import { useLang } from './LangProvider';

export const Logo = () => (
  <Link href="/" className="logo" aria-label={APP_NAME}><BrandLogo height={30} /></Link>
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
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const over = home && !scrolled;
  return (
    <header className={'s-head' + (home ? ' dark' : '') + (scrolled ? ' scrolled' : '')}>
      <div className="s-in">
        <Logo />
        <nav className="s-nav">
          <Link href="/connexion" className="s-space"><span className="s-space-t">{t.space}</span><svg className="s-space-i" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.200-4 4.200-6 8-6s6.800 2 8 6" /></svg></Link>
          <LangPicker />
        </nav>
        <Link href="/onboarding" className={'btn sm s-cta' + (over ? ' white' : '')}>{t.cta}</Link>
        <Link href="/connexion" className={'btn sm s-login' + (over ? ' white' : '')}>{t.login}</Link>
      </div>
    </header>
  );
}
