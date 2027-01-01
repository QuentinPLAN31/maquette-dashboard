'use client';
import { useState } from 'react';
import { FEATURED } from '@/lib/featured';

const OWN = Object.fromEntries(FEATURED.filter(f => f.logo).map(f => [f.name.toLowerCase(), f.logo]));

const FREE = /^(gmail|yahoo|hotmail|outlook|icloud|proton|protonmail|live|aol|gmx)\./i;
export const logoDomain = b => {
  if (!b) return '';
  if (b.site) return b.site.split('/')[0];
  const m = typeof b.email === 'string' ? b.email : b.emailAddr || '';
  const d = m.split('@')[1] || '';
  return d && !FREE.test(d) ? d : '';
};

// Logo de la marque (icône de son site). Si elle est introuvable, on affiche l'initiale.
export default function CompanyLogo({ brand, size = 36 }) {
  const [bad, setBad] = useState(false);
  const d = logoDomain(brand);
  const st = { width: size, height: size, borderRadius: Math.round(size / 3), fontSize: size * 0.42 };
  const own = brand && (brand.logo || OWN[String(brand.name || '').toLowerCase()]);
  if (own) return <img className="bx-logo" style={{ ...st, objectFit: 'cover' }} alt="" src={own} />;
  if (!d || bad) return <i className="bx-av" style={st}>{(brand.name || '?')[0]}</i>;
  return <img className="bx-logo" style={st} alt="" loading="lazy" src={'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(d) + '&sz=128'} onError={() => setBad(true)} onLoad={e => { if (e.currentTarget.naturalWidth <= 16) setBad(true); }} />;
}
