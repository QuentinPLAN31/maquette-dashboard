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
      <h2>1. Pourquoi le délai légal de 14 jours ne s’applique pas</h2>
      <p>{APP_NAME} est un service numérique fourni immédiatement : dès que ton paiement est validé, ton accès à la banque de marques, au studio et aux outils est ouvert, sans attente ni livraison. Le Code de la consommation prévoit que le droit de rétractation de 14 jours ne s’applique pas à un service numérique dont l’exécution commence avec ton accord avant la fin de ce délai (articles L221-25 et L221-28). En cochant la case d’acceptation des <Link href="/cgv">CGV</Link> avant de payer, tu demandes cette exécution immédiate et tu renonces au délai légal. En échange, tu bénéficies de la garantie ci-dessous.</p>

      <h2>2. La garantie de remboursement de 48 heures : comment ça marche</h2>
      <p>Tu peux demander le remboursement jusqu’à 48 heures après ton achat, si les trois conditions suivantes sont réunies :</p>
      <ol>
        <li><b>Application de la méthode.</b> Tu as créé au total 5 × 5 × 5 × 5 variantes de vidéo, soit 625 variantes, pour une ou plusieurs entreprises.</li>
        <li><b>Entreprise référencée.</b> L’entreprise concernée est bien répertoriée dans ton dashboard {APP_NAME}.</li>
        <li><b>Demande écrite.</b> Tu envoies ta demande par email à <Mail />, depuis l’adresse de ton compte, avant la fin des 48 heures.</li>
      </ol>
      <h2>3. Ce qui se passe ensuite</h2>
      <p>Nous vérifions les conditions dans ton espace. Si elles sont remplies, le remboursement est effectué sur le moyen de paiement utilisé, via Whop, dans un délai de <T>[délai, par exemple 14 jours]</T>, et ton accès est désactivé. Si elles ne sont pas remplies, nous t’expliquons pourquoi par email.</p>
      <p>Cette garantie ne limite pas les droits que la loi te reconnaît par ailleurs, notamment en cas de service non conforme.</p>
      <h2>Contact</h2>
      <p><Mail /></p>
    </main>
  );
}
