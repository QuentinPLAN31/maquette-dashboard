'use client';
import { useMemo, useState } from 'react';
import { useBrands } from '@/lib/useBrands';
import { THEMES, GENERAL } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import BrandPanel from '@/components/BrandPanel';

const fmt = n => n.toLocaleString('fr-FR');
const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const LABELS = { new: 'À contacter', contacted: 'Envoyé', followup: 'Relancée', replied: 'A répondu', test: 'Vidéo test', client: 'Contrat', archived: 'Archivée' };
const SORTS = { score: 'Besoin de contenu', followers: 'Abonnés', ads: 'Pubs actives', name: 'Nom (A-Z)' };

export default function Marques() {
  const [all, addBrand] = useBrands();
  const [status, setStatus] = useStore('status', {});
  const [chan] = useStore('channels', {});
  const [openId, setOpenId] = useState(null);
  const [mine, setMine] = useStore('myThemes', null);
  const [theme, setTheme] = useState('Tous');
  const [type, setType] = useState('Tous');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('score');
  const [min, setMin] = useState(0);
  const [onlyEmail, setOnlyEmail] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [sel, setSel] = useState(new Set());
  const [msg, setMsg] = useState('');
  const [add, setAdd] = useState({ type: 'SaaS', email: '' });
  const [pick, setPick] = useState([]);
  const count = t => all.filter(b => b.theme === t).length;
  const st = id => status[id] || 'new';

  const list = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    return all
      .filter(b => type === 'Tous' || b.type === type)
      .filter(b => theme === 'Tous' || b.theme === theme)
      .filter(b => b.score >= min)
      .filter(b => !onlyEmail || b.email)
      .filter(b => !onlyNew || st(b.id) === 'new')
      .filter(b => { const hay = norm([b.name, b.handle, b.theme, b.type === 'E-com' ? 'e-commerce boutique' : 'saas logiciel application', b.pain, b.goal, b.offer].join(' ')); return terms.every(t => hay.includes(t)); })
      .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort]));
  }, [all, theme, type, q, sort, min, onlyEmail, onlyNew, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = id => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); setSel(n); };
  const selectable = list.filter(b => st(b.id) === 'new' && b.email);
  const allOn = selectable.length > 0 && selectable.every(b => sel.has(b.id));
  const send = () => {
    const ids = [...sel].filter(id => st(id) === 'new');
    setStatus(s => ({ ...s, ...Object.fromEntries(ids.map(id => [id, 'contacted'])) }));
    setMsg(`${ids.length} email${ids.length > 1 ? 's' : ''} envoyé${ids.length > 1 ? 's' : ''} (simulation). Suivi dans l’onglet Suivi.`);
    setSel(new Set());
  };
  const create = () => {
    const b = addBrand(q, add.type, add.email);
    setMsg(`« ${b.name} » ajoutée à ta liste.${b.email ? '' : ' Ajoute un email pour pouvoir la contacter.'}`);
    setAdd({ type: add.type, email: '' }); setQ('');
  };
  const reset = () => { setTheme('Tous'); setQ(''); setType('Tous'); setMin(0); setOnlyEmail(false); setOnlyNew(false); setSort('score'); };

  return (
    <>
      <h1>Marques</h1>
      <p className="muted">Des marques qui font déjà de la pub et ont besoin de contenu. Le score estime leur besoin de vidéos. Choisis un thème ou cherche par nom, secteur, problème ou offre (ex. « facturation », « chaussures », « essai gratuit »).</p>
      {msg && <div className="msg">{msg}</div>}
      {mine !== null && (
        <div className="msg">
          {mine.length > 0
            ? <>Tu as choisi une spécialité ({mine.join(', ')}) : ça devrait bien marcher avec des marques de ton domaine. Les autres thèmes restent possibles, mais ce sera plus compliqué.</>
            : <>Tu n’as pas de spécialité : tu peux tout tenter, mais les thèmes plus généralistes ({GENERAL.join(', ')}) devraient mieux marcher pour toi au début.</>}
        </div>
      )}
      {mine === null && (
        <div className="card">
          <h2>Quels thèmes te parlent ?</h2>
          <p className="muted" style={{ marginTop: 0 }}>Choisis les univers pour lesquels tu veux créer du contenu : on te montre d’abord les marques correspondantes. Tu pourras changer plus tard.</p>
          <div className="chips">{THEMES.map(t => <button key={t} className={'chip' + (pick.includes(t) ? ' on' : '')} onClick={() => setPick(p => (p.includes(t) ? p.filter(x => x !== t) : [...p, t]))}>{t} · {count(t)}</button>)}</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button className="btn" disabled={!pick.length} onClick={() => { setMine(pick); if (pick.length === 1) setTheme(pick[0]); }}>Valider mes thèmes ({pick.length})</button>
            <button className="btn ghost" onClick={() => setMine([])}>Peu importe, tout voir</button>
          </div>
        </div>
      )}
      <div className="card">
        <div style={{ marginBottom: 12 }}>
          <label>Thème</label>
          <div className="chips">
            {['Tous', ...THEMES].map(t => <button key={t} className={'chip' + (theme === t ? ' on' : '')} onClick={() => setTheme(t)}>{t === 'Tous' ? `Tous · ${all.length}` : `${t} · ${count(t)}`}{mine && mine.includes(t) ? ' ★' : ''}{mine && !mine.length && GENERAL.includes(t) ? ' ✓' : ''}</button>)}
          </div>
          {mine && <p className="muted" style={{ margin: '8px 0 0' }}>{mine.length ? '★ = tes thèmes. ' : '✓ = thèmes généralistes. '}<button className="btn sm ghost" onClick={() => setMine(null)}>Modifier mes thèmes</button></p>}
        </div>
        <div className="row" style={{ marginBottom: 12 }}>
          <div style={{ flex: 2 }}><label>Recherche</label><input placeholder="Nom, secteur, problème, offre…" value={q} onChange={e => setQ(e.target.value)} /></div>
          <div className="fit"><label>Type</label><div className="chips">{['Tous', 'SaaS', 'E-com'].map(t => <button key={t} className={'chip' + (type === t ? ' on' : '')} onClick={() => setType(t)}>{t}</button>)}</div></div>
          <div><label>Trier par</label><select value={sort} onChange={e => setSort(e.target.value)}>{Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          <div><label>Besoin minimum</label><select value={min} onChange={e => setMin(+e.target.value)}>{[0, 70, 80, 90].map(v => <option key={v} value={v}>{v ? `${v} et plus` : 'Tous'}</option>)}</select></div>
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={onlyEmail} onChange={e => setOnlyEmail(e.target.checked)} /> Email trouvé seulement</label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={onlyNew} onChange={e => setOnlyNew(e.target.checked)} /> Pas encore contactées</label>
          <span className="muted">{list.length} marque{list.length > 1 ? 's' : ''}</span>
          <button className="btn sm ghost" onClick={reset}>Réinitialiser</button>
          <span style={{ flex: 1 }} />
          <button className="btn" disabled={!sel.size} onClick={send}>Contacter la sélection ({sel.size})</button>
        </div>

        {list.length === 0 ? (
          <div className="card" style={{ background: 'transparent', boxShadow: 'none', border: '1px dashed var(--line, #c9cfe6)' }}>
            <b>Aucune marque ne correspond{q.trim() ? ` à « ${q.trim()} »` : ''}.</b>
            {q.trim() ? (
              <>
                <p className="muted">Tu connais cette marque ? Ajoute-la à ta liste pour la contacter et préparer ses vidéos.</p>
                <div className="row">
                  <div className="fit"><label>Type</label><select value={add.type} onChange={e => setAdd({ ...add, type: e.target.value })}><option value="SaaS">SaaS</option><option value="E-com">E-commerce</option></select></div>
                  <div><label>Email de contact (optionnel)</label><input type="email" value={add.email} onChange={e => setAdd({ ...add, email: e.target.value })} placeholder="contact@marque.com" /></div>
                  <div className="fit"><button className="btn coral" onClick={create}>Ajouter « {q.trim()} »</button></div>
                </div>
              </>
            ) : <p className="muted">Assouplis les filtres.</p>}
          </div>
        ) : (
          <div className="scroll"><table>
            <thead><tr><th><input type="checkbox" checked={allOn} disabled={!selectable.length} onChange={() => setSel(allOn ? new Set() : new Set(selectable.map(b => b.id)))} /></th><th>Marque</th><th>Thème</th><th>Type</th><th>Abonnés</th><th>Pubs actives</th><th>Besoin de contenu</th><th>Email</th><th>Statut</th></tr></thead>
            <tbody>{list.map(b => (
              <tr key={b.id}>
                <td><input type="checkbox" disabled={st(b.id) !== 'new' || !b.email} checked={sel.has(b.id)} onChange={() => toggle(b.id)} /></td>
                <td><button className="linkbtn" onClick={() => setOpenId(b.id)}>{b.name}</button>{b.custom && <span className="tag" style={{ marginLeft: 6 }}>ajoutée</span>}<div className="muted" style={{ fontSize: 12.5 }}>{b.handle}{b.socials && b.socials.length ? ' · ' + b.socials.join(', ') : ''}</div></td>
                <td>{b.theme || '—'}</td>
                <td><span className="tag">{b.type}</span></td>
                <td>{b.followers ? fmt(b.followers) : '—'}</td>
                <td>{b.ads || '—'}</td>
                <td style={{ minWidth: 130 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><div className="bar" style={{ flex: 1 }}><i style={{ width: b.score + '%' }} /></div><b>{b.score}</b></div></td>
                <td className={b.email ? 'okc' : 'muted'}>{b.email ? '✓ trouvé' : 'à trouver'}</td>
                <td><span className="tag">{LABELS[st(b.id)]}</span>{(chan[b.id] || []).length > 0 && <div className="muted" style={{ fontSize: 12 }}>{chan[b.id].join(' + ')}</div>}</td>
              </tr>))}</tbody>
          </table></div>
        )}
        {list.length > 0 && q.trim() && !all.some(b => norm(b.name) === norm(q)) && (
          <p className="muted" style={{ marginBottom: 0 }}>Une marque qui manque ? <button className="btn sm ghost" onClick={create}>Ajouter « {q.trim()} » ({add.type === 'E-com' ? 'e-commerce' : 'SaaS'})</button></p>
        )}
      </div>
      {openId && all.find(b => b.id === openId) && <BrandPanel brand={all.find(b => b.id === openId)} list={list} onClose={() => setOpenId(null)} onOpen={setOpenId} />}
    </>
  );
}
