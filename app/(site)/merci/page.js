import Link from 'next/link';

export const metadata = { title: 'Paiement confirmé' };

export default function Merci() {
  return (
    <div className="legal" style={{ textAlign: 'center' }}>
      <h1>Merci, c’est confirmé.</h1>
      <p>Ton paiement est bien enregistré. Remboursement possible sous 48 h, selon les conditions de remboursement.</p>
      <p>Ouvre ton espace : on te montre l’essentiel en moins d’une minute.</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
        <Link href="/accueil" className="btn">Ouvrir mon espace</Link>
        <Link href="/" className="btn ghost">Retour à l’accueil</Link>
      </div>
    </div>
  );
}
