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
      <div className="stats">
        <div className="stat"><b>{eur(gained)}</b>Revenus générés</div>
        <div className="stat"><b>{eur(paid)}</b>Déjà reçus</div>
        <div className="stat"><b>{eur(Math.max(0, gained - paid))}</b>Reste à recevoir</div>
        <div className="stat"><b>{contracts.length}</b>Contrats</div>
      </div>
      <div className="stats" style={{ marginTop: 0 }}>
        <div className="stat"><b>{fmt(tv)}</b>Vues</div>
        <div className="stat"><b>{fmt(tc)}</b>Clics sur ton lien</div>
        <div className="stat"><b>{fmt(ts)}</b>Inscriptions / ventes</div>
        <div className="stat"><b>{VIDEOS.length}</b>Vidéos publiées</div>
      </div>

      <div className="ct-head">
        <div><h2 style={{ margin: 0 }}>Contrats</h2><p className="muted" style={{ margin: '4px 0 0' }}>Les revenus se calculent tout seuls à partir des vues, vidéos et ventes suivies. Tu saisis seulement ce que tu as déjà reçu.</p></div>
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
      <div className="ct-grid">
        {contracts.map(c => {
          const rest = Math.max(0, c.gained - c.paid);
          const pct = c.gained > 0 ? Math.min(100, Math.round((c.paid / c.gained) * 100)) : 0;
          const state = !c.videos ? ['wait', 'En attente de vidéo'] : rest === 0 ? ['ok', 'Soldé'] : ['due', 'À recevoir'];
          const editing = editId === c.id;
          return (
            <article className="ct" key={c.id}>
              <header>
                <i className="bx-av">{c.brand[0]}</i>
                <div><b>{c.brand}</b><small>{c.amount} {MODELS[c.model]}</small></div>
                <span className={'ct-st ' + state[0]}>{state[1]}</span>
              </header>
              <div className="ct-big"><span>Généré</span><b>{c.videos ? eur(c.gained) : '—'}</b></div>
              <div className="ct-bar"><i style={{ width: pct + '%' }} /></div>
              <div className="ct-line"><span>Reçu <b>{eur(c.paid)}</b></span><span>Reste <b>{c.videos ? eur(rest) : '—'}</b></span></div>
              <div className="ct-mini">
                <div><b>{c.videos}</b><small>Vidéos</small></div>
                <div><b>{fmt(c.views)}</b><small>Vues</small></div>
                <div><b>{c.signups}</b><small>Ventes</small></div>
              </div>
              {editing && (
                <div className="ct-edit">
                  <div><label>Conditions</label><div style={{ display: 'flex', gap: 6 }}>
                    <input type="number" style={{ width: 84 }} value={c.amount} onChange={e => upd(c.id, { amount: +e.target.value })} />
                    <select value={c.model} onChange={e => upd(c.id, { model: e.target.value })}>{Object.entries(MODELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                  </div></div>
                  <div><label>Déjà reçu (€)</label><input type="number" value={c.paid} onChange={e => upd(c.id, { paid: +e.target.value })} /></div>
                </div>
              )}
              <footer>
                <button className="btn sm ghost" onClick={() => setEditId(editing ? null : c.id)}>{editing ? 'Terminé' : 'Modifier'}</button>
                <button className="ct-del" onClick={() => del(c.id)}>Supprimer</button>
              </footer>
            </article>);
        })}
        {!contracts.length && <div className="card muted">Aucun contrat pour le moment. Crée-le dès qu’une marque est d’accord.</div>}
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
