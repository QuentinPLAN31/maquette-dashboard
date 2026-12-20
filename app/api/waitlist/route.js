// Enregistre l'inscription dans Supabase (table "waitlist") si les variables d'environnement sont renseignées.
export async function POST(req) {
  let b;
  try { b = await req.json(); } catch (_) { return Response.json({ error: 'JSON invalide' }, { status: 400 }); }
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 200) return Response.json({ error: 'Email invalide' }, { status: 400 });
  const row = {
    email,
    first_name: String(b.first || '').slice(0, 80),
    answers: { exp: b.exp, themes: b.themes, none: b.none, hours: b.hours, goal: b.goal, gear: b.gear, price: b.price, when: b.when, daily: b.daily, care: b.care },
  };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    console.log('[waitlist] Supabase non configuré, inscription non enregistrée :', email);
    return Response.json({ ok: true, stored: false });
  }
  const r = await fetch(url + '/rest/v1/waitlist', {
    method: 'POST',
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(row),
  });
  if (!r.ok) { console.error('[waitlist] erreur Supabase', r.status, await r.text()); return Response.json({ error: 'Enregistrement impossible' }, { status: 500 }); }
  return Response.json({ ok: true, stored: true });
}
