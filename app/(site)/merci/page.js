import Link from 'next/link';

export const metadata = { title: 'Tu es sur la liste' };

export default function Merci() {
  return (
    <div className="legal" style={{ textAlign: 'center' }}>
      <h1>C’est noté, tu es sur la liste.</h1>
      <p>On te prévient par email dès que ton accès est ouvert, avec le tarif avant toute demande de paiement.</p>
      <p>En attendant, tu peux voir à quoi ressemble l’outil. C’est une démo : toutes les données sont fictives et rien n’est envoyé.</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
        <Link href="/marques" className="btn">Voir la démo</Link>
        <Link href="/" className="btn ghost">Retour à l’accueil</Link>
      </div>
    </div>
  );
}
