'use client';
import { useState } from 'react';
import { useBrands } from '@/lib/useBrands';
import { REPLIES, DRAFT, MODELS, SAMPLE_CONTRACTS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

const STAGES = [
  ['contacted', 'Email envoyé', 'Relance automatique dans 3 jours'],
  ['followup', 'Relancée', 'Relances envoyées, en attente de réponse'],
  ['replied', 'A répondu', 'Réponse reçue : à traiter par toi'],
  ['test', 'Vidéo test', 'Vidéo test en cours'],
  ['client', 'Contrat', 'Contrat conclu'],
];

export default function Suivi() {
  const [BRANDS] = useBrands();
  const [status, setStatus] = useStore('status', {});
  const [contracts, setContracts] = useStore('contracts', SAMPLE_CONTRACTS);
  const [forms, setForms] = useState({});
  const st = id => status[id] || 'new';
  const set = (id, s) => setStatus(x => ({ ...x, [id]: s }));
  const inStage = k => BRANDS.filter(b => st(b.id) === k);
  const replied = inStage('replied'), test = inStage('test');
  const todo = replied.length + test.length;
  const simulate = () => setStatus(x => {
    const n = { ...x };
    BRANDS.forEach(b => { if (n[b.id] === 'followup') n[b.id] = 'replied'; else if (n[b.id] === 'contacted') n[b.id] = 'followup'; });
    return n;
  });
  const form = id => forms[id] || { model: 'video', amount: 30 };
  const conclude = b => {
    const f = form(b.id);
    setContracts(c => [...c.filter(x => x.brand !== b.name), { id: 'u' + b.id, brand: b.name, model: f.model, amount: +f.amount || 0, paid: 0 }]);
    set(b.id, 'client');
  };
  return (
    <>
      <h1>Suivi</h1>
      <p className="muted">Les emails, relances et réponses sont gérés automatiquement : les marques avancent toutes seules. Tu n’interviens que quand une décision est nécessaire.</p>

      <div className="card">
        <h2>À faire <span className="tag">{todo}</span></h2>
        {!todo && <p className="muted" style={{ margin: 0 }}>Rien à traiter pour le moment. Contacte des marques depuis l’onglet Marques.</p>}
        {replied.map(b => (
          <div className="check" key={b.id} style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px' }}>
              <b>{b.name}</b> <span className="tag">a répondu</span>
              <p className="muted" style={{ margin: '4px 0' }}>« {REPLIES[b.id % REPLIES.length]} »</p>
              <label>Réponse proposée par l’IA</label>
              <textarea defaultValue={DRAFT} />
            </div>
            <div className="fit" style={{ display: 'flex', gap: 8 }}>
              <button className="btn sm" onClick={() => set(b.id, 'test')}>Envoyer la réponse</button>
              <button className="btn sm ghost" onClick={() => set(b.id, 'archived')}>Pas intéressé</button>
            </div>
          </div>))}
        {test.map(b => {
          const f = form(b.id);
          return (
            <div className="check" key={b.id} style={{ flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 200px' }}><b>{b.name}</b> <span className="tag">vidéo test</span><p className="muted" style={{ margin: '4px 0 0' }}>La marque a validé ? Enregistre le contrat pour suivre tes revenus.</p></div>
              <select style={{ width: 200 }} value={f.model} onChange={e => setForms({ ...forms, [b.id]: { ...f, model: e.target.value } })}>{Object.entries(MODELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              <input type="number" style={{ width: 90 }} value={f.amount} onChange={e => setForms({ ...forms, [b.id]: { ...f, amount: e.target.value } })} />
              <button className="btn sm" onClick={() => conclude(b)}>Enregistrer le contrat</button>
            </div>);
        })}
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>Avancement automatique</h2>
        <button className="btn sm ghost" onClick={simulate}>Simuler 3 jours (maquette)</button>
      </div>
      <div className="board">
        {STAGES.map(([k, l, hint]) => {
          const items = inStage(k);
          return (
            <div className="col" key={k}>
              <h3><span>{l}</span><span>{items.length}</span></h3>
              {items.map(b => (
                <div className="item" key={b.id}>
                  <b>{b.name}</b>
                  <small>{b.type} · {b.handle}</small>
                  <small style={{ marginTop: 4 }}>{hint}</small>
                </div>))}
              {!items.length && <p className="muted" style={{ fontSize: 13 }}>Aucune marque ici.</p>}
            </div>);
        })}
      </div>
    </>
  );
}
