import Link from 'next/link';
import { APP_NAME } from '@/lib/config';

export default function SiteFooter() {
  return (
    <footer className="s-foot">
      <div className="s-in">
        <span>© {new Date().getFullYear()} {APP_NAME}</span>
        <span className="s-links"><Link href="/mentions-legales">Mentions légales</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/accueil">Voir la démo</Link></span>
      </div>
    </footer>
  );
}
