// Statistiques globales réservées à l'admin. Le jeton de session est vérifié, puis les données sont lues avec la clé service.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const SB = process.env.SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
const PUB = process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_b7cUa7TffPPDSpK8O8EVrQ_YU6vOasH';
const KEY = process.env.SUPABASE_SERVICE_KEY;
const ADMINS = (process.env.ADMIN_EMAILS || 'quentinplan.31@gmail.com').toLowerCase().split(',').map(s => s.trim());
const sb = path => fetch(SB + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store' });

async function all(path) {
  const out = [];
  for (let off = 0; off < 500000; off += 1000) {
    const r = await sb(path + (path.includes('?') ? '&' : '?') + `limit=1000&offset=${off}`);
    if (!r.ok) break;
    const rows = await r.json();
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}
async function users() {
  const out = [];
  for (let p = 1; p < 100; p++) {
    const r = await sb(`/auth/v1/admin/users?page=${p}&per_page=500`);
    if (!r.ok) break;
    const u = (await r.json()).users || [];
    out.push(...u);
    if (u.length < 500) break;
  }
  return out;
}
const num = x => (typeof x === 'number' && isFinite(x) ? x : Number(x) || 0);
const inc = (o, k, n = 1) => { if (k === undefined || k === null || k === '') return; o[k] = (o[k] || 0) + n; };

export async function GET(req) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tok) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const me = await fetch(SB + '/auth/v1/user', { headers: { apikey: PUB, Authorization: 'Bearer ' + tok }, cache: 'no-store' });
  if (!me.ok) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const u0 = await me.json();
  if (!ADMINS.includes(String(u0.email || '').toLowerCase())) return Response.json({ error: 'forbidden' }, { status: 403 });
  if (!KEY) return Response.json({ error: 'SUPABASE_SERVICE_KEY manquant dans Vercel' }, { status: 500 });

  const [U, D, M, P, W, E] = await Promise.all([
    users(),
    all('/rest/v1/user_data?select=user_id,key,value,updated_at&order=user_id'),
    all('/rest/v1/memberships?select=*'),
    all('/rest/v1/payments?select=*'),
    all('/rest/v1/waitlist?select=*'),
    all('/rest/v1/webhook_events?select=*&order=received_at.desc'),
  ]);

  const data = {};
  const lastAct = {};
  D.forEach(r => { (data[r.user_id] = data[r.user_id] || {})[r.key] = r.value; if (!lastAct[r.user_id] || r.updated_at > lastAct[r.user_id]) lastAct[r.user_id] = r.updated_at; });

  const brandsById = {};   // clé = id de marque (statuts, envois, canaux)
  const brandsByName = {}; // clé = nom (contrats, vidéos)
  const bId = id => (brandsById[id] = brandsById[id] || { id, name: '', users: 0, sent: 0, status: {}, channels: {}, saved: 0 });
  const bName = n => (brandsByName[n] = brandsByName[n] || { name: n, contracts: 0, amount: 0, paid: 0, payers: 0, videos: 0, views: 0, clicks: 0, signups: 0, models: {} });
  const T = { channels: {}, status: {}, daily: {}, signups: {}, themes: {}, answers: {}, models: {} };

  const rows = U.map(u => {
    const d = data[u.id] || {};
    const prof = d.profile || {};
    const sent = d.sent || {};
    const status = d.status || {};
    const chan = d.channels || {};
    const contracts = Array.isArray(d.contracts) ? d.contracts : [];
    const videos = Array.isArray(d.videos) ? d.videos : [];
    const saved = Array.isArray(d.saved) ? d.saved : [];
    const mem = M.filter(m => m.user_id === u.id || (m.email && u.email && m.email.toLowerCase() === u.email.toLowerCase()));
    const pay = P.filter(p => p.user_id === u.id || (p.email && u.email && p.email.toLowerCase() === u.email.toLowerCase()));
    const st = {};
    Object.entries(status).forEach(([id, s]) => { inc(st, s); inc(T.status, s); inc(bId(id).status, s); });
    Object.entries(sent).forEach(([id, x]) => { const b = bId(id); b.sent++; if (x && x.name) b.name = x.name; });
    const touched = new Set([...Object.keys(sent), ...Object.keys(status).filter(id => !['new', 'todo'].includes(status[id]))]);
    touched.forEach(id => bId(id).users++);
    Object.entries(chan).forEach(([id, ls]) => (ls || []).forEach(l => { inc(T.channels, l); inc(bId(id).channels, l); }));
    saved.forEach(id => bId(id).saved++);
    Object.entries(d.dmLog || {}).forEach(([day, o]) => Object.values(o || {}).forEach(n => inc(T.daily, day, num(n))));
    Object.values(sent).forEach(x => x && x.at && inc(T.daily, String(x.at).slice(0, 10), 0));
    const byB = {};
    contracts.forEach(c => { const b = bName(c.brand || '—'); b.contracts++; b.amount += num(c.amount); b.paid += num(c.paid); inc(b.models, c.model); inc(T.models, c.model); if (num(c.paid) > 0) byB[c.brand] = 1; });
    Object.keys(byB).forEach(n => bName(n).payers++);
    videos.forEach(v => { const b = bName(v.brand || '—'); b.videos++; b.views += num(v.views); b.clicks += num(v.clicks); b.signups += num(v.signups); });
    inc(T.signups, String(u.created_at || '').slice(0, 10));
    (prof.themes || d.myThemes || []).forEach(t => inc(T.themes, t));
    ['exp', 'when', 'price', 'daily', 'care', 'face', 'gear', 'dream', 'block'].forEach(k => { if (prof[k] !== undefined && prof[k] !== '') { T.answers[k] = T.answers[k] || {}; inc(T.answers[k], String(prof[k])); } });
    if (prof.goal) { T.answers.goal = T.answers.goal || {}; const g = num(prof.goal); inc(T.answers.goal, g < 1000 ? '< 1 000 €' : g < 3000 ? '1 000 – 3 000 €' : g < 10000 ? '3 000 – 10 000 €' : '10 000 € +'); }
    return {
      id: u.id, email: u.email, name: prof.first || prof.name || (u.user_metadata || {}).first_name || '',
      created: u.created_at, lastSign: u.last_sign_in_at, lastAct: lastAct[u.id] || null, provider: (u.app_metadata || {}).provider || '',
      membership: mem.map(m => ({ status: m.status, plan: m.whop_plan_id, end: m.current_period_end, cancel: m.cancel_at_period_end })),
      paidLookpay: pay.filter(p => !['failed', 'refunded'].includes(p.status)).reduce((s, p) => s + num(p.amount_cents), 0) / 100,
      onboarded: !!d.onboarded, goal: num(prof.goal), themes: prof.themes || d.myThemes || [], price: prof.price || '', when: prof.when || '',
      sent: Object.keys(sent).length, status: st, saved: saved.length, seen: Array.isArray(d.seen) ? d.seen.length : 0,
      channels: Object.values(chan).flat().reduce((o, l) => (inc(o, l), o), {}),
      contracts: contracts.length, amount: contracts.reduce((s, c) => s + num(c.amount), 0), received: contracts.reduce((s, c) => s + num(c.paid), 0),
      videos: videos.length, views: videos.reduce((s, v) => s + num(v.views), 0), clicks: videos.reduce((s, v) => s + num(v.clicks), 0), vsignups: videos.reduce((s, v) => s + num(v.signups), 0),
      filmed: Object.keys(d.filmed || {}).length,
    };
  });

  W.forEach(w => { const a = w.answers || {}; (a.themes || []).forEach(t => inc(T.themes, t)); });

  return Response.json({
    at: new Date().toISOString(),
    users: rows,
    brandsById: Object.values(brandsById),
    brandsByName: Object.values(brandsByName),
    totals: T,
    memberships: M.map(m => ({ email: m.email, status: m.status, plan: m.whop_plan_id, end: m.current_period_end, updated: m.updated_at, cancel: m.cancel_at_period_end })),
    payments: P.map(p => ({ email: p.email, amount: num(p.amount_cents) / 100, currency: p.currency, status: p.status, at: p.created_at })),
    waitlist: W.map(w => ({ email: w.email, first: w.first_name, at: w.created_at, answers: w.answers })),
    webhooks: E.slice(0, 50),
  });
}
