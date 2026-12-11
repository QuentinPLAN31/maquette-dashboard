'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAME } from '@/lib/config';

export const Logo = () => (
  <Link href="/" className="logo"><svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)" /><path d="M43.5 24A14 14 0 1 0 43.5 40" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><circle cx="47.5" cy="32" r="4.5" fill="var(--accent2)" /></svg>{APP_NAME}</Link>
);

export default function SiteHeader() {
  const home = usePathname() === '/';
  return (
    <header className={'s-head' + (home ? ' dark' : '')}>
      <div className="s-in">
        <Logo />
        <nav className="s-nav">
          <a href="/#questions">Questions</a>
          <Link href="/accueil">Démo</Link>
        </nav>
        <Link href="/onboarding" className={'btn sm' + (home ? ' white' : '')}>Créer mon plan →</Link>
      </div>
    </header>
  );
}
