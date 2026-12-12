import Link from 'next/link';

export const metadata = { title: 'Compte créé' };

export default function Merci() {
  return (
    <div className="legal" style={{ textAlign: 'center' }}>
      <h1>Ton compte est créé.</h1>
      <p>Ton plan est enregistré. Le tarif t’est indiqué avant tout paiement.</p>
      <p>Tu peux ouvrir ton espace et commencer à explorer les marques.</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
        <Link href="/marques" className="btn">Ouvrir mon espace</Link>
        <Link href="/" className="btn ghost">Retour à l’accueil</Link>
      </div>
    </div>
  );
}
