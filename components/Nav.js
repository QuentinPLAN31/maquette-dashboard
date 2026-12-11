'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAME } from '@/lib/config';

const LINKS = [['/accueil', 'Accueil'], ['/marques', 'Marques'], ['/pipeline', 'Suivi'], ['/studio', 'Studio'], ['/resultats', 'Résultats'], ['/collecte', 'Collecte'], ['/reglages', 'Réglages']];

export default function Nav() {
  const path = usePathname();
  return (
    <>
      <div className="banner">Démo : toutes les données sont fictives, rien n’est envoyé. <Link href="/" style={{ fontWeight: 700 }}>Retour au site</Link></div>
      <header className="top">
        <Link href="/accueil" className="logo"><svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)" /><path d="M43.5 24A14 14 0 1 0 43.5 40" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><circle cx="47.5" cy="32" r="4.5" fill="var(--accent2)" /></svg>{APP_NAME}</Link>
        <nav>{LINKS.map(([h, l]) => <Link key={h} href={h} className={path === h ? 'on' : ''}>{l}</Link>)}</nav>
      </header>
    </>
  );
}
