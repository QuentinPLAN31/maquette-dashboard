'use client';
import { BRANDS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

// Marques de la maquette + celles que l'utilisateur a ajoutées lui-même.
export function useBrands() {
  const [custom, setCustom] = useStore('customBrands', []);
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
  return [[...BRANDS, ...custom], add, addMany];
}
