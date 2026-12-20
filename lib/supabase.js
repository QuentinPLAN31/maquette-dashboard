import { createClient } from '@supabase/supabase-js';

// Clés publiques (conçues pour être dans le navigateur) du projet Supabase LookPay.
// Elles peuvent être remplacées dans Vercel avec NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_KEY.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_b7cUa7TffPPDSpK8O8EVrQ_YU6vOasH';

let client = null;
export function supabase() {
  if (!client) client = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  return client;
}

export const authError = e => {
  const m = String((e && e.message) || '').toLowerCase();
  if (m.includes('already registered') || m.includes('already been registered')) return 'Un compte existe déjà avec cet email. Connecte-toi.';
  if (m.includes('invalid login')) return 'Email ou mot de passe incorrect.';
  if (m.includes('not confirmed')) return 'Confirme d’abord ton email : on t’a envoyé un lien.';
  if (m.includes('password') && m.includes('characters')) return 'Le mot de passe doit contenir au moins 8 caractères.';
  if (m.includes('only request this after')) return 'Un email vient d’être envoyé. Patiente une minute avant d’en redemander un.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  return 'Une erreur est survenue. Réessaie dans un instant.';
};

// Lance la connexion Google. Renvoie un message d'erreur si elle n'est pas disponible, sinon redirige.
export async function googleLogin() {
  const MSG = 'La connexion Google arrive bientôt. En attendant, utilise ton email et ton mot de passe.';
  try {
    const r = await fetch(URL + '/auth/v1/settings', { headers: { apikey: KEY } });
    const d = await r.json();
    if (!d || !d.external || !d.external.google) return MSG;
  } catch (_) {}
  const { error } = await supabase().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/accueil' } });
  return error ? MSG : '';
}
