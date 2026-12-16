import Link from 'next/link';
import AccountForm from '@/components/AccountForm';

export const metadata = { title: 'Paiement confirmé' };

export default function Merci() {
  return (
    <div className="legal" style={{ textAlign: 'center' }}>
      <h1>Merci, c’est confirmé.</h1>
      <p>Ton paiement est bien enregistré. Remboursement possible sous 48 h, selon les conditions de remboursement.</p>
      <p><b>Dernière étape :</b> choisis un mot de passe pour ouvrir ton espace.</p>
      <AccountForm />
      <p style={{ marginTop: 18 }}><Link href="/" className="muted">Retour à l’accueil</Link></p>
    </div>
  );
}
