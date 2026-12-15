import Link from 'next/link';
import { APP_NAME, CONTACT_EMAIL } from '@/lib/config';

const T = ({ children }) => <span className="todo">{children}</span>;
const Mail = () => <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>;

export const metadata = { title: 'Politique de confidentialité' };

export default function Confidentialite() {
  return (
    <div className="legal">
      <h1>Politique de confidentialité</h1>
      <p>Dernière mise à jour : 15 décembre 2026.</p>
      <h2>Responsable du traitement</h2>
      <p>{APP_NAME}, édité par Quentin Plan, entrepreneur individuel. Contact : <Mail />.</p>
      <h2>Données collectées et finalités</h2>
      <ul>
        <li>Identité et compte : prénom, adresse email, mot de passe chiffré ou identifiant Google. Finalité : créer et gérer ton compte. Base légale : exécution du contrat.</li>
        <li>Réponses au questionnaire (niveau, thèmes, temps disponible, objectif, matériel). Finalité : personnaliser ton plan. Base légale : ton consentement.</li>
        <li>Données d’utilisation de l’outil (marques suivies, avancement, variantes créées). Finalité : faire fonctionner le service et vérifier les conditions de remboursement. Base légale : exécution du contrat.</li>
        <li>Données de paiement : traitées par Whop. {APP_NAME} reçoit uniquement l’email, le plan acheté, le montant et le statut du paiement.</li>
        <li>Obligations légales : conservation des justificatifs comptables et de facturation.</li>
      </ul>
      <h2>Durée de conservation</h2>
      <p>Les données du compte sont conservées pendant la durée de l’abonnement, puis au plus 24 mois après ta dernière activité. Les justificatifs comptables sont conservés 10 ans.</p>
      <h2>Destinataires et sous-traitants</h2>
      <p>Vercel (hébergement), Supabase (base de données et comptes), Whop (paiement). Tes données ne sont pas vendues. Certains sous-traitants peuvent être situés hors de l’Union européenne, avec des garanties appropriées (clauses contractuelles types).</p>
      <h2>Tes droits</h2>
      <p>Tu peux demander l’accès, la rectification, l’effacement, la limitation ou la portabilité de tes données, ou retirer ton consentement, à tout moment en écrivant à <Mail />. Tu peux aussi saisir la CNIL (www.cnil.fr).</p>
      <h2>Cookies et stockage local</h2>
      <p>Le site utilise le stockage local de ton navigateur pour mémoriser ta progression et tes préférences. Aucun cookie publicitaire n’est utilisé.</p>
      <h2>Contacts de marques</h2>
      <p>Les contacts de marques proposés dans l’outil sont des contacts professionnels issus de sources publiques. Une marque peut demander leur retrait en écrivant à <Mail />.</p>
      <p>Voir aussi : <Link href="/cgv">Conditions générales de vente</Link>.</p>
    </div>
  );
}
