import Link from 'next/link';
import { APP_NAME, CONTACT_EMAIL } from '@/lib/config';

const T = ({ children }) => <span className="todo">{children}</span>;
const Mail = () => <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>;

export const metadata = { title: 'Conditions de remboursement' };

export default function Remboursement() {
  return (
    <main className="legal">
      <h1>Conditions de remboursement</h1>
      <p>Dernière mise à jour : 15 décembre 2026.</p>
      <h2>Garantie de 48 heures, sous conditions</h2>
      <p>Tu peux demander le remboursement de ton paiement jusqu’à 48 heures après ton achat, si les trois conditions suivantes sont réunies :</p>
      <ol>
        <li><b>Application de la méthode.</b> Tu as créé au total 5 × 5 × 5 × 5 variantes de vidéo, soit 625 variantes, pour une ou plusieurs entreprises.</li>
        <li><b>Entreprise référencée.</b> L’entreprise concernée est bien répertoriée dans ton dashboard {APP_NAME}.</li>
        <li><b>Demande écrite.</b> Tu envoies ta demande de remboursement par email à <Mail />, depuis l’adresse de ton compte, avant la fin des 48 heures.</li>
      </ol>
      <h2>Comment ça se passe</h2>
      <p>Nous vérifions les conditions dans ton espace. Si elles sont remplies, le remboursement est effectué sur le moyen de paiement utilisé, via Whop, dans un délai de <T>[délai, par exemple 14 jours]</T>. Ton accès est alors désactivé.</p>
      <h2>Ton droit légal</h2>
      <p>Si tu es consommateur, tu disposes d’un droit de rétractation de 14 jours pour les achats à distance. Pour un contenu ou un service numérique dont l’exécution commence avant la fin de ce délai, tu y renonces expressément en cochant la case d’acceptation des conditions avant le paiement, comme indiqué dans les <Link href="/cgv">conditions générales de vente</Link>. La garantie ci-dessus s’applique dans tous les cas, sans réduire les droits qui te sont reconnus par la loi.</p>
      <h2>Contact</h2>
      <p><Mail /></p>
    </main>
  );
}
