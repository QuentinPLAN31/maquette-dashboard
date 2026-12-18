'use client';
import { BRANDS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { FEATURED } from '@/lib/featured';
import { useEffect, useMemo, useState } from 'react';

// Marques importées (Product Hunt + Wikidata), chargées une seule fois depuis /data/brands.json.
let cache = null, pending = null;
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 1000000 + (Math.abs(h) % 2000000000); };
function load() {
  if (cache) return Promise.resolve(cache);
  if (!pending) pending = fetch('/data/brands.json').then(r => r.json()).then(j => {
    const seen = new Set();
    cache = j.rows.map(r => {
      const [name, t, e, score, desc, site, country, year, votes, ph, mail, mail2, soc, lang] = r;
      const [ig, tt, li, x, yt] = (soc || []).map(u => (u ? 'https://' + (u.includes('.') ? '' : '') + u : ''));
      let id = hash(name); while (seen.has(id)) id++; seen.add(id);
      const theme = j.themes[t];
      const sub = desc || site || '';
      return { id, name, type: e ? 'E-com' : 'SaaS', theme, score, followers: 0, ads: 0, handle: ig ? '@' + ig.split('/').pop().replace('@', '') : '', sub: sub.length > 70 ? sub.slice(0, 68) + '…' : sub, desc, site, country, year, votes, ph, email: mail || false, emailAddr: mail || '', emails: [mail, ...(mail2 || [])].filter(Boolean), lang: lang || '', links: Object.fromEntries(Object.entries({ instagram: ig, tiktok: tt, linkedin: li, x, youtube: yt }).filter(([, v]) => v)), pain: '', goal: '', offer: '', status: 'new', imported: true, socials: [ig && 'Instagram', tt && 'TikTok', li && 'LinkedIn', x && 'X', yt && 'YouTube'].filter(Boolean), hay: norm([name, desc, theme, site, country, e ? 'e-commerce boutique' : 'saas logiciel application'].join(' ')) };
    });
    return cache;
  }).catch(() => { pending = null; return []; });
  return pending;
}

// Marques de la maquette + celles que l'utilisateur a ajoutées lui-même.
export function useBrands() {
  const [custom, setCustom] = useStore('customBrands', []);
  const [emails, setEmails] = useStore('brandEmails', {});
  const [imp, setImp] = useState(cache);
  useEffect(() => { let on = true; load().then(r => { if (on) setImp(r); }); return () => { on = false; }; }, []);
  const withFeat = useMemo(() => {
    const base = imp && imp.length ? imp : BRANDS;
    if (!FEATURED.length) return base;
    const byKey = new Map(FEATURED.map(f => [norm(f.name).replace(/[^a-z0-9]/g, ''), f]));
    const seenK = new Set();
    const out = base.map(b => {
      const k = norm(b.name).replace(/[^a-z0-9]/g, ''); const f = byKey.get(k);
      if (!f) return b; seenK.add(k);
      return { ...b, featured: true, ...(f.desc ? { desc: f.desc, sub: f.desc } : {}), ...(f.site ? { site: f.site } : {}) };
    });
    byKey.forEach((f, k) => {
      if (seenK.has(k)) return;
      const links = Object.fromEntries(['instagram', 'tiktok', 'linkedin', 'x', 'youtube'].filter(n => f[n]).map(n => [n, f[n]]));
      out.push({ id: hash(f.name), name: f.name, type: f.type || 'SaaS', theme: f.theme || 'Productivité', score: 99, followers: 0, ads: 0, handle: '', sub: f.desc || f.site || '', desc: f.desc || '', site: f.site || '', country: '', year: 0, votes: 0, ph: '', email: f.email || false, emailAddr: f.email || '', emails: f.email ? [f.email] : [], lang: 'fr', links, pain: '', goal: '', offer: '', status: 'new', imported: true, featured: true, socials: Object.keys(links).map(n => ({ instagram: 'Instagram', tiktok: 'TikTok', linkedin: 'LinkedIn', x: 'X', youtube: 'YouTube' })[n]), hay: norm([f.name, f.desc, f.theme, f.site].join(' ')) });
    });
    return out;
  }, [imp]);
  const merged = useMemo(() => [...withFeat, ...custom].map(b => (emails[b.id] ? { ...b, email: true, emailAddr: emails[b.id] } : b)), [imp, custom, emails]);
  const addMany = list => {
    const base = 100 + Date.now() % 1000000;
    const items = list.map((x, i) => ({ id: base + i, name: x.name, type: x.type, theme: x.theme || '', followers: x.followers || 0, ads: x.ads || 0, score: x.score || 50, handle: x.handle || '@' + x.name.toLowerCase().replace(/[^a-z0-9]+/g, ''), pain: '', goal: '', offer: '', email: !!x.email, status: 'new', custom: true, socials: x.socials || [] }));
    setCustom(c => [...c, ...items]);
    return items;
  };
  const add = (name, type = 'SaaS', email = '') => {
    const id = 100 + Date.now() % 1000000;
    const b = { id, name: name.trim(), type, followers: 0, ads: 0, score: 50, handle: '@' + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, ''), pain: '', goal: '', offer: '', email: !!email.trim(), emailAddr: email.trim(), status: 'new', custom: true, socials: [] };
    setCustom(c => [...c, b]);
    return b;
  };
  return [merged, add, addMany, { loading: !imp, setEmail: (id, v) => setEmails(m => ({ ...m, [id]: v.trim() })) }];
}
