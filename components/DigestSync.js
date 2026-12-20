'use client';
import { useEffect } from 'react';
import { useStore } from '@/lib/useStore';
import { useBrands } from '@/lib/useBrands';

// Garde à jour deux petites données lues par le serveur pour les emails :
// la date du premier contact de chaque marque, et un résumé des gains.
export default function DigestSync() {
  const [brands] = useBrands();
  const [contracts, , cReady] = useStore('contracts', []);
  const [vids, , vReady] = useStore('videos', []);
  const [status, , stReady] = useStore('status', {});
  const [sent, setSent, sReady] = useStore('sent', {});
  const [digest, setDigest, dReady] = useStore('digest', null);

  useEffect(() => {
    if (!sReady || !stReady || !brands.length) return;
    const add = {};
    Object.keys(status).forEach(id => {
      if (['new', 'todo'].includes(status[id]) || sent[id]) return;
      const b = brands.find(x => String(x.id) === id);
      if (b) add[id] = { name: b.name, at: new Date().toISOString() };
    });
    if (Object.keys(add).length) setSent(s => ({ ...add, ...s }));
  }, [sReady, stReady, status, sent, brands, setSent]);

  useEffect(() => {
    if (!cReady || !vReady || !dReady) return;
    let gained = 0, paid = 0;
    contracts.forEach(c => {
      const v = vids.filter(x => x.brand === c.brand);
      const views = v.reduce((a, x) => a + (+x.views || 0), 0);
      const signups = v.reduce((a, x) => a + (+x.signups || 0), 0);
      gained += c.model === 'video' ? c.amount * v.length : c.model === 'views' ? (c.amount * views) / 1000 : c.amount * signups;
      paid += +c.paid || 0;
    });
    const next = { gained: Math.round(gained), paid: Math.round(paid), rest: Math.max(0, Math.round(gained - paid)), contracts: contracts.length, videos: vids.length };
    if (JSON.stringify(next) !== JSON.stringify(digest)) setDigest(next);
  }, [cReady, vReady, dReady, contracts, vids, digest, setDigest]);

  return null;
}
