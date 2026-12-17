'use client';
import { useState } from 'react';
import { VIDEOS, BRANDS, MODELS, SAMPLE_CONTRACTS, stats, earned } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

const fmt = n => Math.round(n).toLocaleString('fr-FR');
const eur = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

export default function Resultats() {
  const [list, setList] = useStore('contracts', SAMPLE_CONTRACTS);
  const [showNew, setShowNew] = useState(false);
  const [editId, setEditId] = useState(null);
  const [nf, setNf] = useState({ brand: BRANDS[0].name, model: 'video', amount: 30 });
  const contracts = list.map(c => ({ ...c, ...stats(c.brand), gained: earned(c) }));
  const upd = (id, patch) => setList(l => l.map(c => (c.id === id ? { ...c, ...patch } : c)));
  const del = id => setList(l => l.filter(c => c.id !== id));
  const addContract = () => { setList(l => [...l, { id: 'n' + Date.now(), brand: nf.brand.trim(), model: nf.model, amount: +nf.amount || 0, paid: 0 }]); setNf({ ...nf, amount: 30 }); };
  const gained = contracts.reduce((s, c) => s + c.gained, 0), paid = contracts.reduce((s, c) => s + c.paid, 0);
  const byHook = {};
  VIDEOS.forEach(v => { const h = (byHook[v.hook] ||= { views: 0, signups: 0, n: 0 }); h.views += v.views; h.signups += v.signups; h.n++; });
  const rank = Object.entries(byHook).map(([k, h]) => ({ k, ...h, rate: h.signups / h.views })).sort((a, b) => b.rate - a.rate);
  const max = Math.max(...rank.map(r => r.rate));
  const tv = VIDEOS.reduce((s, v) => s + v.views, 0), tc = VIDEOS.reduce((s, v) => s + v.clicks, 0), ts = VIDEOS.reduce((s, v) => s + v.signups, 0);
  return (
    <>
      <h1>Résultats</h1>
      <p className="muted">Tout est suivi au même endroit : vues, clics, ventes et revenus de chaque contrat.</p>
      <div className="card rs-sum">
        <div className="rs-main"><span>Revenus générés</span><b>{eur(gained)}</b></div>
        <div className="rs-side">
          <div><span>Déjà reçus</span><b>{eur(paid)}</b></div>
          <div><span>Reste à recevoir</span><b className="warm">{eur(Math.max(0, gained - paid))}</b></div>
          <div><span>Contrats</span><b>{contracts.length}</b></div>
        </div>
        <ul className="rs-inline">
          <li><b>{fmt(tv)}</b> vues</li><li><b>{fmt(tc)}</b> clics sur ton lien</li><li><b>{fmt(ts)}</b> inscriptions / ventes</li><li><b>{VIDEOS.length}</b> vidéos publiées</li>
        </ul>
      </div>

      <div className="ct-head">
        <div><h2 style={{ margin: 0 }}>Contrats</h2><p className="muted" style={{ margin: '4px 0 0' }}>Les revenus se calculent à partir des vues, vidéos et ventes suivies. Tu saisis seulement ce que tu as déjà reçu.</p></div>
        <button className="btn" onClick={() => setShowNew(v => !v)}>{showNew ? 'Fermer' : '+ Nouveau contrat'}</button>
      </div>
      {showNew && (
        <div className="card ct-new">
          <div className="row">
            <div><label>Marque</label><input list="brands" value={nf.brand} onChange={e => setNf({ ...nf, brand: e.target.value })} /><datalist id="brands">{BRANDS.map(b => <option key={b.id} value={b.name} />)}</datalist></div>
            <div><label>Conditions</label><select value={nf.model} onChange={e => setNf({ ...nf, model: e.target.value })}>{Object.entries(MODELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            <div style={{ flex: '0 0 110px' }}><label>Montant (€)</label><input type="number" value={nf.amount} onChange={e => setNf({ ...nf, amount: e.target.value })} /></div>
            <div className="fit"><button className="btn" disabled={!nf.brand.trim()} onClick={() => { addContract(); setShowNew(false); }}>Créer le contrat</button></div>
          </div>
        </div>
      )}
      <div className="card ct-list">
        {contracts.map(c => {
          const rest = Math.max(0, c.gained - c.paid);
          const pct = c.gained > 0 ? Math.min(100, Math.round((c.paid / c.gained) * 100)) : 0;
          const state = !c.videos ? ['wait', 'En attente'] : rest === 0 ? ['ok', 'Soldé'] : ['due', 'À recevoir'];
          const open = editId === c.id;
          return (
            <div className={'ctr' + (open ? ' open' : '')} key={c.id}>
              <button className="ctr-row" onClick={() => setEditId(open ? null : c.id)} aria-expanded={open}>
                <i className="bx-av">{c.brand[0]}</i>
                <span className="ctr-name"><b>{c.brand}</b><small>{c.amount} {MODELS[c.model]}</small></span>
                <span className="ctr-bar"><span><i style={{ width: pct + '%' }} /></span><small>{eur(c.paid)} reçus sur {c.videos ? eur(c.gained) : '—'}</small></span>
                <span className={'ct-st ' + state[0]}>{state[1]}</span>
                <span className="ctr-chev" aria-hidden="true">{open ? '▴' : '▾'}</span>
              </button>
              {open && (
                <div className="ctr-det">
                  <div className="ctr-nums"><div><b>{c.videos}</b><small>Vidéos</small></div><div><b>{fmt(c.views)}</b><small>Vues</small></div><div><b>{c.signups}</b><small>Ventes</small></div><div><b>{c.videos ? eur(rest) : '—'}</b><small>Reste</small></div></div>
                  <div className="ctr-edit">
                    <div><label>Conditions</label><div style={{ display: 'flex', gap: 6 }}>
                      <input type="number" style={{ width: 84 }} value={c.amount} onChange={e => upd(c.id, { amount: +e.target.value })} />
                      <select value={c.model} onChange={e => upd(c.id, { model: e.target.value })}>{Object.entries(MODELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div></div>
                    <div><label>Déjà reçu (€)</label><input type="number" value={c.paid} onChange={e => upd(c.id, { paid: +e.target.value })} /></div>
                    <button className="ct-del" onClick={() => del(c.id)}>Supprimer ce contrat</button>
                  </div>
                </div>)}
            </div>);
        })}
        {!contracts.length && <p className="muted" style={{ margin: 0 }}>Aucun contrat pour le moment. Crée-le dès qu’une marque est d’accord.</p>}
      </div>

      <div className="grid2">
        <div className="card">
          <h2>Meilleures accroches</h2>
          {rank.map((r, i) => (
            <div className="check" key={r.k}>
              <b style={{ width: 34 }}>{r.k}</b>
              <div className="bar" style={{ flex: 1 }}><i style={{ width: (r.rate / max) * 100 + '%' }} /></div>
              <span style={{ width: 110, textAlign: 'right', fontSize: 13 }}>{(r.rate * 1000).toFixed(1)} insc. / 1 000 vues</span>
              {i === 0 && <span className="tag">à refaire</span>}
            </div>))}
          <p className="muted" style={{ marginBottom: 0, fontSize: 13 }}>Conseil : refilme 2 variantes de {rank[0].k} pour tester d’autres angles.</p>
        </div>
        <div className="card">
          <h2>Vidéos</h2>
          <div className="scroll"><table>
            <thead><tr><th>Marque</th><th>Accroche</th><th>Vues</th><th>Clics</th><th>Insc.</th></tr></thead>
            <tbody>{VIDEOS.map(v => <tr key={v.id}><td>{v.brand}</td><td><span className="tag">{v.hook}</span></td><td>{fmt(v.views)}</td><td>{fmt(v.clicks)}</td><td>{v.signups}</td></tr>)}</tbody>
          </table></div>
        </div>
      </div>
    </>
  );
}
