'use client';
import { useMemo, useState } from 'react';
import { TEMPLATES, EXTRA, fill } from '@/lib/mock';
import { useBrands } from '@/lib/useBrands';
import ClipVideo from '@/components/ClipVideo';
import { useStore } from '@/lib/useStore';
import Prompter from '@/components/Prompter';
import Example from '@/components/Example';

const STYLES = ['Sous-titres jaunes', 'Sous-titres blancs', 'Zoom lent', 'Musique douce', 'Musique rythmée', 'Cadrage serré'];
const PARTS = [
  ['H', 'Accroches (5 à 8 s)', 'hook.mp4', 'Exemple d’accroche', ['Capte l’attention dès les 2 premières secondes.', 'Parle du problème, pas du produit.', 'Regarde la caméra et commence directement, sans introduction.']],
  ['C', 'Corps de la vidéo (20 à 30 s)', 'body.mp4', 'Exemple de corps', ['Une seule idée, montrée avec l’écran ou le produit.', 'Raconte ton usage réel, avec tes mots.', 'Phrases courtes et rythme rapide.']],
  ['F', 'Appels à l’action (5 s)', 'cta.mp4', 'Exemple d’appel à l’action', ['Dis exactement quoi faire : le lien est en bio.', 'Mentionne l’offre en une phrase.', 'Ajoute « Collaboration commerciale » dans la légende.']],
];
const OTHER = { id: 0, name: '', type: 'SaaS', pain: '', goal: '', offer: '' };

export default function Studio() {
  const [all] = useBrands();
  const [brandId, setBrandId] = useState(1);
  const [info, setInfo] = useStore('brandInfo', {});
  const base = brandId === 0 ? OTHER : all.find(b => b.id === +brandId) || all[0];
  const brand = { ...base, ...(info[brandId] || {}) };
  const setField = (k, v) => setInfo(i => ({ ...i, [brandId]: { ...(i[brandId] || {}), [k]: v } }));
  const complete = brand.name.trim() && brand.pain.trim() && brand.goal.trim() && brand.offer.trim();

  const [generated, setGenerated] = useState(false);
  const [filmed, setFilmed] = useStore('filmed', {});
  const [custom, setCustom] = useStore('custom', {});
  const [drafts, setDrafts] = useState({ H: '', C: '', F: '' });
  const [pr, setPr] = useState(null);
  const [note, setNote] = useState('');
  const [shown, setShown] = useState(24);

  const T = TEMPLATES[brand.type] || TEMPLATES.SaaS;
  const clips = g => {
    const mine = (custom[brandId] || {})[g] || [];
    return [...T[g].map((t, i) => ({ id: `${g}${i + 1}`, text: fill(t, brand) })), ...mine.map((t, i) => ({ id: `${g}${T[g].length + i + 1}`, text: t }))];
  };
  const isOn = id => !!filmed[`${brandId}-${id}`];
  const toggle = id => setFilmed(f => ({ ...f, [`${brandId}-${id}`]: !f[`${brandId}-${id}`] }));
  const on = g => clips(g).filter(c => isOn(c.id));
  const counts = { H: on('H').length, C: on('C').length, F: on('F').length };
  const total = counts.H * counts.C * counts.F;
  const variants = useMemo(() => {
    const out = [];
    on('H').forEach(h => on('C').forEach(c => on('F').forEach(f => out.push([h.id, c.id, f.id]))));
    return out;
  }, [filmed, custom, brandId, info]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = (g, text) => {
    const t = text.trim();
    if (!t) return;
    const nId = clips(g).length + 1;
    const others = ['H', 'C', 'F'].filter(x => x !== g).reduce((p, x) => p * counts[x], 1);
    setCustom(c => ({ ...c, [brandId]: { ...(c[brandId] || {}), [g]: [...((c[brandId] || {})[g] || []), t] } }));
    setFilmed(f => ({ ...f, [`${brandId}-${g}${nId}`]: true }));
    setDrafts(d => ({ ...d, [g]: '' }));
    setNote(others ? `+${others} nouvelle${others > 1 ? 's' : ''} vidéo${others > 1 ? 's' : ''} générée${others > 1 ? 's' : ''} automatiquement (${g}${nId}).` : `Clip ${g}${nId} ajouté. Les vidéos apparaîtront dès que les trois parties auront au moins un clip.`);
  };
  const suggest = g => {
    const used = new Set(clips(g).map(c => c.text));
    const next = (EXTRA[brand.type] || EXTRA.SaaS)[g].map(t => fill(t, brand)).find(t => !used.has(t));
    setDrafts(d => ({ ...d, [g]: next || 'Plus d’idée automatique : écris la tienne ici.' }));
  };
  const minutes = 6 + 2 * (clips('H').length + clips('C').length + clips('F').length - 6);

  return (
    <>
      <h1>Studio</h1>
      <p className="muted">Tu tournes tes clips une seule fois. Les parties s’assemblent toutes seules : chaque nouveau clip crée aussitôt toutes les vidéos associées.</p>

      <div className="card">
        <h2>1. Décris la marque et son offre</h2>
        <div className="row">
          <div><label>Marque</label>
            <select value={brandId} onChange={e => { setBrandId(+e.target.value); setGenerated(false); setNote(''); setShown(24); }}>
              {all.map(b => <option key={b.id} value={b.id}>{b.name} ({b.type})</option>)}
              <option value={0}>Autre marque…</option>
            </select></div>
          {brandId === 0 && <div><label>Nom de ta marque</label><input value={brand.name} onChange={e => setField('name', e.target.value)} placeholder="Ex : Ma marque" /></div>}
          <div style={{ flex: '0 0 150px' }}><label>Type</label>
            <select value={brand.type} onChange={e => setField('type', e.target.value)}><option value="SaaS">SaaS</option><option value="E-com">E-commerce</option></select></div>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <div><label>Problème que résout le produit <span className="muted">(commence par un verbe)</span></label><input value={brand.pain} onChange={e => setField('pain', e.target.value)} placeholder="perdre du temps sur la facturation" /></div>
          <div><label>Objectif de l’utilisateur <span className="muted">(commence par un verbe)</span></label><input value={brand.goal} onChange={e => setField('goal', e.target.value)} placeholder="facturer un client en deux minutes" /></div>
          <div><label>Offre <span className="muted">(avec « un », « le »…)</span></label><input value={brand.offer} onChange={e => setField('offer', e.target.value)} placeholder="un essai gratuit de 14 jours" /></div>
        </div>
        <div style={{ marginTop: 12 }}>
          <button className="btn coral" disabled={!complete} onClick={() => setGenerated(true)}>Générer mon plan de tournage</button>
          {!complete && <span className="muted" style={{ marginLeft: 12 }}>Remplis les quatre champs pour générer le plan.</span>}
        </div>
      </div>

      {generated && complete && (
        <div className="card">
          <h2>2. Tourne tes clips</h2>
          <p className="muted" style={{ marginTop: 0 }}>Textes adaptés à {brand.name} ({brand.type === 'E-com' ? 'e-commerce' : 'SaaS'}) et à son offre. Environ {minutes} minutes de tournage : ouvre le prompteur, lis le texte face caméra, puis coche « filmé ». Tu peux ajouter autant de clips que tu veux dans chaque partie.</p>
          {PARTS.map(([g, title, file, exLabel, tips]) => (
            <div key={g} className="part">
              <div>
                <Example file={file} type={brand.type} label={exLabel} />
                <div className="muted" style={{ fontSize: 12.5, marginTop: 6, textAlign: 'center' }}>{exLabel} · {brand.type === 'E-com' ? 'e-commerce' : 'SaaS'}</div>
              </div>
              <div className="clips">
                <b>{title}</b> <span className="tag">{counts[g]}/{clips(g).length} filmés</span>
                <ul className="tips">{tips.map(t => <li key={t}>{t}</li>)}</ul>
                {clips(g).map(c => (
                  <div key={c.id}>
                  <div className="clip">
                    <input type="checkbox" checked={isOn(c.id)} onChange={() => toggle(c.id)} style={{ marginTop: 5 }} />
                    <div style={{ flex: 1 }}><span className="tag">{c.id}</span><p className={isOn(c.id) ? 'done' : ''}>{c.text}</p></div>
                    <button className="btn sm ghost" onClick={() => setPr({ text: c.text, title: `${c.id} · ${brand.name}` })}>Prompteur</button>
                  </div>
                  <div style={{ marginLeft: 26, marginBottom: 6 }}>
                    <ClipVideo id={`${brandId}-${c.id}`} onImported={() => setFilmed(f => ({ ...f, [`${brandId}-${c.id}`]: true }))} onRemoved={() => setFilmed(f => ({ ...f, [`${brandId}-${c.id}`]: false }))} />
                  </div>
                  </div>))}
                <div style={{ marginTop: 10 }}>
                  <textarea placeholder="Écris un nouveau texte à filmer…" value={drafts[g]} onChange={e => setDrafts(d => ({ ...d, [g]: e.target.value }))} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                    <button className="btn sm" disabled={!drafts[g].trim()} onClick={() => add(g, drafts[g])}>+ Ajouter ce clip</button>
                    <button className="btn sm ghost" onClick={() => suggest(g)}>Suggérer une idée</button>
                  </div>
                </div>
              </div>
            </div>))}
        </div>
      )}

      {generated && complete && (
        <div className="card">
          <h2>3. Tes vidéos</h2>
          <p style={{ marginTop: 0 }}><b style={{ fontSize: 22 }}>{total}</b> <span className="muted">vidéo{total > 1 ? 's' : ''} générée{total > 1 ? 's' : ''} automatiquement ({counts.H} accroches × {counts.C} corps × {counts.F} appels à l’action)</span></p>
          {note && <div className="msg">{note}</div>}
          {total === 0 && <p className="muted">Coche au moins un clip dans chaque partie : les vidéos apparaissent toutes seules.</p>}
          {total > 0 && <>
            <p className="muted" style={{ marginTop: 0 }}>Chaque vidéo a ses propres sous-titres, sa musique et son cadrage, pour éviter les contenus identiques (simulation).</p>
            <div className="variants">{variants.slice(0, shown).map(([h, c, f], n) => (
              <div className="variant" key={h + c + f}>
                <b>Vidéo {n + 1}</b>
                <span className="tag">{h}</span> <span className="tag">{c}</span> <span className="tag">{f}</span>
                <div className="muted" style={{ marginTop: 6 }}>{STYLES[n % STYLES.length]} · {STYLES[(n + 3) % STYLES.length]}</div>
              </div>))}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {variants.length > shown && <button className="btn sm ghost" onClick={() => setShown(shown + 24)}>Voir plus ({variants.length - shown} autres)</button>}
              <button className="btn sm" onClick={() => setNote(`Export simulé : ${total} vidéos prêtes à publier.`)}>Tout exporter</button>
            </div>
          </>}
        </div>
      )}
      {pr && <Prompter text={pr.text} title={pr.title} onClose={() => setPr(null)} />}
    </>
  );
}
