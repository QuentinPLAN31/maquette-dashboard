// Avis affichés sur la landing et la page d'offres.
//
// COMMENT MODIFIER : change simplement le texte entre guillemets (name, text), la note (stars, de 1 à 5) et la photo.
// Photos disponibles dans public/avatars : hugo.jpg, antoine.jpg, alex.jpg (ou ajoutes-en d'autres).
// example: true affiche un badge « Exemple » en ligne (pas en local). Supprime cette propriété quand l'avis est réel.
// Pour ajouter un avis : copie une ligne { ... }, et colle-la dans la liste avec une virgule à la fin.
export const TESTIMONIALS = [
  { name: 'Alex_tns', text: 'Super facile à utiliser, le contenu est rapide à créer.', stars: 5, photo: '/avatars/alex.jpg' },
  { name: 'Prénom B', text: 'Je ne savais pas par où commencer. La liste de marques et les messages prêts à envoyer m’ont débloqué.', stars: 5, example: true },
  { name: 'Prénom C', text: 'Simple à prendre en main, même quand on n’a jamais fait de vidéo face caméra.', stars: 5, example: true },
];
