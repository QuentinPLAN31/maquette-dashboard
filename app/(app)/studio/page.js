'use client';
import { useMemo, useState } from 'react';
import { useBrands } from '@/lib/useBrands';
import ClipVideo from '@/components/ClipVideo';
import { useStore } from '@/lib/useStore';
import { aiWrite, localClips } from '@/lib/writer';
import AiIcon from '@/components/AiIcon';

const STYLES = ['Sous-titres jaunes', 'Sous-titres blancs', 'Zoom lent', 'Musique douce', 'Musique rythmée', 'Cadrage serré'];
const PARTS = [
  ['H', 'Accroches', '5 à 8 secondes', 'La première phrase de ta vidéo. Elle doit donner envie de regarder la suite : parle d’un problème que la personne connaît, pas du produit.'],
  ['C', 'Corps de la vidéo', '20 à 30 secondes', 'Le cœur de la vidéo : une seule idée, expliquée simplement avec tes mots, en phrases courtes.'],
  ['F', 'Appels à l’action', 'environ 5 secondes', 'La fin de la vidéo : dis clairement quoi faire, par exemple « le lien est en bio », et résume l’offre en une phrase.'],
];
const LENGTHS = [['court', 'Court (1 phrase)'], ['moyen', 'Moyen (2 à 3 phrases)'], ['long', 'Long (un paragraphe)']];
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');

export default function Studio() {
  const [all] = useBrands();
  const [name, setName] = useStore('studioBrand', '');
  const [data, setData] = useStore('studio', {});
  const [filmed, setFilmed] = useStore('filmed', {});
  const [profile] = useStore('profile', null);
  const [length, setLength] = useStore('studioLen', 'court');
  const [props, setProps] = useState({ H: [], C: [], F: [] });
  const [busy, setBusy] = useState('');
  const [drafts, setDrafts] = useState({ H: '', C: '', F: '' });
  const [shown, setShown] = useState(24);
  const [note, setNote] = useState('');
  const [hint, setHint] = useState('');
  const [more, setMore] = useState(false);

  const key = slug(name);
  const known = all.find(b => slug(b.name) === key);
  const cur = (data[key] || {});
  const info = { type: (known && known.type) || 'SaaS', pain: '', goal: '', offer: '', ...(cur.info || {}) };
  const clips = g => (cur.clips || {})[g] || [];
  const patch = fn => setData(d => { const c = d[key] || {}; return { ...d, [key]: fn(c) }; });
  const setInfo = (k, v) => patch(c => ({ ...c, info: { ...(c.info || {}), [k]: v } }));
  const brand = { name: name.trim(), ...info };

  const addClip = (g, text) => {
    const t = text.trim(); if (!t || !key) return;
    const n = Math.max(0, ...clips(g).map(c => +c.id.slice(1))) + 1;
    patch(c => ({ ...c, clips: { ...(c.clips || {}), [g]: [...((c.clips || {})[g] || []), { id: g + n, text: t }] } }));
    setDrafts(d => ({ ...d, [g]: '' }));
  };
  const editClip = (g, id, text) => patch(c => ({ ...c, clips: { ...c.clips, [g]: c.clips[g].map(x => (x.id === id ? { ...x, text } : x)) } }));
  const delClip = (g, id) => { patch(c => ({ ...c, clips: { ...c.clips, [g]: c.clips[g].filter(x => x.id !== id) } })); setFilmed(f => ({ ...f, [`${key}-${id}`]: false })); };
  const isOn = id => !!filmed[`${key}-${id}`];
  const toggle = id => setFilmed(f => ({ ...f, [`${key}-${id}`]: !f[`${key}-${id}`] }));
  const on = g => clips(g).filter(c => isOn(c.id));
  const counts = { H: on('H').length, C: on('C').length, F: on('F').length };
  const total = counts.H * counts.C * counts.F;
  const variants = useMemo(() => {
    const out = [];
    on('H').forEach(h => on('C').forEach(c => on('F').forEach(f => out.push([h.id, c.id, f.id]))));
    return out;
  }, [filmed, data, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const propose = async g => {
    if (!name.trim()) return;
    setBusy(g);
    const used = [...clips(g).map(c => c.text), ...props[g]];
    const r = await aiWrite({ kind: 'clip', part: g, brand, profile: profile && { first: profile.first || profile.name, audience: profile.audience, themes: profile.themes }, length, count: 3, used },
      () => localClips({ part: g, brand, length, count: 3, used }));
    setProps(p => ({ ...p, [g]: [...p[g], ...r.items] }));
    setHint(r.items.length ? '' : g);
    setBusy('');
  };
  const use = (g, t) => { addClip(g, t); setProps(p => ({ ...p, [g]: p[g].filter(x => x !== t) })); };

  return (
    <>
      <h1>Studio</h1>
      <p className="muted">Tu écris et tu tournes tes clips une seule fois. Les parties s’assemblent toutes seules : chaque nouveau clip crée aussitôt toutes les vidéos associées.</p>

      <div className="card">
        <h2>1. Pour quelle marque ?</h2>
        <div className="row">
          <div><label>Nom de la marque</label>
            <input list="stu-brands" value={name} onChange={e => { setName(e.target.value); setProps({ H: [], C: [], F: [] }); setNote(''); }} placeholder="Tape un nom ou choisis dans ta liste" />
            <datalist id="stu-brands">{all.slice(0, 300).map(b => <option key={b.id} value={b.name} />)}</datalist></div>
          <div style={{ flex: '0 0 170px' }}><label>Type</label>
            <select value={info.type} onChange={e => setInfo('type', e.target.value)}><option value="SaaS">SaaS</option><option value="E-com">E-commerce</option></select></div>
          <div style={{ flex: '0 0 230px' }}><label>Longueur des textes</label>
            <select value={length} onChange={e => setLength(e.target.value)}>{LENGTHS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        </div>
        <button type="button" className={'stu-toggle' + (more ? ' open' : '')} onClick={() => setMore(m => !m)} aria-expanded={more}>
          <span><b>Ajouter des détails sur le produit</b><small>Facultatif. Plus tu en dis, plus les propositions de l’IA sont précises.</small></span>
          <em>{more ? 'Masquer' : 'Afficher'}<i aria-hidden="true">▾</i></em>
        </button>
        {more && (
          <div className="row" style={{ marginTop: 12 }}>
            <div><label>Problème que résout le produit</label><input value={info.pain} onChange={e => setInfo('pain', e.target.value)} placeholder="perdre du temps sur la facturation" /></div>
            <div><label>Objectif de l’utilisateur</label><input value={info.goal} onChange={e => setInfo('goal', e.target.value)} placeholder="facturer un client en deux minutes" /></div>
            <div><label>Offre</label><input value={info.offer} onChange={e => setInfo('offer', e.target.value)} placeholder="un essai gratuit de 14 jours" /></div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>2. Tes parties</h2>
        {!name.trim() && <p className="muted" style={{ marginTop: 0 }}>Entre le nom de la marque ci-dessus pour commencer. Tu verras ensuite chaque partie à remplir : accroches, corps de la vidéo, appels à l’action.</p>}
        {PARTS.map(([g, title, dur, tip]) => (
          <div key={g} className="part stu-part">
            <div className="stu-head">
              <div><b>{title}</b> <span className="tag">{dur}</span> {clips(g).length > 0 && <span className="tag">{counts[g]}/{clips(g).length} filmés</span>}
                <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>{tip}</p></div>
              <button className="btn sm ai-btn" disabled={!name.trim() || busy === g} onClick={() => propose(g)}><AiIcon />{busy === g ? 'Rédaction…' : 'Proposer avec l’IA'}</button>
            </div>

            {hint === g && <p className="muted" style={{ margin: '4px 0 10px' }}>Pas assez d’éléments pour proposer un texte. Ouvre « Ajouter des détails sur le produit » en haut (problème, objectif, offre), puis réessaie.</p>}
            {props[g].length > 0 && (
              <div className="stu-props">
                <small>Propositions : garde celles qui te plaisent, tu pourras les modifier.</small>
                {props[g].map(t => (
                  <div key={t} className="stu-prop"><p>{t}</p>
                    <div><button className="btn sm" onClick={() => use(g, t)}>Utiliser</button> <button className="btn sm ghost" onClick={() => setProps(p => ({ ...p, [g]: p[g].filter(x => x !== t) }))}>Ignorer</button></div></div>))}
              </div>
            )}

            {clips(g).map(c => (
              <div key={c.id} className="stu-clip">
                <div className="clip">
                  <input type="checkbox" checked={isOn(c.id)} onChange={() => toggle(c.id)} style={{ marginTop: 8 }} title="Marquer comme filmé" />
                  <div style={{ flex: 1 }}><span className="tag">{c.id}</span>
                    <textarea value={c.text} onChange={e => editClip(g, c.id, e.target.value)} style={{ minHeight: 64, marginTop: 6 }} /></div>
                  <button className="ct-del" onClick={() => delClip(g, c.id)}>Supprimer</button>
                </div>
                <div style={{ marginLeft: 26 }}>
                  <ClipVideo id={`${key}-${c.id}`} text={c.text} title={`${c.id} · ${name}`} onImported={() => setFilmed(f => ({ ...f, [`${key}-${c.id}`]: true }))} onRemoved={() => setFilmed(f => ({ ...f, [`${key}-${c.id}`]: false }))} />
                </div>
              </div>))}

            {name.trim() && (
              <div style={{ marginTop: 10 }}>
                <textarea placeholder={clips(g).length ? 'Écris un autre texte à filmer…' : 'Écris ton premier texte ici, ou demande des propositions à l’IA…'} value={drafts[g]} onChange={e => setDrafts(d => ({ ...d, [g]: e.target.value }))} />
                <button className="btn sm" style={{ marginTop: 8 }} disabled={!drafts[g].trim()} onClick={() => addClip(g, drafts[g])}>+ Ajouter ce clip</button>
              </div>
            )}
          </div>))}
      </div>

      {name.trim() && (
        <div className="card">
          <h2>3. Tes vidéos</h2>
          <p style={{ marginTop: 0 }}><b style={{ fontSize: 22 }}>{total}</b> <span className="muted">vidéo{total > 1 ? 's' : ''} générée{total > 1 ? 's' : ''} automatiquement ({counts.H} accroches × {counts.C} corps × {counts.F} appels à l’action)</span></p>
          {note && <div className="msg">{note}</div>}
          {total === 0 && <p className="muted">Filme (ou coche « filmé ») au moins un clip dans chaque partie : les vidéos apparaissent toutes seules.</p>}
          {total > 0 && <>
            <p className="muted" style={{ marginTop: 0 }}>Chaque vidéo a ses propres sous-titres, sa musique et son cadrage, pour éviter les contenus identiques.</p>
            <div className="variants">{variants.slice(0, shown).map(([h, c, f], n) => (
              <div className="variant" key={h + c + f}>
                <b>Vidéo {n + 1}</b>
                <span className="tag">{h}</span> <span className="tag">{c}</span> <span className="tag">{f}</span>
                <div className="muted" style={{ marginTop: 6 }}>{STYLES[n % STYLES.length]} · {STYLES[(n + 3) % STYLES.length]}</div>
              </div>))}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {variants.length > shown && <button className="btn sm ghost" onClick={() => setShown(shown + 24)}>Voir plus ({variants.length - shown} autres)</button>}
              <button className="btn sm" onClick={() => setNote(`Export lancé : ${total} vidéos prêtes à publier.`)}>Tout exporter</button>
            </div>
          </>}
        </div>
      )}
    </>
  );
}
