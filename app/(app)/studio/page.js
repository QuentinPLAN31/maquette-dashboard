'use client';
import { useMemo, useState } from 'react';
import { useBrands } from '@/lib/useBrands';
import ClipVideo from '@/components/ClipVideo';
import { useStore } from '@/lib/useStore';
import { aiWrite, localClips, TONES } from '@/lib/writer';
import { SAMPLE_CONTRACTS } from '@/lib/mock';
import { getVideo } from '@/lib/videoDb';
import { assemble, download } from '@/lib/assemble';
import Link from 'next/link';
import AiIcon from '@/components/AiIcon';

const PARTS = [
  ['H', 'Accroches', '5 à 8 secondes', 'La première phrase de ta vidéo. Elle doit donner envie de regarder la suite : parle d’un problème que la personne connaît, pas du produit.'],
  ['C', 'Corps de la vidéo', '20 à 30 secondes', 'Le cœur de la vidéo : une seule idée, expliquée simplement avec tes mots, en phrases courtes.'],
  ['F', 'Appels à l’action', 'environ 5 secondes', 'La fin de la vidéo : dis clairement quoi faire, par exemple « le lien est en bio », et résume l’offre en une phrase.'],
];
const LENGTHS = [['court', 'Court (1 phrase)'], ['moyen', 'Moyen (2 à 3 phrases)'], ['long', 'Long (un paragraphe)']];
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');

export default function Studio() {
  const [all] = useBrands();
  const [contracts] = useStore('contracts', SAMPLE_CONTRACTS);
  const [name0, setName] = useStore('studioBrand', '');
  const names = [...new Set(contracts.map(c => c.brand).filter(Boolean))];
  const name = names.includes(name0) ? name0 : '';
  const [captions, setCaptions] = useStore('studioCaptions', true);
  const [mk, setMk] = useState(null);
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
  const info = { type: (known && known.type) || 'SaaS', tone: 'Décontracté', pain: '', goal: '', offer: '', ...(cur.info || {}) };
  const clips = g => (cur.clips || {})[g] || [];
  const patch = fn => setData(d => { const c = d[key] || {}; return { ...d, [key]: fn(c) }; });
  const setInfo = (k, v) => patch(c => ({ ...c, info: { ...(c.info || {}), [k]: v } }));
  const brand = { name: name.trim(), about: known ? [known.desc, known.theme && 'univers ' + known.theme].filter(Boolean).join(' ; ') : '', ...info };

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
  const make = async (ids, n) => {
    setNote('');
    try {
      const parts = [];
      for (const id of ids) {
        const blob = await getVideo('clip-' + key + '-' + id);
        if (!blob) { setNote('Le clip ' + id + ' n’a pas encore de vidéo : filme-le avec le prompteur ou importe le fichier, puis réessaie.'); return false; }
        parts.push({ blob, text: (clips(id[0]).find(x => x.id === id) || {}).text });
      }
      const label = 'Vidéo ' + n + ' en cours d’assemblage…';
      setMk({ label, p: 0 });
      const out = await assemble({ parts, captions, onProgress: p => setMk({ label, p }) });
      download(out, name.replace(/\s+/g, '-') + '-video-' + n + '-' + ids.join('-'));
      setMk(null); setNote('✓ Vidéo ' + n + ' téléchargée dans le dossier Téléchargements de ton appareil.');
      return true;
    } catch (e) { setMk(null); setNote(e && e.message ? e.message : 'L’assemblage a échoué.'); return false; }
  };
  const use = (g, t) => { addClip(g, t); setProps(p => ({ ...p, [g]: p[g].filter(x => x !== t) })); };

  return (
    <>
      <h1>Studio</h1>
      <p className="muted">Tu écris et tu tournes tes clips une seule fois. Les parties s’assemblent toutes seules : chaque nouveau clip crée aussitôt toutes les vidéos associées.</p>

      <div className="stu-tip"><span style={{ fontSize: 22 }}>💡</span><div><b>Inspire-toi, mais reste toi-même.</b> Regarde les vidéos que la marque publie déjà (ton, rythme, humour) pour trouver ton angle. L’IA s’en sert pour proposer des textes dans le style choisi ci-dessous, mais tu peux aussi écrire dans ton propre style : ça marche tout aussi bien.</div></div>

      <div className="card">
        <h2>1. Pour quelle marque ?</h2>
        <div className="row">
          <div><label>Marque (parmi tes contrats)</label>
            <select value={name} onChange={e => { setName(e.target.value); setProps({ H: [], C: [], F: [] }); setNote(''); }}>
              <option value="">{names.length ? 'Choisis une marque…' : 'Aucun contrat pour le moment'}</option>
              {names.map(n => <option key={n} value={n}>{n}</option>)}</select></div>
          <div style={{ flex: '0 0 170px' }}><label>Type</label>
            <select value={info.type} onChange={e => setInfo('type', e.target.value)}><option value="SaaS">SaaS</option><option value="E-com">E-commerce</option></select></div>
          <div style={{ flex: '0 0 190px' }}><label>Style de la marque</label>
            <select value={info.tone} onChange={e => setInfo('tone', e.target.value)}>{TONES.map(t => <option key={t}>{t}</option>)}</select></div>
          <div style={{ flex: '0 0 220px' }}><label>Longueur des textes</label>
            <select value={length} onChange={e => setLength(e.target.value)}>{LENGTHS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        </div>
        {!names.length && <p className="muted" style={{ margin: '10px 0 0' }}>Le Studio travaille pour les marques avec lesquelles tu as un contrat. <Link href="/resultats" style={{ color: '#2c47f0', fontWeight: 700 }}>Crée d’abord un contrat dans Résultats →</Link></p>}
        <button type="button" className={'stu-toggle' + (more ? ' open' : '')} onClick={() => setMore(m => !m)} aria-expanded={more}>
          <span><b>Ajouter des détails sur le produit</b><small>Facultatif. Plus tu en dis (problème, objectif, offre), plus les propositions de l’IA collent à la marque.</small></span>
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
        {!name.trim() && <p className="muted" style={{ marginTop: 0 }}>Choisis une marque ci-dessus pour commencer. Tu verras ensuite chaque partie à remplir : accroches, corps de la vidéo, appels à l’action.</p>}
        {PARTS.map(([g, title, dur, tip]) => (
          <div key={g} className="part stu-part">
            <div className="stu-head">
              <div><b>{title}</b> <span className="tag">{dur}</span> {clips(g).length > 0 && <span className="tag">{counts[g]}/{clips(g).length} filmés</span>}
                <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>{tip}</p></div>
              <button className="btn sm ai-btn" disabled={!name.trim() || busy === g} onClick={() => propose(g)}><AiIcon />{busy === g ? 'Rédaction…' : 'Proposer avec l’IA'}</button>
            </div>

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
          <p style={{ marginTop: 0 }}><b style={{ fontSize: 26 }}>{total}</b> <span className="muted">vidéo{total > 1 ? 's' : ''} possible{total > 1 ? 's' : ''} ({counts.H} accroches × {counts.C} corps × {counts.F} appels à l’action)</span></p>
          {note && <div className="msg">{note}</div>}
          {total === 0 && <p className="muted">Filme au moins un clip dans chaque partie : les vidéos apparaissent toutes seules.</p>}
          {total > 0 && <>
            <div className="vbar">
              <span><b>Où vont-elles ?</b> Le bouton assemble les 3 clips en une seule vidéo et la télécharge dans le dossier Téléchargements de cet appareil. Elle n’est envoyée nulle part : tu la publies ensuite toi-même sur TikTok, Instagram ou YouTube.</span>
              <label><input type="checkbox" checked={captions} onChange={e => setCaptions(e.target.checked)} style={{ width: 'auto' }} /> Sous-titres jaunes (le texte du clip)</label>
            </div>
            {mk && <div className="vbar" style={{ background: '#eef2ff' }}><b>{mk.label}</b><div className="cam-bar-prog"><i style={{ width: Math.round(mk.p * 100) + '%' }} /></div><span className="muted">{Math.round(mk.p * 100)} %</span></div>}
            <div className="vgrid">{variants.slice(0, shown).map(([h, c, f], n) => (
              <div className="vcard" key={h + c + f}>
                <div className="vcard-h"><b>Vidéo {n + 1}</b><span>{h} · {c} · {f}</span></div>
                <div className="vcard-b">
                  {[['H', h], ['C', c], ['F', f]].map(([g, id]) => (<div className="vpart" key={id}><i className={g}>{g}</i><p>{(clips(g).find(x => x.id === id) || {}).text}</p></div>))}
                </div>
                <div className="vcard-f"><small>Montage : {h} puis {c} puis {f}</small>
                  <button className="btn sm" disabled={!!mk} onClick={() => make([h, c, f], n + 1)}>Assembler et télécharger</button></div>
              </div>))}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              {variants.length > shown && <button className="btn sm ghost" onClick={() => setShown(shown + 24)}>Voir plus ({variants.length - shown} autres)</button>}
              <button className="btn sm" disabled={!!mk} onClick={async () => { for (let n = 0; n < variants.length; n++) { const ok = await make(variants[n], n + 1); if (!ok) break; } }}>Tout assembler ({total})</button>
            </div>
          </>}
        </div>
      )}
    </>
  );
}
