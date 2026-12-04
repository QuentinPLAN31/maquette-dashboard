// Toutes les données de la maquette sont fictives.
export const STAGES = [
  ['new', 'À contacter'], ['contacted', 'Contactée'], ['replied', 'A répondu'], ['test', 'Vidéo test'], ['client', 'Client'],
];

const B = (id, name, type, followers, ads, score, handle, pain, offer) => ({ id, name, type, followers, ads, score, handle, pain, offer, email: true, status: 'new' });
export const BRANDS = [
  B(1, 'Klaro', 'SaaS', 24800, 12, 92, '@klaro.app', 'perdre du temps sur la facturation', 'essai gratuit 14 jours'),
  B(2, 'Pixelor', 'SaaS', 61200, 9, 88, '@pixelor', 'créer des visuels sans designer', 'premier mois à 1 €'),
  B(3, 'Nomad Shoes', 'E-com', 18400, 21, 90, '@nomadshoes', 'trouver des baskets confortables', '-15 % sur la première commande'),
  B(4, 'Taskwave', 'SaaS', 9700, 6, 74, '@taskwave.io', 'jongler entre trop d’outils', 'plan gratuit à vie'),
  B(5, 'Maison Verde', 'E-com', 42100, 17, 85, '@maisonverde', 'avoir des plantes qui survivent', 'livraison offerte'),
  B(6, 'Leadnest', 'SaaS', 15300, 8, 79, '@leadnest', 'trouver des clients sans prospecter à la main', 'démo gratuite'),
  B(7, 'Glowbar', 'E-com', 88900, 26, 94, '@glowbar.fr', 'avoir une peau nette sans routine compliquée', 'kit découverte à 9 €'),
  B(8, 'Notiva', 'SaaS', 7200, 4, 66, '@notiva', 'prendre des notes qui servent vraiment', 'essai gratuit'),
  B(9, 'Fitnook', 'E-com', 33500, 14, 81, '@fitnook', 'faire du sport à la maison', 'tapis offert dès 80 €'),
  B(10, 'Budgetly', 'SaaS', 28600, 11, 87, '@budgetly.app', 'suivre ses dépenses sans effort', '30 jours gratuits'),
  B(11, 'Carafe', 'E-com', 12900, 7, 70, '@carafe.paris', 'boire plus d’eau', '-10 % avec le code VIDEO'),
  B(12, 'Writeflow', 'SaaS', 52400, 15, 91, '@writeflow', 'écrire plus vite avec l’IA', '1000 mots offerts'),
  B(13, 'Petalune', 'E-com', 21700, 10, 77, '@petalune', 'offrir un cadeau original', 'carte personnalisée offerte'),
  B(14, 'Clipsy', 'SaaS', 11800, 5, 72, '@clipsy', 'monter des vidéos courtes', 'export gratuit'),
];

// Modèles de textes du plan de tournage (le vrai produit les génère par IA à partir de la fiche de la marque).
export const HOOKS = [
  'Si tu {douleur}, regarde ça.',
  'J’ai arrêté de {douleur} grâce à un truc tout bête.',
  'Personne ne te dit comment éviter de {douleur}.',
  'Je teste {produit} pour toi, et franchement…',
  'Voilà pourquoi je ne {douleur} plus.',
  '3 secondes pour comprendre ce que {produit} change.',
];
export const BODIES = [
  'Avant, je passais mes journées à {douleur}. Puis j’ai essayé {produit}. En quelques minutes, tout était réglé et je n’ai plus à y penser.',
  'Voilà comment ça marche : tu ouvres {produit}, tu fais l’essentiel en deux clics, et le reste se fait tout seul. C’est exactement ce qui me manquait.',
  'Je ne suis pas payé pour dire ça, mais {produit} m’a vraiment fait gagner du temps. Le plus surprenant, c’est à quel point c’est simple à prendre en main.',
];
export const CTAS = [
  'Le lien est dans ma bio, il y a {offre}.',
  'Teste-le toi-même, il y a {offre}. Lien en bio.',
  'Si tu veux essayer, {offre}. Je te laisse le lien.',
];
export const fill = (t, b) => t.replaceAll('{produit}', b.name).replaceAll('{douleur}', b.pain).replaceAll('{offre}', b.offer);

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

// Idées supplémentaires proposées par le bouton « Suggérer » (le vrai produit les génère par IA selon la marque).
export const EXTRA = {
  H: [
    'Attends, ne scrolle pas : ça va t’éviter de {douleur}.',
    'J’aurais aimé connaître {produit} bien plus tôt.',
    'Le secret pour ne plus {douleur}, c’est ça.',
    'Je pensais que {produit} était un gadget, j’avais tort.',
    'Dis-moi si tu fais aussi cette erreur : {douleur}.',
    'Ce que {produit} a changé pour moi en une semaine.',
  ],
  C: [
    'Le truc que j’aime le plus avec {produit}, c’est qu’il n’y a rien à configurer. Je l’ouvre, je fais ce que j’ai à faire, et c’est terminé.',
    'Je compare avec ce que je faisais avant : plus de temps perdu à {douleur}. Avec {produit}, je règle ça pendant que je prends mon café.',
    'Ce qui m’a convaincu, ce sont les résultats : en quelques jours, j’ai vu la différence. Et je n’ai changé aucune de mes habitudes.',
  ],
  F: [
    'Si ça te parle, voilà le lien, avec {offre}.',
    'Je t’ai mis le lien en bio, et il y a {offre}.',
    'Va voir par toi-même : {offre}. Tout est en bio.',
  ],
};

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
