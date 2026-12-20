import { supabase } from './supabase';

// Statuts Whop qui donnent accès. "past_due" = court délai de grâce après un paiement refusé.
const OK = ['active', 'trialing', 'past_due', 'completed'];

// Renvoie true si le compte connecté a un abonnement valide (lu dans Supabase, protégé par RLS).
export async function hasAccess() {
  try {
    const { data, error } = await supabase().from('memberships').select('status,current_period_end');
    if (error) return false;
    const now = Date.now();
    return (data || []).some(m => OK.includes(m.status) && (!m.current_period_end || new Date(m.current_period_end).getTime() > now - 3 * 86400000));
  } catch (_) { return false; }
}
