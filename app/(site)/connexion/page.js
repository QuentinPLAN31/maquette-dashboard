'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useLang } from '@/components/LangProvider';

export default function Connexion() {
  const { t } = useLang();
  const [shown, setShown] = useState(false);
  const submit = e => { e.preventDefault(); setShown(true); };
  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>{t.lt}</h1>
        <p className="auth-sub">{t.ls}</p>
        <button type="button" className="g-btn" onClick={submit}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3.1-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.100 0 24s.9 7.600 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.5 0 11.900-2.100 15.900-5.800l-7.500-5.800c-2.100 1.400-4.800 2.300-8.400 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg>
          {t.google}
        </button>
        <div className="auth-or"><span>{t.or}</span></div>
        <form onSubmit={submit} noValidate>
          <label>{t.email}<input type="email" autoComplete="email" required /></label>
          <label>{t.pw}<input type="password" autoComplete="current-password" required /></label>
          <button className="btn big full" type="submit">{t.login}</button>
        </form>
        {shown && <p className="auth-note" role="status">{t.notice}</p>}
        <div className="auth-no">
          <span>{t.nop}</span> <Link href="/onboarding">{t.mk} →</Link>
        </div>
      </div>
    </main>
  );
}
