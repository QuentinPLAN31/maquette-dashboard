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
