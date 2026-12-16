import AccountForm from '@/components/AccountForm';

export const metadata = { title: 'Crée ton accès' };

export default function CreerCompte() {
  return (
    <div className="legal" style={{ textAlign: 'center' }}>
      <h1>Crée ton accès</h1>
      <p>Choisis un mot de passe pour ouvrir ton espace LookPay. Utilise l’email de ton paiement.</p>
      <AccountForm />
    </div>
  );
}
