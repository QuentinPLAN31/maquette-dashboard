import { supabase } from '@/lib/supabase';
import { fill } from '@/lib/mock';

const N = { court: 1, moyen: 2, long: 3 };
const pick = (arr, seed) => arr.map((x, i) => [x, Math.sin(seed * 9301 + i * 49297) ]).sort((a, b) => a[1] - b[1]).map(x => x[0]);

export const TONES = ['Décontracté', 'Humoristique', 'Sérieux', 'Inspirant', 'Pédagogue'];
// Phrases par style : elles n'utilisent que le nom de la marque, le reste (problème, objectif, offre) est ajouté s'il est renseigné.
const TONE = {
  'Décontracté': {
    H: ['Bon, il faut que je te parle de {produit}.', 'Je t’explique pourquoi {produit} tourne dans mes stories en ce moment.', 'Petit moment sincère : j’ai testé {produit}.', 'Ça fait quelques jours que j’utilise {produit}, et franchement…'],
    C: ['Je te montre comment je m’en sers au quotidien. C’est simple, ça prend deux minutes, et tu vois tout de suite si ça te convient.', 'Ce que j’aime avec {produit}, c’est que ça ne se prend pas la tête. Tu t’y mets, tu comprends vite, et tu avances.', 'Je ne vais pas te vendre du rêve : {produit}, c’est utile, point. Voilà ce que ça change concrètement pour moi.'],
    F: ['Si ça t’intéresse, le lien est en bio. Tu me diras ce que t’en as pensé.', 'Je te laisse le lien en bio, va jeter un œil par toi-même.', 'Tout est dans ma bio, fais-toi ton avis.'],
  },
  'Humoristique': {
    H: ['Si mon moi d’il y a un an avait connu {produit}, il aurait gagné beaucoup de temps.', 'Je pensais ne jamais parler de {produit}. Et puis voilà.', 'Moi, avant {produit} : le chaos. Moi, après : toujours le chaos, mais en mieux organisé.', 'Alerte : cette vidéo peut vous donner envie de tester {produit}.'],
    C: ['Je vais être honnête : j’ai testé {produit} en pensant que ce serait comme tout le reste. Eh bien non, et ça m’énerve un peu de devoir l’admettre.', 'Voilà ma routine avec {produit}. Spoiler : elle est plus courte que ma routine du matin, et nettement plus efficace.', 'Mon avis sur {produit} en une phrase : j’aurais dû m’y mettre plus tôt, et je ne dirai pas ça deux fois.'],
    F: ['Le lien est en bio. Fais-moi plaisir et va voir, ça ne mord pas.', 'Lien en bio, comme tout ce qui vaut le coup d’être cliqué.', 'Je te laisse le lien en bio. Après, tu fais ce que tu veux, mais moi je te l’ai dit.'],
  },
  'Sérieux': {
    H: ['Trois choses à savoir avant de choisir une solution comme {produit}.', 'Voici ce que j’ai observé après avoir testé {produit} sérieusement.', 'Si tu cherches une solution fiable, regarde {produit}.', 'Pourquoi {produit} mérite que tu y consacres cinq minutes.'],
    C: ['J’ai pris le temps de tester {produit}. Premièrement, la prise en main est claire. Deuxièmement, les fonctions essentielles sont bien pensées. Troisièmement, le résultat est concret.', 'Voici les points forts de {produit} : une utilisation simple, des fonctions utiles, et un résultat visible rapidement.', 'Pour être complet, {produit} ne convient pas à tout le monde, mais pour qui cherche une solution efficace, c’est une vraie option.'],
    F: ['Tu trouveras le lien dans ma bio pour en savoir plus.', 'Si ce sujet te concerne, le lien est en bio, tu pourras te faire ta propre opinion.', 'Pour aller plus loin, je mets le lien en bio.'],
  },
  'Inspirant': {
    H: ['Et si cette année, tu passais enfin à l’action avec {produit} ?', 'Il y a des petits changements qui en déclenchent de grands. {produit} en fait partie.', 'Ce que j’ai appris en m’y mettant vraiment avec {produit}.', 'Tu n’as pas besoin d’être prêt pour commencer. Voilà ce qui m’a aidé.'],
    C: ['Le plus dur, c’est de commencer. Avec {produit}, j’ai franchi ce cap : un petit pas, puis un autre, et aujourd’hui je vois la différence.', 'Ce que je retiens de {produit} : quand les outils sont simples, on se concentre sur l’essentiel, et on avance plus loin.', 'Je ne te promets pas de miracle. Je te dis que {produit} m’a donné envie de m’y remettre, et c’est déjà énorme.'],
    F: ['Si ça te parle, fais le premier pas : le lien est en bio.', 'Lance-toi dès aujourd’hui, le lien est en bio.', 'Ton premier pas, c’est ici : lien en bio.'],
  },
  'Pédagogue': {
    H: ['Je t’explique en 30 secondes à quoi sert {produit}.', 'Comment fonctionne {produit} ? Je te montre.', 'Ce que personne ne t’explique sur {produit}.', 'Trois choses à comprendre pour bien utiliser {produit}.'],
    C: ['D’abord, tu ouvres {produit}. Ensuite, tu choisis ce que tu veux faire. Enfin, tu valides. Voilà, tu as l’essentiel.', 'Pour bien démarrer avec {produit}, retiens une chose : commence petit, teste, puis ajuste. C’est comme ça qu’on progresse.', 'Je te résume : {produit} sert à gagner du temps. Voilà comment je m’en sers, étape par étape.'],
    F: ['Si tu veux l’essayer, tout est expliqué via le lien en bio.', 'Le lien est en bio : tu pourras tout reprendre à ton rythme.', 'Pour t’y mettre, clique sur le lien en bio.'],
  },
};
// Phrases qui exploitent les détails du produit, ajoutées quand ils sont renseignés.
const DETAIL = {
  H: [['pain', 'Tu en as marre de {pain} ?'], ['pain', 'Personne ne te dit comment arrêter de {pain}.'], ['goal', 'Voilà comment j’ai réussi à {goal}.']],
  C: [['pain', 'Avant, je passais mon temps à {pain}. Avec {produit}, c’est réglé.'], ['goal', 'Avec {produit}, j’ai enfin pu {goal}, sans me compliquer la vie.']],
  F: [['offer', 'Le lien est en bio, il y a {offre}.'], ['offer', 'Teste-le toi-même : {offre}. Lien en bio.']],
};

// Générateur intégré (sans serveur) : assemble des phrases adaptées à la marque et à son style.
export function localClips({ part, brand, length, count, used = [] }) {
  const tone = TONE[brand.tone] ? brand.tone : 'Décontracté';
  const detail = DETAIL[part].filter(([k]) => brand[k]).map(x => x[1]);
  const base = [...TONE[tone][part], ...(TONE[tone === 'Décontracté' ? 'Pédagogue' : 'Décontracté'][part] || [])];
  const mk = pool => pick(pool, Date.now() % 997).map(t => fill(t, brand));
  const pool = [...mk(detail), ...mk(TONE[tone][part]), ...mk(base)];
  const per = N[length] || 1;
  const build = skip => {
    const out = [];
    for (let i = 0; i + per <= pool.length && out.length < count; i += per) {
      const t = [...new Set(pool.slice(i, i + per))].join(' ');
      if (!skip || !used.includes(t)) out.push(t);
    }
    return out;
  };
  const r = build(true);
  return r.length ? r : build(false);
}

const MSG = {
  first: [
    'Bonjour {marque}, je crée des vidéos courtes pour des marques {theme}. Je peux vous préparer une vidéo test gratuite cette semaine : si elle vous plaît, on convient d’une rémunération au résultat. Ça vous dit ?',
    'Bonjour {marque}, c’est {prenom}. Je réalise des vidéos face caméra pour des marques {theme}. Seriez-vous ouverts à une vidéo test gratuite ? Si le résultat vous plaît, on discute d’une collaboration rémunérée.',
    'Bonjour, je suis {prenom}, créateur de contenu. J’aime ce que fait {marque} et je vous propose une vidéo test, sans engagement. Si elle vous convient, on parle rémunération.',
  ],
  follow1: [
    'Bonjour {marque}, je me permets de revenir vers vous au sujet de ma proposition de vidéo test. Souhaitez-vous que je vous la prépare cette semaine ?',
    'Bonjour, je relance mon message précédent : la vidéo test pour {marque} est toujours possible, dites-moi si cela vous intéresse.',
    'Bonjour {marque}, juste un petit rappel de ma proposition de vidéo test gratuite. Je reste disponible pour en parler.',
  ],
  follow2: [
    'Bonjour {marque}, dernier message de ma part : ma proposition de vidéo test reste ouverte si le sujet vous intéresse. Bonne continuation !',
    'Bonjour, je ne veux pas insister : si la vidéo test vous intéresse un jour, je reste disponible. Belle continuation à {marque} !',
    'Bonjour {marque}, je clôture ici mes relances. N’hésitez pas à revenir vers moi si besoin.',
  ],
  reply: [
    'Avec plaisir ! Je vous prépare une vidéo test gratuite cette semaine. Si elle vous plaît, on convient d’une rémunération au résultat (par vidéo, par vues ou par vente, comme vous préférez).',
    'Merci pour votre retour ! Je vous envoie une vidéo test d’ici quelques jours. Dites-moi si vous avez des consignes particulières (ton, message clé, offre à mettre en avant).',
    'Super, merci ! Pour la vidéo test, pouvez-vous me préciser l’offre à mettre en avant ? Je vous la livre rapidement, puis on parle des conditions.',
  ],
};
export function localMessages({ which, profile }) {
  const p = profile || {};
  const base = MSG[which] || MSG.first;
  const has = p.audience === 'moyenne' || p.audience === 'grande';
  const out = [...base];
  if (which === 'first') {
    out.unshift(has
      ? 'Bonjour {marque}, je suis {prenom}, créateur de contenu {theme}, avec une audience engagée. Je vous propose une vidéo test gratuite : si elle vous plaît, on convient d’une rémunération au résultat.'
      : 'Bonjour {marque}, je suis {prenom} et je crée des vidéos courtes {theme}. Plutôt que de vous parler de chiffres, je vous propose de vous montrer : une vidéo test gratuite, puis on discute si elle vous plaît.');
  }
  return out;
}

async function token() { const { data } = await supabase().auth.getSession(); return data.session ? data.session.access_token : ''; }

// Retourne { items, ai } : ai = true si le texte vient du modèle.
export async function aiWrite(payload, fallback) {
  try {
    const r = await fetch('/api/write', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await token()) }, body: JSON.stringify(payload) });
    if (r.ok) { const j = await r.json(); if (j.items && j.items.length) return { items: j.items, ai: true }; }
  } catch (e) {}
  return { items: fallback(), ai: false };
}
