export const APP_NAME = 'LookPay';
export const CONTACT_EMAIL = 'lookpay.suppor@gmail.com';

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
// Paiement intégré Whop : planId = identifiant du plan Whop (plan_...), modifiable dans Vercel avec
// NEXT_PUBLIC_WHOP_PLAN_M1, NEXT_PUBLIC_WHOP_PLAN_M3, NEXT_PUBLIC_WHOP_PLAN_LIFE, NEXT_PUBLIC_WHOP_PLAN_LIFE_PROMO.
// link = page de paiement Whop hébergée, proposée en secours si le paiement intégré ne s'affiche pas.
const whopLink = id => 'https://whop.com/checkout/' + id;
const ID_M1 = process.env.NEXT_PUBLIC_WHOP_PLAN_M1 || 'plan_fTAmdgeAZc1Fa';
const ID_M3 = process.env.NEXT_PUBLIC_WHOP_PLAN_M3 || 'plan_ttyeH5dczu09I';
const ID_LIFE = process.env.NEXT_PUBLIC_WHOP_PLAN_LIFE || 'plan_XbfDEmpHLKJyO';
const ID_PROMO = process.env.NEXT_PUBLIC_WHOP_PLAN_LIFE_PROMO || 'plan_qv2YClEKwfNBi';
export const PLANS = [
  { id: 'm1', name: '1 mois', price: 36, days: 30, unit: 'par mois', planId: ID_M1, link: whopLink(ID_M1) },
  { id: 'm3', name: '3 mois', price: 81, days: 90, unit: 'tous les 3 mois', best: true, planId: ID_M3, link: whopLink(ID_M3) },
  { id: 'life', name: 'À vie', price: 299, days: 0, unit: 'une seule fois', planId: ID_LIFE, link: whopLink(ID_LIFE) },
];
export const PLAN_PERKS = ['Banque de marques classées par besoin de contenu', 'Studio de tournage avec prompteur et variantes', 'Suivi de tes échanges et de tes accords'];

// Offre -40 % sur l'accès à vie, proposée en popup dans l'espace après 10 jours (plan Whop caché à 179 €).
export const LIFETIME = { price: 299, promo: 179, planId: ID_PROMO, promoLink: whopLink(ID_PROMO) };

// Nombre de créateurs inscrits, à afficher près du bouton principal. Mets le vrai chiffre dans Vercel : NEXT_PUBLIC_USERS_COUNT (ex. 250). Sans lui, rien ne s'affiche.
export const USERS_COUNT = process.env.NEXT_PUBLIC_USERS_COUNT || '';
