// Reçoit les webhooks Whop (paiements et abonnements) et les enregistre dans Supabase.
// Variables Vercel : WHOP_WEBHOOK_SECRET (ws_...), SUPABASE_URL, SUPABASE_SERVICE_KEY (clé secrète, jamais NEXT_PUBLIC_).
import { unwrapWebhook } from '@whop/sdk/helpers';

export const dynamic = 'force-dynamic';

const SB_URL = () => process.env.SUPABASE_URL;
const SB_KEY = () => process.env.SUPABASE_SERVICE_KEY;

// Appel à l'API REST de Supabase avec la clé secrète (uniquement côté serveur).
async function sb(path, { method = 'GET', body, prefer } = {}) {
  const headers = { apikey: SB_KEY(), 'Content-Type': 'application/json' };
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(SB_URL() + '/rest/v1/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error('Supabase ' + r.status + ' ' + (await r.text()));
  return r.status === 204 ? null : r.json().catch(() => null);
}

// Insère ou met à jour une ligne selon une colonne unique. Les colonnes absentes ne sont pas écrasées.
const upsert = (table, onConflict, row) =>
  sb(table + '?on_conflict=' + onConflict, { method: 'POST', body: row, prefer: 'resolution=merge-duplicates,return=minimal' });

// "50.00" (dollars/euros en texte) -> 5000 (centimes), sans calcul à virgule flottante.
function toCents(amount) {
  if (amount == null) return null;
  const [i, f = ''] = String(amount).split('.');
  return parseInt(i || '0', 10) * 100 + parseInt((f + '00').slice(0, 2), 10);
}

const iso = v => (v ? new Date(v).toISOString() : null);

export async function POST(req) {
  if (!SB_URL() || !SB_KEY() || !process.env.WHOP_WEBHOOK_SECRET) {
    console.error('[whop] variables d\'environnement manquantes');
    return new Response('Server not configured', { status: 500 });
  }

  // Corps brut obligatoire avant tout parsing, sinon la signature échoue.
  const payload = await req.text();
  let event;
  try {
    event = unwrapWebhook(payload, { headers: Object.fromEntries(req.headers), key: process.env.WHOP_WEBHOOK_SECRET });
  } catch (e) {
    console.error('[whop] signature invalide', e && e.message);
    return new Response('Invalid signature', { status: 401 });
  }

  const eventId = req.headers.get('webhook-id') || event.id;
  const d = event.data || {};

  try {
    // Déjà traité ? (Whop peut renvoyer le même événement)
    const seen = await sb('webhook_events?select=id&id=eq.' + encodeURIComponent(eventId));
    if (Array.isArray(seen) && seen.length) return new Response('OK (déjà traité)', { status: 200 });

    switch (event.type) {
      case 'payment.succeeded':
      case 'payment.failed': {
        const ok = event.type === 'payment.succeeded';
        const email = d.customer_email ? String(d.customer_email).trim().toLowerCase() : null;
        await upsert('payments', 'whop_payment_id', {
          whop_payment_id: d.id,
          ...(email && { email }),
          amount_cents: toCents((d.total || d.amount_charged || {}).amount) ?? 0,
          currency: (d.currency || 'usd').toLowerCase(),
          status: ok ? 'succeeded' : 'failed',
          whop_product_id: d.product_id || null,
          whop_membership_id: d.membership_id || null,
        });
        // L'événement d'abonnement ne contient pas l'email : on le récupère ici via le paiement.
        if (ok && d.membership_id && email) {
          await upsert('memberships', 'whop_membership_id', {
            whop_membership_id: d.membership_id,
            email,
            whop_product_id: d.product_id || null,
            whop_plan_id: d.variant_id || null,
          });
        }
        break;
      }
      case 'membership.activated':
      case 'membership.updated': {
        await upsert('memberships', 'whop_membership_id', {
          whop_membership_id: d.id,
          whop_user_id: d.user_id || null,
          whop_product_id: d.product_id || null,
          whop_plan_id: d.variant_id || null,
          status: d.status || 'active',
          current_period_end: iso(d.current_period_end),
          cancel_at_period_end: !!d.cancel_at_period_end,
          updated_at: new Date().toISOString(),
        });
        break;
      }
      default:
        // Autres événements : ignorés mais acquittés pour que Whop ne réessaie pas.
        break;
    }

    await upsert('webhook_events', 'id', { id: eventId, type: event.type });
    return new Response('OK', { status: 200 });
  } catch (e) {
    // 500 : Whop réessaiera plus tard.
    console.error('[whop] erreur de traitement', event.type, e && e.message);
    return new Response('Error', { status: 500 });
  }
}
