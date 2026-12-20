import { unwrapWebhook } from '@whop/sdk/helpers';

// Reçoit les événements Whop (paiements, abonnements) et tient à jour la table "memberships" de Supabase.
// C'est cette table qui décide qui a accès au dashboard.
export const dynamic = 'force-dynamic';

const SB = process.env.SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_KEY;
const sb = (path, init = {}) => fetch(SB + path, { ...init, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', ...(init.headers || {}) } });

const iso = v => (v ? new Date(v).toISOString() : null);

async function upsertMembership(row) {
  const clean = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined && v !== null));
  const r = await sb('/rest/v1/memberships?on_conflict=whop_membership_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ ...clean, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error('memberships ' + r.status + ' ' + (await r.text()));
}

// Rattache l'abonnement au compte qui a le même email (si le compte existe déjà).
async function linkUser(email) {
  if (!email) return;
  const r = await sb('/auth/v1/admin/users?per_page=1000');
  if (!r.ok) return;
  const j = await r.json();
  const u = (j.users || []).find(x => (x.email || '').toLowerCase() === email);
  if (!u) return;
  await sb('/rest/v1/memberships?email=eq.' + encodeURIComponent(email) + '&user_id=is.null', { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: u.id }) });
}

export async function POST(req) {
  const secret = process.env.WHOP_WEBHOOK_SECRET;
  if (!secret || !KEY) return new Response('not configured', { status: 500 });
  const payload = await req.text();
  let ev;
  try { ev = unwrapWebhook(payload, { headers: Object.fromEntries(req.headers), key: secret }); }
  catch (_) { return new Response('invalid signature', { status: 401 }); }

  const id = req.headers.get('webhook-id');
  if (id) {
    const ins = await sb('/rest/v1/webhook_events', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=representation' }, body: JSON.stringify({ id, type: ev.type }) });
    if (ins.ok) { const rows = await ins.json(); if (Array.isArray(rows) && !rows.length) return new Response('duplicate', { status: 200 }); }
  }

  try {
    const d = ev.data || {};
    if (ev.type === 'payment.succeeded') {
      const email = (d.customer_email || '').toLowerCase() || null;
      const li = Array.isArray(d.line_items) ? d.line_items[0] : null;
      await upsertMembership({
        whop_membership_id: d.membership_id || d.id,
        email,
        whop_product_id: (li && li.product_id) || undefined,
        status: 'active',
      });
      await linkUser(email);
    } else if (ev.type && ev.type.startsWith('membership.')) {
      await upsertMembership({
        whop_membership_id: d.id,
        whop_user_id: d.user_id,
        whop_product_id: d.product_id,
        whop_plan_id: d.variant_id,
        status: ev.type === 'membership.deactivated' && !['canceled', 'expired'].includes(d.status) ? 'canceled' : d.status,
        current_period_end: iso(d.current_period_end),
        cancel_at_period_end: !!d.cancel_at_period_end,
      });
    }
  } catch (e) {
    console.error('[whop webhook]', e && e.message);
    return new Response('error', { status: 500 });
  }
  return new Response('ok', { status: 200 });
}
