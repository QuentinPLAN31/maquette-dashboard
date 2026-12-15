import Link from 'next/link';
import { APP_NAME, CONTACT_EMAIL } from '@/lib/config';
import BrandLogo from './BrandLogo';

export default function SiteFooter() {
  return (
    <footer className="s-foot">
      <div className="s-in">
        <span className="s-brand"><span style={{ color: 'var(--text)' }}><BrandLogo height={24} /></span><span>© {new Date().getFullYear()} {APP_NAME}</span></span>
        <span className="s-links"><Link href="/cgv">CGV</Link><Link href="/remboursement">Remboursement</Link><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link><a href={'mailto:' + CONTACT_EMAIL}>Contact</a><Link href="/accueil">Mon espace</Link></span>
      </div>
    </footer>
  );
}
