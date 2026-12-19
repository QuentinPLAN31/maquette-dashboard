'use client';
import { useEffect, useState } from 'react';
import { syncReady, pushKey, resetRemote } from './sync';

// État gardé dans le navigateur (localStorage), pour que la maquette reste cohérente d'une page à l'autre.
export function useStore(key, initial) {
  const [v, setV] = useState(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => {
      try {
        const s = localStorage.getItem('mq-' + key);
        if (s) {
          let val = JSON.parse(s);
          const DEMO = ['Glowbar', 'Klaro', 'Nomad Shoes', 'Budgetly'];
          if (key === 'contracts' && Array.isArray(val)) val = val.filter(c => !['s1', 's2', 's3', 's4'].includes(c.id));
          if (key === 'videos' && Array.isArray(val)) val = val.filter(x => !(typeof x.id === 'number' && x.id <= 8 && DEMO.includes(x.brand)));
          setV(val);
        }
      } catch (_) {}
    };
    syncReady().then(() => { if (!alive) return; load(); setReady(true); });
    const onSync = e => { if (alive && e.detail && e.detail.includes(key)) load(); };
    window.addEventListener('mq-synced', onSync);
    return () => { alive = false; window.removeEventListener('mq-synced', onSync); };
  }, [key]);
  const set = nv => {
    setV(prev => {
      const next = typeof nv === 'function' ? nv(prev) : nv;
      try { localStorage.setItem('mq-' + key, JSON.stringify(next)); pushKey(key, next); } catch (_) {}
      return next;
    });
  };
  return [v, set, ready];
}
export async function resetStore() {
  await resetRemote();
  try { Object.keys(localStorage).filter(k => k.startsWith('mq-')).forEach(k => localStorage.removeItem(k)); } catch (_) {}
}
