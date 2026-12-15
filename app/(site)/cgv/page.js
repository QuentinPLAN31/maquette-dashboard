import Link from 'next/link';
import { APP_NAME, CONTACT_EMAIL } from '@/lib/config';

const T = ({ children }) => <span className="todo">{children}</span>;
const Mail = () => <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>;

export const metadata = { title: 'Conditions générales de vente' };

export default function CGV() {
  return (
    <div className="legal">
      <h1>Conditions générales de vente</h1>
      <p>Dernière mise à jour : 15 décembre 2026.</p>

      <h2>1. Éditeur et objet</h2>
      <p>Les présentes conditions régissent la vente de l’accès à {APP_NAME} (www.look-pay.com), proposé par Quentin Plan, entrepreneur individuel (micro-entreprise), <T>[adresse]</T>, SIRET <T>[numéro]</T>, contact : <Mail />.</p>
      <p>{APP_NAME} est un outil en ligne qui aide les créateurs à repérer des marques qui rémunèrent des créateurs, à tourner du contenu face caméra et à suivre leurs échanges et leurs résultats. {APP_NAME} n’est pas un intermédiaire : aucune commission n’est prélevée sur ce que tu gagnes, et aucun revenu n’est garanti.</p>

      <h2>2. Offres et prix</h2>
      <p>Les offres en vigueur sont affichées avant le paiement : abonnement 1 mois, abonnement 3 mois (renouvelé tous les 3 mois) et accès à vie. Les prix sont indiqués en euros, toutes taxes comprises. Le prix applicable est celui affiché au moment de la commande. Tout code promotionnel est valable selon ses conditions.</p>

      <h2>3. Commande et paiement</h2>
      <p>La commande est conclue à la validation du paiement. Le paiement est traité par Whop, qui agit en qualité de marchand officiel et de prestataire de paiement. Les abonnements sont reconduits automatiquement à chaque échéance jusqu’à leur résiliation. L’accès à vie est un paiement unique, pour la durée d’exploitation du service.</p>

      <h2>4. Accès au service</h2>
      <p>L’accès est ouvert dès la confirmation du paiement, sur le compte créé avec l’adresse email utilisée pour l’achat. Tu es responsable de la confidentialité de tes identifiants. L’accès est personnel et ne peut pas être cédé ou partagé.</p>

      <h2>5. Résiliation</h2>
      <p>Tu peux résilier ton abonnement à tout moment ; la résiliation prend effet à la fin de la période déjà payée, sans remboursement du reste de la période en dehors des cas prévus ci-dessous.</p>

      <h2>6. Garantie de remboursement de 48 heures</h2>
      <p>Tu peux demander le remboursement jusqu’à 48 heures après ton achat si : (a) tu as appliqué la méthode, c’est-à-dire créé au total 5 × 5 × 5 × 5 variantes de vidéo pour une ou plusieurs entreprises, (b) l’entreprise concernée est répertoriée dans ton dashboard, et (c) tu envoies ta demande par email à <Mail /> depuis l’adresse de ton compte. Le détail figure dans la page <Link href="/remboursement">Conditions de remboursement</Link>.</p>

      <h2>7. Droit de rétractation (consommateurs)</h2>
      <p>Si tu es consommateur, tu disposes d’un délai de 14 jours à compter de la commande pour te rétracter, sans motif. En demandant l’accès immédiat au service, tu reconnais que son exécution commence avant la fin de ce délai. En cochant la case « J’accepte les CGV, avec accès immédiat et un droit de rétractation limité à 48 heures » avant le paiement, tu demandes expressément l’accès immédiat au service, tu reconnais qu’il est pleinement exécuté dès l’achat et tu renonces au délai légal de rétractation de 14 jours (article L221-28 du Code de la consommation). Ton droit de rétractation est alors limité à 48 heures à compter de l’achat, sous les conditions de la garantie de remboursement décrite à l’article 6. Cette case est obligatoire pour pouvoir payer.</p>

      <h2>8. Propriété intellectuelle et licence d’usage</h2>
      <p>{APP_NAME}, son contenu, ses outils et sa méthode sont protégés. Ton achat te donne un droit d’usage personnel, non exclusif et non transférable. Les vidéos que tu produis t’appartiennent.</p>

      <h2>9. Responsabilité</h2>
      <p>{APP_NAME} fournit des outils et des informations sur des marques, issus de sources publiques, sans garantie de réponse, de contrat ou de revenu. Les résultats dépendent de ton travail et de décisions de tiers. La responsabilité de l’éditeur est limitée aux dommages directs et ne peut excéder le prix payé. Ces limites ne s’appliquent pas là où la loi l’interdit.</p>

      <h2>10. Données personnelles</h2>
      <p>Le traitement de tes données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.</p>

      <h2>11. Médiation et litiges</h2>
      <p>En cas de litige, écris d’abord à <Mail />. Si tu es consommateur, tu peux recourir gratuitement à un médiateur de la consommation : <T>[nom et coordonnées du médiateur à compléter]</T>. Tu peux aussi utiliser la plateforme européenne de règlement en ligne des litiges : ec.europa.eu/consumers/odr. Les présentes conditions sont soumises au droit français ; à défaut d’accord amiable, les tribunaux français sont compétents, sous réserve des règles protégeant les consommateurs.</p>

      <h2>12. Modification</h2>
      <p>Les conditions applicables sont celles en vigueur à la date de la commande. L’éditeur peut les modifier pour l’avenir.</p>
      <p style={{ fontSize: 13 }}>Les zones surlignées sont à compléter avant la mise en ligne. Ces textes sont un modèle de travail : fais-les relire par un juriste avant le lancement.</p>
    </div>
  );
}
