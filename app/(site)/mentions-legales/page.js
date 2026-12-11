import { APP_NAME } from '@/lib/config';

export const metadata = { title: 'Mentions légales' };
const T = ({ children }) => <span className="todo">{children}</span>;

export default function Mentions() {
  return (
    <div className="legal">
      <h1>Mentions légales</h1>
      <h2>Éditeur du site</h2>
      <p>{APP_NAME}, édité par <T>[Prénom Nom ou raison sociale]</T>, <T>[statut : auto-entrepreneur, SAS…]</T>, <T>[adresse]</T>, SIRET <T>[numéro]</T>. Contact : <T>[email]</T>.</p>
      <h2>Directeur de la publication</h2>
      <p><T>[Prénom Nom]</T></p>
      <h2>Hébergement</h2>
      <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les textes, images et éléments du site sont protégés. Toute reproduction sans accord préalable est interdite.</p>
      <p className="small" style={{ fontSize: 13 }}>Les zones surlignées sont à compléter avant la mise en ligne.</p>
    </div>
  );
}
