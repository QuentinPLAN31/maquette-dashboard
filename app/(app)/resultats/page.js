'use client';
import { useEffect, useMemo, useState } from 'react';
import { VIDEOS, MODELS, SAMPLE_CONTRACTS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { useBrands } from '@/lib/useBrands';
import CompanyLogo from '@/components/CompanyLogo';

const fmt = n => Math.round(n).toLocaleString('fr-FR');
const eur = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
const Ico = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const ICONS = {
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  click: <><path d="M9 9l10 4-4.5 1.5L13 19 9 9z" /><path d="M5 5l2 2M3 10h3M10 3v3" /></>,
  tag: <><path d="M20 12l-8 8-9-9V3h8l9 9z" /><circle cx="7.5" cy="7.5" r="1.5" /></>,
  play: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9.5v5l4.5-2.5-4.5-2.5z" /></>,
};

function BrandPick({ value, onChange, options, placeholder }) {
  const [pos, setPos] = useState(null);
  const q = (value || '').trim().toLowerCase();
  const shown = options.filter(n => !q || n.toLowerCase().includes(q)).filter(n => n.toLowerCase() !== q).slice(0, 8);
  const place = el => {
    const r = el.getBoundingClientRect(); const h = Math.min(280, shown.length * 42 + 14 || 60);
    const up = window.innerHeight - r.bottom < h + 12 && r.top > h + 12;
    setPos({ left: r.left, width: Math.max(r.width, 200), top: up ? r.top - h - 6 : r.bottom + 6 });
  };
  useEffect(() => {
    if (!pos) return;
    const off = () => setPos(null);
    window.addEventListener('scroll', off, true); window.addEventListener('resize', off);
    return () => { window.removeEventListener('scroll', off, true); window.removeEventListener('resize', off); };
  }, [pos]);
  return (
    <div className="bpick">
      <input value={value} placeholder={placeholder} autoComplete="off" onChange={e => { onChange(e.target.value); place(e.target); }} onFocus={e => place(e.target)} onClick={e => place(e.target)} onBlur={() => setTimeout(() => setPos(null), 150)} />
      {pos && shown.length > 0 && (
        <ul className="bpick-menu" role="listbox" style={{ position: 'fixed', left: pos.left, top: pos.top, width: pos.width, right: 'auto' }}>
          {shown.map(n => <li key={n} role="option" aria-selected="false" onMouseDown={e => { e.preventDefault(); onChange(n); setPos(null); }}>{n}</li>)}
        </ul>
      )}
    </div>
  );
}

export default function Resultats() {
  const [allBrands] = useBrands();
  const [trk] = useStore('status', {});
  const tracked = allBrands.filter(b => trk[b.id] && trk[b.id] !== 'new');
  const byName = useMemo(() => new Map(allBrands.map(b => [String(b.name).toLowerCase(), b])), [allBrands]);
  const brandOf = n => byName.get(String(n).toLowerCase()) || { name: n };
  const [list, setList] = useStore('contracts', SAMPLE_CONTRACTS);
  const [vids, setVids] = useStore('videos', VIDEOS);
  const [studio] = useStore('studio', {});
  const brandOpts = useMemo(() => {
    const seen = new Map();
    [...tracked.map(b => b.name), ...list.map(c => c.brand), ...vids.map(v => v.brand)].forEach(n => { const t = String(n || '').trim(); if (t && !seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t); });
    return [...seen.values()];
  }, [tracked, list, vids]);
  const [showNew, setShowNew] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [hookBrand, setHookBrand] = useState('');
  const [nf, setNf] = useState({ brand: '', model: 'video', amount: 30 });
  const [nv, setNv] = useState({ brand: '', hook: '', views: '', clicks: '', signups: '' });

  const stats = brand => { const v = vids.filter(x => x.brand === brand); return { videos: v.length, views: v.reduce((s, x) => s + x.views, 0), signups: v.reduce((s, x) => s + x.signups, 0) }; };
  const earned = c => { const s = stats(c.brand); return c.model === 'video' ? c.amount * s.videos : c.model === 'views' ? (c.amount * s.views) / 1000 : c.amount * s.signups; };
  const contracts = list.map(c => ({ ...c, ...stats(c.brand), gained: earned(c) }));
  const upd = (id, patch) => setList(l => l.map(c => (c.id === id ? { ...c, ...patch } : c)));
  const del = id => { setList(l => l.filter(c => c.id !== id)); setOpenId(null); };
  const addContract = () => { setList(l => [...l, { id: 'n' + Date.now(), brand: nf.brand.trim(), model: nf.model, amount: +nf.amount || 0, paid: 0 }]); setNf({ ...nf, amount: 30 }); };
  const gained = contracts.reduce((s, c) => s + c.gained, 0), paid = contracts.reduce((s, c) => s + c.paid, 0);
  const rest = Math.max(0, gained - paid);
  const tv = vids.reduce((s, v) => s + v.views, 0), tc = vids.reduce((s, v) => s + v.clicks, 0), ts = vids.reduce((s, v) => s + v.signups, 0);
  const brandsWithVideos = [...new Set(vids.map(v => v.brand))];
  const hb = hookBrand && brandsWithVideos.includes(hookBrand) ? hookBrand : brandsWithVideos[0] || '';
  const hookText = (brand, id) => { const h = (((studio[slug(brand)] || {}).clips || {}).H || []).find(c => c.id === id); return h ? h.text : ''; };
  const rank = useMemo(() => {
    const m = {};
    vids.filter(v => v.brand === hb).forEach(v => { const h = (m[v.hook] ||= { views: 0, signups: 0, n: 0 }); h.views += v.views; h.signups += v.signups; h.n++; });
    return Object.entries(m).map(([k, h]) => ({ k, ...h, rate: h.views ? h.signups / h.views : 0 })).sort((a, b) => b.rate - a.rate);
  }, [vids, hb]);
  const max = Math.max(0.0001, ...rank.map(r => r.rate));
  const cur = contracts.find(c => c.id === openId);
  const addVideo = () => { if (!nv.brand.trim()) return; setVids(v => [...v, { id: Date.now(), brand: nv.brand.trim(), hook: nv.hook.trim() || 'H1', views: +nv.views || 0, clicks: +nv.clicks || 0, signups: +nv.signups || 0 }]); setNv({ ...nv, hook: '', views: '', clicks: '', signups: '' }); };
  const updVid = (id, patch) => setVids(v => v.map(x => (x.id === id ? { ...x, ...patch } : x)));
  const stateOf = c => (!c.videos ? ['wait', 'En attente'] : Math.max(0, c.gained - c.paid) === 0 ? ['ok', 'Soldé'] : ['due', 'À recevoir']);

  return (
    <>
      <h1>Résultats</h1>
      <p className="muted">Tes revenus se calculent à partir des chiffres de tes vidéos et des conditions de chaque contrat.</p>

      <div className="rs2">
        <div className="rs2-hero">
          <span>Revenus générés</span>
          <b>{eur(gained)}</b>
          <small>{contracts.length} contrat{contracts.length > 1 ? 's' : ''} · {vids.length} vidéo{vids.length > 1 ? 's' : ''}</small>
        </div>
        <div className="rs2-pay">
          <div className="rs2-stack" aria-hidden="true"><i className="g" style={{ width: gained ? Math.min(100, (paid / gained) * 100) + '%' : '0%' }} /><i className="o" style={{ width: gained ? Math.min(100, (rest / gained) * 100) + '%' : '0%' }} /></div>
          <div className="rs2-leg">
            <div><i className="g" /><span>Déjà reçus</span><b>{eur(paid)}</b></div>
            <div><i className="o" /><span>Reste à recevoir</span><b>{eur(rest)}</b></div>
          </div>
        </div>
        <div className="rs2-tiles">
          {[['eye', 'Vues', fmt(tv), '#3d5fff'], ['click', 'Clics sur ton lien', fmt(tc), '#7a6bff'], ['tag', 'Inscriptions / ventes', fmt(ts), '#ee5a3c'], ['play', 'Vidéos publiées', vids.length, '#14a35a']].map(([ic, l, v, c]) => (
            <div key={l}><i style={{ background: c + '1f', color: c }}><Ico d={ICONS[ic]} /></i><span><b>{v}</b><small>{l}</small></span></div>))}
        </div>
      </div>

      <div className="ct-head">
        <div><h2 style={{ margin: 0 }}>Contrats</h2><p className="muted" style={{ margin: '4px 0 0' }}>Clique sur un contrat pour voir le détail et saisir ce que tu as déjà reçu.</p></div>
        <button className="btn" onClick={() => setShowNew(v => !v)}>{showNew ? 'Fermer' : '+ Nouveau contrat'}</button>
      </div>
      {showNew && (
        <div className="card ct-new">
          <div className="row">
            <div><label>Marque</label><BrandPick value={nf.brand} onChange={v => setNf({ ...nf, brand: v })} options={brandOpts} /></div>
            <div><label>Conditions</label><select value={nf.model} onChange={e => setNf({ ...nf, model: e.target.value })}>{Object.entries(MODELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            <div style={{ flex: '0 0 110px' }}><label>Montant (€)</label><input type="number" value={nf.amount} onChange={e => setNf({ ...nf, amount: e.target.value })} /></div>
            <div className="fit"><button className="btn" disabled={!nf.brand.trim()} onClick={() => { addContract(); setShowNew(false); }}>Créer le contrat</button></div>
          </div>
        </div>
      )}
      <div className="ctc-grid">
        {contracts.map(c => {
          const st = stateOf(c); const pct = c.gained > 0 ? Math.min(100, Math.round((c.paid / c.gained) * 100)) : 0;
          return (
            <button className={'ctc' + (openId === c.id ? ' on' : '')} key={c.id} onClick={() => setOpenId(c.id)}>
              <span className="ctc-top"><CompanyLogo brand={brandOf(c.brand)} size={40} /><span className="ctc-n"><b>{c.brand}</b><small>{c.amount} {MODELS[c.model]}</small></span><span className={'ct-st ' + st[0]}>{st[1]}</span></span>
              <span className="ctc-amt"><b>{c.videos ? eur(c.gained) : '—'}</b><small>générés</small></span>
              <span className="ctc-bar"><i style={{ width: pct + '%' }} /></span>
              <span className="ctc-foot"><span>{eur(c.paid)} reçus</span><span>{c.videos} vidéo{c.videos > 1 ? 's' : ''}</span></span>
            </button>);
        })}
        {!contracts.length && <div className="card muted" style={{ gridColumn: '1 / -1' }}>Aucun contrat pour le moment. Crée-le dès qu’une marque est d’accord.</div>}
      </div>

      {cur && (
        <aside className="drawer ct-drawer" role="dialog" aria-label={'Contrat ' + cur.brand}>
          <div className="drawer-h">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><CompanyLogo brand={brandOf(cur.brand)} size={44} /><div><h2 style={{ margin: 0 }}>{cur.brand}</h2><span className={'ct-st ' + stateOf(cur)[0]}>{stateOf(cur)[1]}</span></div></div>
            <button className="btn sm ghost" onClick={() => setOpenId(null)}>Fermer</button>
          </div>
          <section className="cd-sec">
            <h3>Ce que tu as gagné</h3>
            <div className="cd-big">{cur.videos ? eur(cur.gained) : '—'}</div>
            <div className="cd-rows">
              <div><span>Déjà reçu</span><b>{eur(cur.paid)}</b></div>
              <div><span>Reste à recevoir</span><b>{cur.videos ? eur(Math.max(0, cur.gained - cur.paid)) : '—'}</b></div>
            </div>
          </section>
          <section className="cd-sec">
            <h3>Chiffres des vidéos</h3>
            <div className="cd-rows">
              <div><span>Vidéos</span><b>{cur.videos}</b></div><div><span>Vues</span><b>{fmt(cur.views)}</b></div><div><span>Inscriptions / ventes</span><b>{cur.signups}</b></div>
            </div>
          </section>
          <section className="cd-sec">
            <h3>Modifier</h3>
            <label>Conditions du contrat</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" style={{ width: 90 }} value={cur.amount} onChange={e => upd(cur.id, { amount: +e.target.value })} />
              <select value={cur.model} onChange={e => upd(cur.id, { model: e.target.value })}>{Object.entries(MODELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            </div>
            <label style={{ marginTop: 12 }}>Déjà reçu (€)</label>
            <input type="number" value={cur.paid} onChange={e => upd(cur.id, { paid: +e.target.value })} />
          </section>
          <button className="ct-del" onClick={() => del(cur.id)}>Supprimer ce contrat</button>
        </aside>
      )}

      <div className="grid2 res-bottom">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0 }}>Meilleures accroches</h2>
            {brandsWithVideos.length > 0 && <select value={hb} onChange={e => setHookBrand(e.target.value)} style={{ width: 170 }}>{brandsWithVideos.map(b => <option key={b}>{b}</option>)}</select>}
          </div>
          <p className="muted" style={{ fontSize: 13, margin: '6px 0 12px' }}>Classées pour la marque choisie, par inscriptions pour 1 000 vues. Une accroche ne marche pas pareil pour toutes les offres, donc on ne mélange pas les marques.</p>
          {rank.map((r, i) => (
            <div className="hk" key={r.k}>
              <div className="check"><b style={{ width: 34 }}>{r.k}</b>
                <div className="bar" style={{ flex: 1 }}><i style={{ width: (r.rate / max) * 100 + '%' }} /></div>
                <span style={{ width: 120, textAlign: 'right', fontSize: 13 }}>{(r.rate * 1000).toFixed(1)} insc. / 1 000 vues</span>
                {i === 0 && rank.length > 1 && <span className="tag">à refaire</span>}</div>
              {hookText(hb, r.k) && <small className="muted">« {hookText(hb, r.k)} »</small>}
            </div>))}
          {!rank.length && <p className="muted">Ajoute des vidéos pour voir quelles accroches marchent.</p>}
          {rank.length > 1 && <p className="muted" style={{ marginBottom: 0, fontSize: 13 }}>Conseil : refilme 2 variantes de {rank[0].k} pour tester d’autres angles.</p>}
        </div>
        <div className="card">
          <h2>Vidéos</h2>
          <p className="muted" style={{ fontSize: 13, margin: '0 0 10px' }}>Saisis les chiffres de chaque vidéo publiée : les revenus de tes contrats se recalculent aussitôt. Le lien automatique avec tes réseaux n’existe pas encore.</p>
          <div className="scroll"><table className="vt">
            <thead><tr><th>Marque</th><th>Accroche</th><th>Vues</th><th>Clics</th><th>Insc.</th><th /></tr></thead>
            <tbody>
              {vids.map(v => (
                <tr key={v.id}>
                  <td>{v.brand}</td>
                  <td><input value={v.hook} onChange={e => updVid(v.id, { hook: e.target.value })} style={{ width: 54 }} /></td>
                  <td><input type="number" value={v.views} onChange={e => updVid(v.id, { views: +e.target.value || 0 })} /></td>
                  <td><input type="number" value={v.clicks} onChange={e => updVid(v.id, { clicks: +e.target.value || 0 })} /></td>
                  <td><input type="number" value={v.signups} onChange={e => updVid(v.id, { signups: +e.target.value || 0 })} style={{ width: 64 }} /></td>
                  <td><button className="ct-del" onClick={() => setVids(a => a.filter(x => x.id !== v.id))} aria-label="Supprimer">✕</button></td>
                </tr>))}
              <tr className="vt-new">
                <td><BrandPick placeholder="Marque" value={nv.brand} onChange={v => setNv({ ...nv, brand: v })} options={brandOpts} /></td>
                <td><input placeholder="H1" value={nv.hook} onChange={e => setNv({ ...nv, hook: e.target.value })} style={{ width: 54 }} /></td>
                <td><input type="number" placeholder="0" value={nv.views} onChange={e => setNv({ ...nv, views: e.target.value })} /></td>
                <td><input type="number" placeholder="0" value={nv.clicks} onChange={e => setNv({ ...nv, clicks: e.target.value })} /></td>
                <td><input type="number" placeholder="0" value={nv.signups} onChange={e => setNv({ ...nv, signups: e.target.value })} style={{ width: 64 }} /></td>
                <td><button className="btn sm" onClick={addVideo} disabled={!nv.brand.trim()}>+</button></td>
              </tr>
            </tbody>
          </table></div>
        </div>
      </div>
    </>
  );
}
