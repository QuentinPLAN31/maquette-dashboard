import { supabase } from '@/lib/supabase';
import { TEMPLATES, EXTRA, fill } from '@/lib/mock';

const N = { court: 1, moyen: 2, long: 3 };
const pick = (arr, seed) => arr.map((x, i) => [x, Math.sin(seed * 9301 + i * 49297) ]).sort((a, b) => a[1] - b[1]).map(x => x[0]);

// Générateur intégré (sans serveur) : assemble des phrases adaptées à la marque.
export function localClips({ part, brand, length, count, used = [] }) {
  const type = brand.type === 'E-com' ? 'E-com' : 'SaaS';
  const ok = t => !(t.includes('{pain}') && !brand.pain) && !(t.includes('{goal}') && !brand.goal) && !(t.includes('{offre}') && !brand.offer);
  const pool = [...TEMPLATES[type][part], ...EXTRA[type][part]].filter(ok).map(t => fill(t, brand));
  const order = pick(pool, Date.now() % 997);
  const per = N[length] || 1;
  const out = [];
  for (let i = 0; i + per <= order.length && out.length < count; i += per) {
    const t = order.slice(i, i + per).join(' ');
    if (!used.includes(t)) out.push(t);
  }
  return out;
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
