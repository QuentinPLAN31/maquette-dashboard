import Link from 'next/link';
import { APP_NAME, CONTACT_EMAIL } from '@/lib/config';

const T = ({ children }) => <span className="todo">{children}</span>;
const Mail = () => <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>;

export const metadata = { title: 'Mentions légales' };

export default function Mentions() {
  return (
    <div className="legal">
      <h1>Mentions légales</h1>
      <p>Dernière mise à jour : 15 décembre 2026.</p>
      <h2>Éditeur du site</h2>
      <p>{APP_NAME} (www.look-pay.com) est édité par <b>Quentin Plan</b>, entrepreneur individuel sous le régime de la micro-entreprise.</p>
      <p>Adresse : <T>[adresse postale à compléter]</T><br />SIRET : <T>[numéro SIRET à compléter]</T><br />Email : <Mail /></p>
      <p>TVA non applicable, article 293 B du CGI. <T>[à confirmer avec ton comptable, car les paiements passent par Whop]</T></p>
      <h2>Directeur de la publication</h2>
      <p>Quentin Plan.</p>
      <h2>Hébergement</h2>
      <p>Site hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Données de comptes stockées chez Supabase.</p>
      <h2>Paiements</h2>
      <p>Les paiements sont traités et encaissés par Whop, qui agit en qualité de prestataire de paiement et de marchand officiel (merchant of record). Les informations de carte bancaire ne transitent jamais par {APP_NAME}.</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les textes, images, logos, marques et éléments du site sont protégés. Toute reproduction sans accord écrit préalable est interdite. Les noms et logos de marques tierces présentés sur le site appartiennent à leurs propriétaires et sont cités à titre d’exemple : aucun partenariat n’est sous-entendu.</p>
      <h2>Contact</h2>
      <p>Pour toute question, écris à <Mail />.</p>
      <p style={{ fontSize: 13 }}>Les zones surlignées sont à compléter avant la mise en ligne.</p>
    </div>
  );
}
