// Toutes les données de la maquette sont fictives.
export const STAGES = [
  ['new', 'À contacter'], ['contacted', 'Contactée'], ['replied', 'A répondu'], ['test', 'Vidéo test'], ['client', 'Client'],
];

// pain = problème (verbe à l'infinitif), goal = objectif (verbe à l'infinitif), offer = offre (groupe nominal avec article).
// Ces champs alimentent les textes du plan de tournage, il faut donc qu'ils soient bien tournés.
const B = (id, name, type, followers, ads, score, handle, pain, goal, offer) => ({ id, name, type, followers, ads, score, handle, pain, goal, offer, email: true, status: 'new' });
export const BRANDS = [
  B(1, 'Klaro', 'SaaS', 24800, 12, 92, '@klaro.app', 'perdre du temps sur la facturation', 'facturer un client en deux minutes', 'un essai gratuit de 14 jours'),
  B(2, 'Pixelor', 'SaaS', 61200, 9, 88, '@pixelor', 'courir après un designer pour chaque visuel', 'créer un visuel pro en quelques clics', 'le premier mois à 1 €'),
  B(3, 'Nomad Shoes', 'E-com', 18400, 21, 90, '@nomadshoes', 'avoir mal aux pieds après une journée debout', 'marcher toute la journée sans douleur', '15 % de réduction sur la première commande'),
  B(4, 'Taskwave', 'SaaS', 9700, 6, 74, '@taskwave.io', 'jongler entre dix outils différents', 'tout gérer au même endroit', 'un plan gratuit à vie'),
  B(5, 'Maison Verde', 'E-com', 42100, 17, 85, '@maisonverde', 'voir mourir ses plantes une à une', 'avoir des plantes qui restent belles', 'la livraison offerte'),
  B(6, 'Leadnest', 'SaaS', 15300, 8, 79, '@leadnest', 'chercher des clients à la main', 'recevoir des clients sans prospecter', 'une démo gratuite'),
  B(7, 'Glowbar', 'E-com', 88900, 26, 94, '@glowbar.fr', 'se battre avec une routine beauté interminable', 'avoir une peau nette en trois gestes', 'un kit découverte à 9 €'),
  B(8, 'Notiva', 'SaaS', 7200, 4, 66, '@notiva', 'perdre ses notes dans dix applications', 'retrouver n’importe quelle note en deux secondes', 'un essai gratuit'),
  B(9, 'Fitnook', 'E-com', 33500, 14, 81, '@fitnook', 'repousser le sport faute de salle', 'faire du sport chez soi sans matériel compliqué', 'un tapis offert dès 80 € d’achat'),
  B(10, 'Budgetly', 'SaaS', 28600, 11, 87, '@budgetly.app', 'ne jamais savoir où part son argent', 'suivre ses dépenses sans effort', '30 jours gratuits'),
  B(11, 'Carafe', 'E-com', 12900, 7, 70, '@carafe.paris', 'oublier de boire de l’eau', 'boire assez d’eau sans y penser', '10 % de réduction avec le code VIDEO'),
  B(12, 'Writeflow', 'SaaS', 52400, 15, 91, '@writeflow', 'rester bloqué devant une page blanche', 'écrire un article en dix minutes', '1 000 mots offerts'),
  B(13, 'Petalune', 'E-com', 21700, 10, 77, '@petalune', 'chercher un cadeau original à la dernière minute', 'offrir un cadeau qui fait vraiment plaisir', 'une carte personnalisée offerte'),
  B(14, 'Clipsy', 'SaaS', 11800, 5, 72, '@clipsy', 'passer des heures à monter une vidéo courte', 'monter une vidéo en cinq minutes', 'l’export gratuit'),
];

// Modèles de textes selon le type de marque. Le vrai produit les génère par IA à partir de la fiche de la marque.
const CTAS = [
  'Le lien est dans ma bio, il y a {offre}.',
  'Teste-le toi-même : tu as droit à {offre}. Lien en bio.',
  'Si tu veux essayer, profites-en : {offre}. Je te laisse le lien.',
];
export const TEMPLATES = {
  SaaS: {
    H: [
      'Tu en as marre de {pain} ?',
      'J’ai arrêté de {pain} grâce à un truc tout bête.',
      'Personne ne te dit comment arrêter de {pain}.',
      'Je teste {produit} pour toi, et franchement…',
      'Voilà comment j’ai réussi à {goal}.',
      '3 secondes pour comprendre comment {produit} t’aide à {goal}.',
    ],
    C: [
      'Avant, je passais mes journées à {pain}. Puis j’ai essayé {produit}. En quelques minutes, c’était réglé et je n’ai plus eu à y penser.',
      'Voilà comment ça marche : tu ouvres {produit}, tu fais l’essentiel en deux clics, et tu peux enfin {goal}.',
      'Je ne suis pas payé pour dire ça, mais {produit} m’a vraiment aidé à {goal}. Le plus surprenant, c’est à quel point c’est simple à prendre en main.',
    ],
    F: CTAS,
  },
  'E-com': {
    H: [
      'Tu en as marre de {pain} ?',
      'J’ai arrêté de {pain} depuis que j’ai découvert {produit}.',
      'Je viens de recevoir {produit}, et franchement…',
      'Je teste {produit} pour toi, sans filtre.',
      'Voilà comment j’ai réussi à {goal}.',
      'Ce que j’ai commandé chez {produit}, et ce que j’en pense vraiment.',
    ],
    C: [
      'Avant, je passais mon temps à {pain}. Puis j’ai commandé chez {produit}. Dès la première utilisation, la différence était évidente.',
      'Voilà ce que j’ai reçu : l’emballage est soigné, le produit est exactement comme sur les photos, et je peux enfin {goal}.',
      'Je ne suis pas payé pour dire ça, mais {produit} m’a vraiment aidé à {goal}. Et le rapport qualité-prix est franchement bon.',
    ],
    F: CTAS,
  },
};
// Idées supplémentaires proposées par « Suggérer une idée ».
export const EXTRA = {
  SaaS: {
    H: ['Attends, ne scrolle pas : ça va t’éviter de {pain}.', 'J’aurais aimé connaître {produit} bien plus tôt.', 'Le secret pour enfin {goal}, c’est ça.', 'Je pensais que {produit} était un gadget, j’avais tort.', 'Dis-moi si tu fais aussi cette erreur : {pain}.', 'Ce que {produit} a changé pour moi en une semaine.'],
    C: ['Le truc que j’aime le plus avec {produit}, c’est qu’il n’y a rien à configurer. Je l’ouvre, je fais ce que j’ai à faire, et c’est terminé.', 'Avant, je perdais du temps à cause de ça : {pain}. Avec {produit}, je règle ça pendant que je prends mon café.', 'Ce qui m’a convaincu, ce sont les résultats : en quelques jours, j’ai pu {goal}, sans changer mes habitudes.'],
    F: ['Si ça te parle, voilà le lien : tu as {offre}.', 'Je t’ai mis le lien en bio, avec {offre}.', 'Va voir par toi-même : {offre}. Tout est en bio.'],
  },
  'E-com': {
    H: ['Attends, ne scrolle pas : ça va t’éviter de {pain}.', 'J’aurais aimé connaître {produit} bien plus tôt.', 'Le secret pour enfin {goal}, c’est ça.', 'Je pensais que {produit} n’était qu’un effet de mode, j’avais tort.', 'Dis-moi si tu fais aussi cette erreur : {pain}.', 'Ce que {produit} a changé pour moi en une semaine.'],
    C: ['Le truc que j’aime le plus chez {produit}, c’est la qualité : on sent tout de suite que ce n’est pas du bas de gamme.', 'Avant, je galérais à cause de ça : {pain}. Avec {produit}, c’est réglé.', 'Ce qui m’a convaincu, ce sont les résultats : en quelques jours, j’ai pu {goal}.'],
    F: ['Si ça te parle, voilà le lien : tu as {offre}.', 'Je t’ai mis le lien en bio, avec {offre}.', 'Va voir par toi-même : {offre}. Tout est en bio.'],
  },
};
const vowel = w => /^[aeiouyàâäéèêëîïôöûüh]/i.test((w || '').trim());
export const fill = (t, b) => t
  .replace(/\bde \{(pain|goal)\}/g, (m, k) => (vowel(b[k]) ? 'd’' : 'de ') + (b[k] || '[' + (k === 'pain' ? 'problème' : 'objectif') + ']'))
  .replaceAll('{produit}', b.name || '[marque]').replaceAll('{pain}', b.pain || '[problème]').replaceAll('{goal}', b.goal || '[objectif]').replaceAll('{offre}', b.offer || '[offre]');

export const VIDEOS = [
  { id: 1, brand: 'Glowbar', hook: 'H2', views: 48200, clicks: 612, signups: 31 },
  { id: 2, brand: 'Glowbar', hook: 'H4', views: 12400, clicks: 150, signups: 7 },
  { id: 3, brand: 'Klaro', hook: 'H1', views: 9100, clicks: 133, signups: 9 },
  { id: 4, brand: 'Klaro', hook: 'H3', views: 21800, clicks: 402, signups: 22 },
  { id: 5, brand: 'Nomad Shoes', hook: 'H2', views: 33600, clicks: 411, signups: 19 },
  { id: 6, brand: 'Nomad Shoes', hook: 'H5', views: 5200, clicks: 48, signups: 2 },
  { id: 7, brand: 'Budgetly', hook: 'H4', views: 17300, clicks: 289, signups: 14 },
  { id: 8, brand: 'Budgetly', hook: 'H1', views: 2900, clicks: 21, signups: 1 },
];
export const ACTIVITY = [
  ['Il y a 2 h', 'Glowbar a répondu à ton message : « Oui, envoie-nous un exemple ! »'],
  ['Il y a 5 h', '12 emails envoyés à des marques e-commerce'],
  ['Hier', 'Ta vidéo « H2 · Glowbar » dépasse 40 000 vues'],
  ['Hier', 'Plan de tournage généré pour Klaro'],
];

// Contrats d'exemple (fictifs). Modèles : video = € par vidéo, views = € pour 1 000 vues, sale = € par vente ou inscription.
export const MODELS = { video: '€ par vidéo', views: '€ pour 1 000 vues', sale: '€ par vente / inscription' };
export const SAMPLE_CONTRACTS = [
  { id: 's1', brand: 'Glowbar', model: 'views', amount: 2, paid: 80 },
  { id: 's2', brand: 'Klaro', model: 'video', amount: 40, paid: 80 },
  { id: 's3', brand: 'Nomad Shoes', model: 'sale', amount: 3, paid: 0 },
  { id: 's4', brand: 'Budgetly', model: 'video', amount: 25, paid: 25 },
];
export function stats(brand) {
  const v = VIDEOS.filter(x => x.brand === brand);
  return { videos: v.length, views: v.reduce((s, x) => s + x.views, 0), signups: v.reduce((s, x) => s + x.signups, 0) };
}
export function earned(c) {
  const s = stats(c.brand);
  return c.model === 'video' ? c.amount * s.videos : c.model === 'views' ? (c.amount * s.views) / 1000 : c.amount * s.signups;
}
export const REPLIES = [
  'Merci pour votre message ! On cherche justement du contenu en ce moment. Pouvez-vous nous envoyer un exemple ?',
  'Bonjour, ça nous intéresse. Quel serait votre tarif pour une première vidéo ?',
  'Super initiative ! On aimerait voir ce que vous proposez avant de décider.',
];
export const DRAFT = 'Avec plaisir ! Je vous prépare une vidéo test gratuite cette semaine. Si elle vous plaît, on convient d’une rémunération au résultat (par vidéo, par vues ou par vente, comme vous préférez).';
