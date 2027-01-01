// Paiement moyen par vidéo, calculé sur les vrais contrats « par vidéo » saisis par les utilisateurs (comptes admin exclus).
export const dynamic = 'force-dynamic';

const SB = process.env.SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_KEY;
const ADMINS = (process.env.ADMIN_EMAILS || 'quentinplan.31@gmail.com').toLowerCase().split(',').map(s => s.trim());
const sb = path => fetch(SB + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store' });
let memo = null;

export async function GET() {
  if (memo && Date.now() - memo.t < 3600000) return Response.json(memo.v, { headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' } });
  if (!KEY) return Response.json({ n: 0 });
  const skip = new Set();
  for (let p = 1; p < 100; p++) {
    const r = await sb(`/auth/v1/admin/users?page=${p}&per_page=500`);
    if (!r.ok) break;
    const u = (await r.json()).users || [];
    u.forEach(x => { if (ADMINS.includes(String(x.email || '').toLowerCase())) skip.add(x.id); });
    if (u.length < 500) break;
  }
  const amounts = [];
  for (let off = 0; off < 200000; off += 1000) {
    const r = await sb(`/rest/v1/user_data?select=user_id,value&key=eq.contracts&limit=1000&offset=${off}`);
    if (!r.ok) break;
    const rows = await r.json();
    rows.forEach(row => { if (skip.has(row.user_id) || !Array.isArray(row.value)) return; row.value.forEach(c => { const a = Number(c && c.amount); if (c && c.model === 'video' && String(c.id || '').startsWith('n') && a > 0 && a < 5000) amounts.push(a); }); });
    if (rows.length < 1000) break;
  }
  const n = amounts.length;
  const v = { n, avg: n ? Math.round(amounts.reduce((s, a) => s + a, 0) / n) : 0, at: new Date().toISOString() };
  memo = { t: Date.now(), v };
  return Response.json(v, { headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' } });
}
