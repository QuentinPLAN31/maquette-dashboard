'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAME } from '@/lib/config';

const I = {
  home: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  brands: <g><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></g>,
  track: <g><path d="M5 5v14M12 5v9M19 5v5" /></g>,
  studio: <g><rect x="3" y="6" width="13" height="12" rx="3" /><path d="M16 10.500l5-3v9l-5-3" /></g>,
  results: <path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" />,
  collect: <g><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.200-4.200" /></g>,
  settings: <g><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100" /></g>,
};
const LINKS = [['/accueil', 'Accueil', 'home'], ['/marques', 'Marques', 'brands'], ['/pipeline', 'Suivi', 'track'], ['/studio', 'Studio', 'studio'], ['/resultats', 'Résultats', 'results'], ['/collecte', 'Collecte', 'collect'], ['/reglages', 'Réglages', 'settings']];

export default function Nav() {
  const path = usePathname();
  return (
    <aside className="side">
      <Link href="/accueil" className="side-logo"><svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#fff" /><path d="M43.500 24A14 14 0 1 0 43.500 40" fill="none" stroke="#1d3fd6" strokeWidth="7" strokeLinecap="round" /><circle cx="47.500" cy="32" r="4.500" fill="var(--accent2)" /></svg><span>{APP_NAME}</span></Link>
      <nav>
        {LINKS.map(([h, l, ic]) => (
          <Link key={h} href={h} className={path === h ? 'on' : ''}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[ic]}</svg>
            <span>{l}</span>
          </Link>
        ))}
      </nav>
      <Link href="/" className="side-back">← Retour au site</Link>
    </aside>
  );
}
