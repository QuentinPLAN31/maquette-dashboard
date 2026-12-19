import { supabase } from './supabase';

// Synchronisation des données de l'utilisateur avec Supabase (table user_data, une ligne par clé).
// localStorage reste le cache rapide ; le serveur est la référence entre appareils.
let uid = null;
let readyP = null;
let timer = null;
let lastPull = 0;
const pending = {};
let hooked = false;

const localKeys = () => Object.keys(localStorage).filter(k => k.startsWith('mq-') && k !== 'mq-uid');
const clearLocal = () => { try { localKeys().forEach(k => localStorage.removeItem(k)); localStorage.removeItem('mq-uid'); } catch (_) {} };
const timeout = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

async function pull(first) {
  const sb = supabase();
  const { data: rows, error } = await Promise.race([sb.from('user_data').select('key,value'), timeout(6000)]);
  if (error || !rows) return;
  const server = {};
  const changed = [];
  rows.forEach(r => {
    server[r.key] = r.value;
    if (pending[r.key] !== undefined) return;
    const s = JSON.stringify(r.value);
    if (localStorage.getItem('mq-' + r.key) !== s) { localStorage.setItem('mq-' + r.key, s); changed.push(r.key); }
  });
  if (first) {
    const up = [];
    localKeys().forEach(k => {
      const key = k.slice(3);
      if (key in server) return;
      try { up.push({ user_id: uid, key, value: JSON.parse(localStorage.getItem(k)), updated_at: new Date().toISOString() }); } catch (_) {}
    });
    if (up.length) await sb.from('user_data').upsert(up);
  }
  if (changed.length) window.dispatchEvent(new CustomEvent('mq-synced', { detail: changed }));
}

async function init() {
  try {
    const sb = supabase();
    if (!hooked) {
      hooked = true;
      sb.auth.onAuthStateChange((ev, session) => {
        if (ev === 'SIGNED_OUT') { clearLocal(); uid = null; readyP = null; }
        else if (ev === 'SIGNED_IN' && session && session.user.id !== uid) { readyP = null; }
      });
      const refresh = () => {
        if (!uid || document.visibilityState === 'hidden' || Date.now() - lastPull < 4000) return;
        lastPull = Date.now();
        pull(false).catch(() => {});
      };
      window.addEventListener('focus', refresh);
      document.addEventListener('visibilitychange', refresh);
      window.addEventListener('pagehide', () => { flush(); });
      setInterval(refresh, 30000);
    }
    const { data } = await sb.auth.getSession();
    const u = data.session && data.session.user;
    if (!u) return;
    uid = u.id;
    const prev = localStorage.getItem('mq-uid');
    if (prev && prev !== uid) clearLocal();
    localStorage.setItem('mq-uid', uid);
    lastPull = Date.now();
    await pull(true);
  } catch (_) {}
}

export function syncReady() {
  if (typeof window === 'undefined') return Promise.resolve();
  if (!readyP) readyP = init();
  return readyP;
}

export async function flush() {
  clearTimeout(timer); timer = null;
  const keys = Object.keys(pending);
  if (!keys.length || !uid) return;
  const rows = keys.map(key => ({ user_id: uid, key, value: pending[key], updated_at: new Date().toISOString() }));
  keys.forEach(k => { delete pending[k]; });
  try {
    const { error } = await supabase().from('user_data').upsert(rows);
    if (error) rows.forEach(r => { if (pending[r.key] === undefined) pending[r.key] = r.value; });
  } catch (_) {
    rows.forEach(r => { if (pending[r.key] === undefined) pending[r.key] = r.value; });
  }
}

export function pushKey(key, value) {
  if (!uid) return;
  pending[key] = value;
  clearTimeout(timer);
  timer = setTimeout(flush, 700);
}

export async function resetRemote() {
  try { if (uid) await supabase().from('user_data').delete().eq('user_id', uid); } catch (_) {}
}
