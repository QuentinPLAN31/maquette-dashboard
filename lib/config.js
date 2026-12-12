export const APP_NAME = 'NomProvisoire';

// Note d'avis sous le bouton de la landing, réglée dans Vercel (Settings > Environment Variables).
// NEXT_PUBLIC_RATING_SCORE (ex. 4.9), NEXT_PUBLIC_RATING_COUNT (ex. 126), NEXT_PUBLIC_RATING_SOURCE (ex. Trustpilot),
// NEXT_PUBLIC_RATING_VERIFIED=1 pour afficher le badge "vérifié". Sans SCORE, la ligne reste cachée.
// Le texte (« avis sur », « reviews on »…) suit la langue choisie.
export const RATING = process.env.NEXT_PUBLIC_RATING_SCORE
  ? {
      score: process.env.NEXT_PUBLIC_RATING_SCORE,
      count: process.env.NEXT_PUBLIC_RATING_COUNT || '',
      source: process.env.NEXT_PUBLIC_RATING_SOURCE || '',
      verified: process.env.NEXT_PUBLIC_RATING_VERIFIED === '1',
    }
  : null;

// Offres affichées à la fin du questionnaire. PRIX PROVISOIRES : à remplacer par les tiens.
// Liens de paiement (Stripe Payment Links, Whop…) à mettre dans Vercel : NEXT_PUBLIC_CHECKOUT_M1, NEXT_PUBLIC_CHECKOUT_M3, NEXT_PUBLIC_CHECKOUT_LIFE.
// Sans lien, le bouton de paiement indique que le paiement n'est pas encore branché.
export const PLANS = [
  { id: 'm1', name: '1 mois', price: 36, days: 30, unit: 'par mois', link: process.env.NEXT_PUBLIC_CHECKOUT_M1 || '' },
  { id: 'm3', name: '3 mois', price: 81, days: 90, unit: 'tous les 3 mois', best: true, link: process.env.NEXT_PUBLIC_CHECKOUT_M3 || '' },
  { id: 'life', name: 'À vie', price: 299, days: 0, unit: 'une seule fois', link: process.env.NEXT_PUBLIC_CHECKOUT_LIFE || '' },
];
export const PLAN_PERKS = ['Banque de marques classées par besoin de contenu', 'Studio de tournage avec prompteur et variantes', 'Suivi de tes échanges et de tes accords'];

// Offre -40 % sur l'accès à vie, proposée en popup dans l'espace après 10 jours. Crée un lien de paiement à 179 € (NEXT_PUBLIC_CHECKOUT_LIFE_PROMO).
export const LIFETIME = { price: 299, promo: 179, promoLink: process.env.NEXT_PUBLIC_CHECKOUT_LIFE_PROMO || '' };

// Nombre de créateurs inscrits, à afficher près du bouton principal. Mets le vrai chiffre dans Vercel : NEXT_PUBLIC_USERS_COUNT (ex. 250). Sans lui, rien ne s'affiche.
export const USERS_COUNT = process.env.NEXT_PUBLIC_USERS_COUNT || '';
