// Rédaction assistée. Si ANTHROPIC_API_KEY est définie (Vercel), le texte est rédigé par le modèle ;
// sinon la route répond { fallback: true } et l'application utilise son générateur intégré.
const hits = new Map();
const PART = { H: 'accroche (première phrase d’une vidéo courte, 5 à 8 secondes)', C: 'corps de la vidéo (le contenu principal)', F: 'appel à l’action de fin de vidéo' };
const LEN = { court: 'très court : une seule phrase', moyen: 'moyen : 2 à 3 phrases', long: 'long : un paragraphe de 4 à 6 phrases' };

async function user(req) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
  const key = process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_b7cUa7TffPPDSpK8O8EVrQ_YU6vOasH';
  if (!t) return null;
  const r = await fetch(url + '/auth/v1/user', { headers: { apikey: key, Authorization: 'Bearer ' + t } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? { id: u.id, email: (u.email || '').toLowerCase() } : null;
}

// Seuls les comptes avec un abonnement valide peuvent utiliser la rédaction par IA (qui est facturée).
async function paying(u) {
  const sk = process.env.SUPABASE_SERVICE_KEY;
  if (!sk) return false;
  const url = process.env.SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
  const q = `/rest/v1/memberships?select=status&status=in.(active,trialing,past_due,completed)&or=(user_id.eq.${u.id},email.eq.${encodeURIComponent(u.email)})&limit=1`;
  const r = await fetch(url + q, { headers: { apikey: sk, Authorization: 'Bearer ' + sk } });
  if (!r.ok) return false;
  const rows = await r.json();
  return Array.isArray(rows) && rows.length > 0;
}

export async function POST(req) {
  const u = await user(req);
  if (!u) return Response.json({ error: 'Connexion requise' }, { status: 401 });
  if (!(await paying(u))) return Response.json({ fallback: true });
  const uid = u.id;
  const now = Date.now();
  const mine = (hits.get(uid) || []).filter(t => now - t < 3600e3);
  if (mine.length >= 40) return Response.json({ error: 'Trop de demandes, réessaie dans un moment.' }, { status: 429 });
  hits.set(uid, [...mine, now]);

  let b;
  try { b = await req.json(); } catch (_) { return Response.json({ error: 'JSON invalide' }, { status: 400 }); }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ fallback: true });

  const p = b.profile || {};
  const profil = `Créateur : ${String(p.first || '').slice(0, 40) || 'inconnu'} ; audience : ${String(p.audience || 'non précisée').slice(0, 40)} ; univers : ${(p.themes || []).slice(0, 5).join(', ') || 'non précisés'}.`;
  let prompt;
  if (b.kind === 'message') {
    const t = { first: 'premier message de prise de contact', follow1: 'première relance (courte, polie)', follow2: 'deuxième et dernière relance (très courte)', reply: 'réponse à une marque qui s’est montrée intéressée' }[b.which] || 'message';
    prompt = `Tu aides un créateur de contenu à écrire à des marques. ${profil}\nRédige 3 variantes différentes d'un ${t}, en français, ton naturel et humain, sans emoji, sans promesse chiffrée inventée. Il propose de créer des vidéos courtes et une vidéo test gratuite, avec rémunération au résultat. Utilise les variables {marque}, {theme} et {prenom} telles quelles (ne les remplace pas). Chaque variante fait 2 à 4 phrases au maximum.\nRéponds uniquement avec un tableau JSON de 3 chaînes.`;
  } else {
    const br = b.brand || {};
    prompt = `Tu aides un créateur à écrire le texte qu'il dira face caméra pour une vidéo courte destinée à la marque « ${String(br.name || '').slice(0, 60)} » (${br.type === 'E-com' ? 'e-commerce' : 'logiciel SaaS'}). ${profil}\nStyle des vidéos de la marque : ${String(br.tone || 'décontracté').slice(0, 30)} (adopte ce ton, sans imiter une vidéo précise). ${br.about ? 'À propos de la marque : ' + String(br.about).slice(0, 200) + '. ' : ''}Infos : problème résolu : ${String(br.pain || 'non précisé').slice(0, 120)} ; objectif : ${String(br.goal || 'non précisé').slice(0, 120)} ; offre : ${String(br.offer || 'non précisée').slice(0, 120)}.\nRédige ${Math.min(+b.count || 3, 6)} textes différents pour la partie « ${PART[b.part] || 'vidéo'} », longueur : ${LEN[b.length] || LEN.court}. Français oral et naturel, sans emoji, sans chiffres ni résultats inventés, sans prétendre avoir utilisé le produit s'il n'est pas précisé. Textes déjà écrits à ne pas répéter : ${JSON.stringify((b.used || []).slice(0, 8))}.\nRéponds uniquement avec un tableau JSON de chaînes.`;
  }
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5', max_tokens: 900, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!r.ok) { console.error('[write] erreur API', r.status); return Response.json({ fallback: true }); }
    const j = await r.json();
    const txt = (j.content && j.content[0] && j.content[0].text) || '';
    const m = txt.match(/\[[\s\S]*\]/);
    const items = m ? JSON.parse(m[0]).filter(x => typeof x === 'string' && x.trim()).slice(0, 6) : [];
    if (!items.length) return Response.json({ fallback: true });
    return Response.json({ items, ai: true });
  } catch (e) { return Response.json({ fallback: true }); }
}
