import { APP_NAME } from '@/lib/config';

export const metadata = { title: 'Confidentialité' };
const T = ({ children }) => <span className="todo">{children}</span>;

export default function Confidentialite() {
  return (
    <div className="legal">
      <h1>Politique de confidentialité</h1>
      <h2>Qui est responsable de tes données ?</h2>
      <p>{APP_NAME}, <T>[nom de l’éditeur]</T>. Contact : <T>[email]</T>.</p>
      <h2>Quelles données, pourquoi ?</h2>
      <p>Ton prénom, ton email et tes réponses au questionnaire (niveau, thèmes, temps disponible, objectif, matériel). Elles servent à préparer ton plan et à créer ton compte et t’informer de l’évolution du service. Base légale : ton consentement.</p>
      <h2>Combien de temps ?</h2>
      <p>Jusqu’à ton désabonnement, et au plus <T>[durée, par exemple 24 mois]</T> sans activité.</p>
      <h2>Tes droits</h2>
      <p>Tu peux demander l’accès, la rectification ou la suppression de tes données, ou retirer ton consentement, en écrivant à <T>[email]</T>. Tu peux aussi saisir la CNIL.</p>
      <h2>Hébergement et sous-traitants</h2>
      <p>Site hébergé par Vercel, données stockées chez Supabase. <T>[à vérifier : région de stockage]</T></p>
      <h2>Contacts de marques</h2>
      <p>Les contacts de marques proposés dans l’outil sont des contacts professionnels issus de sources publiques. Une marque peut demander son retrait en écrivant à <T>[email]</T>.</p>
      <p className="small" style={{ fontSize: 13 }}>Les zones surlignées sont à compléter avant la mise en ligne.</p>
    </div>
  );
}
