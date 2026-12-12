export const APP_NAME = 'NomProvisoire';

// Note d'avis sous le bouton de la landing. Elle se règle dans Vercel (Settings > Environment Variables),
// donc elle survit aux mises à jour par zip. Variables : NEXT_PUBLIC_RATING_SCORE (ex. 4.8) et
// NEXT_PUBLIC_RATING_LABEL (ex. 126 avis sur Trustpilot). Sans NEXT_PUBLIC_RATING_SCORE, la ligne reste cachée.
export const RATING = process.env.NEXT_PUBLIC_RATING_SCORE
  ? { score: process.env.NEXT_PUBLIC_RATING_SCORE, label: process.env.NEXT_PUBLIC_RATING_LABEL || '' }
  : null;
