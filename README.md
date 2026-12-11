# Maquette du dashboard

Prototype cliquable (données fictives, rien n'est envoyé nulle part) pour tester le concept :
trouver des marques, les contacter, tourner une session guidée de clips, générer des variantes, suivre les résultats.

## Lancer en local
```
npm install
npm run dev
```
Puis ouvre http://localhost:3000. Les modifications (statuts, clips filmés) sont gardées dans le navigateur ; le bouton « Réinitialiser » de la page Réglages remet tout à zéro.

## Déployer
Importe le dépôt dans Vercel (aucune variable d'environnement nécessaire).

## Pages
- `/` Accueil : premiers pas et chiffres
- `/marques` Liste de marques à contacter
- `/pipeline` Suivi des marques par étape
- `/studio` Plan de tournage (avec une vidéo d’exemple par partie : voir `public/examples/`), prompteur, génération des variantes
- `/resultats` Performances par vidéo et par accroche
- `/reglages` Profil et connexion email

## Mise en ligne (liste d'attente)
1. Supabase : exécuter `supabase-waitlist.sql` dans l'éditeur SQL.
2. Vercel > Settings > Environment Variables : `SUPABASE_URL` (https://xxxx.supabase.co) et `SUPABASE_SERVICE_KEY` (clé service_role, jamais dans le code).
3. Compléter les zones surlignées dans /mentions-legales et /confidentialite.
4. Nom du produit : `lib/config.js` (APP_NAME).
