'use client';
import { useMemo, useState } from 'react';
import { BRANDS, HOOKS, BODIES, CTAS, fill } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import Prompter from '@/components/Prompter';

const STYLES = ['Sous-titres jaunes', 'Sous-titres blancs', 'Zoom lent', 'Musique douce', 'Musique rythmée', 'Cadrage serré'];

export default function Studio() {
  const [brandId, setBrandId] = useState(1);
  const brand = BRANDS.find(b => b.id === +brandId);
  const [generated, setGenerated] = useState(false);
  const [filmed, setFilmed] = useStore('filmed', {});
  const [pr, setPr] = useState(null);
  const [made, setMade] = useState(false);

  const groups = useMemo(() => [
    ['H', 'Accroches (5 à 8 s)', HOOKS], ['C', 'Corps de la vidéo (20 à 30 s)', BODIES], ['F', 'Appels à l’action (5 s)', CTAS],
  ], []);
  const key = (g, i) => `${brand.id}-${g}${i + 1}`;
  const count = g => (g === 'H' ? HOOKS : g === 'C' ? BODIES : CTAS).filter((_, i) => filmed[key(g, i)]).length;
  const total = count('H') * count('C') * count('F');
  const variants = useMemo(() => {
    const out = [];
    HOOKS.forEach((_, h) => BODIES.forEach((_, c) => CTAS.forEach((_, f) => {
      if (filmed[key('H', h)] && filmed[key('C', c)] && filmed[key('F', f)]) out.push([h, c, f]);
    })));
    return out;
  }, [filmed, brand.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const minutes = 6 + 2 * (HOOKS.length + BODIES.length + CTAS.length - 6);

  return (
    <>
      <h1>Studio</h1>
      <p className="muted">Tu tournes une seule fois. L’outil combine les clips en dizaines de vidéos différentes.</p>

      <div className="card">
        <h2>1. Choisis la marque</h2>
        <div className="row">
          <div><label>Marque</label><select value={brandId} onChange={e => { setBrandId(e.target.value); setGenerated(false); setMade(false); }}>{BRANDS.map(b => <option key={b.id} value={b.id}>{b.name} ({b.type})</option>)}</select></div>
          <div><label>Problème que résout le produit</label><input value={brand.pain} readOnly /></div>
          <div><label>Offre</label><input value={brand.offer} readOnly /></div>
          <div className="fit"><button className="btn coral" onClick={() => setGenerated(true)}>Générer mon plan de tournage</button></div>
        </div>
      </div>

      {generated && (
        <div className="card">
          <h2>2. Tourne tes clips</h2>
          <p className="muted" style={{ marginTop: 0 }}>Environ {minutes} minutes de tournage. Ouvre le prompteur, lis le texte face caméra, puis coche le clip une fois filmé.</p>
          {groups.map(([g, title, arr]) => (
            <div key={g} style={{ marginBottom: 14 }}>
              <b>{title}</b> <span className="tag">{count(g)}/{arr.length} filmés</span>
              {arr.map((t, i) => {
                const k = key(g, i), txt = fill(t, brand);
                return (
                  <div className="clip" key={k}>
                    <input type="checkbox" checked={!!filmed[k]} onChange={() => setFilmed(f => ({ ...f, [k]: !f[k] }))} style={{ marginTop: 5 }} />
                    <div style={{ flex: 1 }}><span className="tag">{g}{i + 1}</span><p className={filmed[k] ? 'done' : ''}>{txt}</p></div>
                    <button className="btn sm ghost" onClick={() => setPr({ text: txt, title: `${g}${i + 1} · ${brand.name}` })}>Prompteur</button>
                  </div>);
              })}
            </div>))}
        </div>
      )}

      {generated && (
        <div className="card">
          <h2>3. Variantes</h2>
          <p style={{ marginTop: 0 }}><b style={{ fontSize: 22 }}>{total}</b> <span className="muted">vidéo{total > 1 ? 's' : ''} possible{total > 1 ? 's' : ''} ({count('H')} accroches × {count('C')} corps × {count('F')} appels à l’action)</span></p>
          {total === 0 && <p className="muted">Coche au moins un clip dans chaque catégorie pour voir apparaître les variantes.</p>}
          {total > 0 && <>
            <button className="btn" onClick={() => setMade(true)}>Générer les {total} vidéos</button>
            {made && <>
              <div className="msg">Montage simulé : sous-titres, coupes, musique et cadrage différents pour chaque vidéo, afin d’éviter les contenus identiques.</div>
              <div className="variants">{variants.slice(0, 24).map(([h, c, f], n) => (
                <div className="variant" key={n}>
                  <b>Vidéo {n + 1}</b>
                  <span className="tag">H{h + 1}</span> <span className="tag">C{c + 1}</span> <span className="tag">F{f + 1}</span>
                  <div className="muted" style={{ marginTop: 6 }}>{STYLES[n % STYLES.length]} · {STYLES[(n + 3) % STYLES.length]}</div>
                </div>))}</div>
              {variants.length > 24 && <p className="muted">… et {variants.length - 24} autres.</p>}
            </>}
          </>}
        </div>
      )}
      {pr && <Prompter text={pr.text} title={pr.title} onClose={() => setPr(null)} />}
    </>
  );
}
