'use client';
import { useState } from 'react';
import { BRANDS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

const fmt = n => n.toLocaleString('fr-FR');

export default function Marques() {
  const [status, setStatus] = useStore('status', {});
  const [type, setType] = useState('Tous');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(new Set());
  const [msg, setMsg] = useState('');
  const st = id => status[id] || 'new';
  const list = BRANDS.filter(b => (type === 'Tous' || b.type === type) && b.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.score - a.score);
  const toggle = id => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); setSel(n); };
  const send = () => {
    const ids = [...sel].filter(id => st(id) === 'new');
    setStatus(s => ({ ...s, ...Object.fromEntries(ids.map(id => [id, 'contacted'])) }));
    setMsg(`${ids.length} email${ids.length > 1 ? 's' : ''} envoyé${ids.length > 1 ? 's' : ''} (simulation). Suivi dans l’onglet Suivi.`);
    setSel(new Set());
  };
  return (
    <>
      <h1>Marques</h1>
      <p className="muted">Des marques qui font déjà de la pub et ont besoin de contenu. Le score estime leur besoin de vidéos.</p>
      {msg && <div className="msg">{msg}</div>}
      <div className="card">
        <div className="row" style={{ marginBottom: 12 }}>
          <div className="chips fit">{['Tous', 'SaaS', 'E-com'].map(t => <button key={t} className={'chip' + (type === t ? ' on' : '')} onClick={() => setType(t)}>{t}</button>)}</div>
          <div><input placeholder="Rechercher une marque" value={q} onChange={e => setQ(e.target.value)} /></div>
          <div className="fit"><button className="btn" disabled={!sel.size} onClick={send}>Contacter la sélection ({sel.size})</button></div>
        </div>
        <div className="scroll"><table>
          <thead><tr><th></th><th>Marque</th><th>Type</th><th>Abonnés</th><th>Pubs actives</th><th>Besoin de contenu</th><th>Email</th><th>Statut</th></tr></thead>
          <tbody>{list.map(b => (
            <tr key={b.id}>
              <td><input type="checkbox" disabled={st(b.id) !== 'new'} checked={sel.has(b.id)} onChange={() => toggle(b.id)} /></td>
              <td><b>{b.name}</b><div className="muted" style={{ fontSize: 12.5 }}>{b.handle}</div></td>
              <td><span className="tag">{b.type}</span></td>
              <td>{fmt(b.followers)}</td>
              <td>{b.ads}</td>
              <td style={{ minWidth: 130 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><div className="bar" style={{ flex: 1 }}><i style={{ width: b.score + '%' }} /></div><b>{b.score}</b></div></td>
              <td className="okc">✓ trouvé</td>
              <td><span className="tag">{({ new: 'À contacter', contacted: 'Envoyé', followup: 'Relancée', replied: 'A répondu', test: 'Vidéo test', client: 'Contrat', archived: 'Archivée' })[st(b.id)]}</span></td>
            </tr>))}</tbody>
        </table></div>
      </div>
    </>
  );
}
