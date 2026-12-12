export const metadata = { title: 'Conditions de remboursement' };

export default function Remboursement() {
  return (
    <main className="legal">
      <h1>Conditions de remboursement</h1>
      <p><span className="todo">À valider par toi avant mise en ligne</span> : ce texte est un modèle.</p>
      <h2>Remboursement sous 48 h</h2>
      <p>À l’ouverture des abonnements, tu peux demander le remboursement de ton paiement dans les 48 heures qui suivent. Il suffit d’écrire à <span className="todo">adresse e-mail de contact</span>, sans justification. Le remboursement est effectué sur le moyen de paiement utilisé, sous <span className="todo">délai à préciser</span> jours.</p>
      <h2>Ton droit légal</h2>
      <p>Ces 48 heures s’ajoutent à tes droits légaux de consommateur : elles ne les réduisent pas. <span className="todo">À faire relire (droit de rétractation de 14 jours pour la vente à distance, et son régime pour les contenus numériques).</span></p>
      <h2>Tarif</h2>
      <p>Le tarif de l’abonnement t’est indiqué avant toute demande de paiement.</p>
    </main>
  );
}
