'use client';
import { VIDEOS, MODELS, SAMPLE_CONTRACTS, stats, earned } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

const fmt = n => Math.round(n).toLocaleString('fr-FR');
const eur = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

export default function Resultats() {
  const [mine] = useStore('contracts', []);
  const contracts = [...SAMPLE_CONTRACTS, ...mine].map(c => ({ ...c, ...stats(c.brand), gained: earned(c) }));
  const gained = contracts.reduce((s, c) => s + c.gained, 0), paid = contracts.reduce((s, c) => s + c.paid, 0);
  const byHook = {};
  VIDEOS.forEach(v => { const h = (byHook[v.hook] ||= { views: 0, signups: 0, n: 0 }); h.views += v.views; h.signups += v.signups; h.n++; });
  const rank = Object.entries(byHook).map(([k, h]) => ({ k, ...h, rate: h.signups / h.views })).sort((a, b) => b.rate - a.rate);
  const max = Math.max(...rank.map(r => r.rate));
  const tv = VIDEOS.reduce((s, v) => s + v.views, 0), tc = VIDEOS.reduce((s, v) => s + v.clicks, 0), ts = VIDEOS.reduce((s, v) => s + v.signups, 0);
  return (
    <>
      <h1>Résultats <span className="tag">données d’exemple</span></h1>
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

      <div className="card">
        <h2>Contrats et revenus</h2>
        <div className="scroll"><table>
          <thead><tr><th>Marque</th><th>Conditions</th><th>Vidéos</th><th>Vues</th><th>Ventes</th><th>Généré</th><th>Reçu</th><th>Reste</th></tr></thead>
          <tbody>{contracts.map(c => (
            <tr key={c.id}>
              <td><b>{c.brand}</b></td>
              <td><span className="tag">{c.amount} {MODELS[c.model]}</span></td>
              <td>{c.videos}</td><td>{fmt(c.views)}</td><td>{c.signups}</td>
              <td><b>{c.videos ? eur(c.gained) : '—'}</b></td>
              <td>{eur(c.paid)}</td>
              <td>{c.videos ? eur(Math.max(0, c.gained - c.paid)) : <span className="muted">en attente</span>}</td>
            </tr>))}</tbody>
        </table></div>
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
