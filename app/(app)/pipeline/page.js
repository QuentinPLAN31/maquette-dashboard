'use client';
import { useState } from 'react';
import { useBrands } from '@/lib/useBrands';
import { REPLIES, MODELS, SAMPLE_CONTRACTS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { DEFAULT_MSGS, DEFAULT_CADENCE, VARS, fillMsg } from '@/lib/messages';

const STAGES = [
  ['todo', 'À contacter', 'Marques ajoutées depuis l’onglet Marques, prêtes à être contactées'],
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
  const [tab, setTab] = useState('board');
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);
  const [first, setFirst] = useStore('dmTemplate', null);
  const [msgs, setMsgs] = useStore('msgs', {});
  const [cad, setCad] = useStore('cadence', DEFAULT_CADENCE);
  const [prof] = useStore('profile', null);
  const [pv, setPv] = useState(0);
  const [lastVar, setLastVar] = useState('first');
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
  const MSG_DEFS = [
    { k: 'first', n: 1, t: 'Premier message', d: 'Envoyé en premier à chaque marque que tu contactes.' },
    { k: 'follow1', n: 2, t: 'Première relance', d: 'Envoyée si la marque ne répond pas.', delay: 'd1' },
    { k: 'follow2', n: 3, t: 'Deuxième relance', d: 'Dernier rappel, court et poli.', delay: 'd2' },
    { k: 'reply', n: 4, t: 'Réponse à une marque intéressée', d: 'Proposée quand une marque te répond.' },
  ];
  const getMsg = k => (k === 'first' ? (first || DEFAULT_MSGS.first) : (msgs[k] ?? DEFAULT_MSGS[k]));
  const setMsg = (k, v) => (k === 'first' ? setFirst(v) : setMsgs(m => ({ ...m, [k]: v })));
  const resetMsg = k => (k === 'first' ? setFirst(null) : setMsgs(m => { const n = { ...m }; delete n[k]; return n; }));
  const addVar = (k, v) => setMsg(k, getMsg(k) + (getMsg(k).endsWith(' ') ? '' : ' ') + v);
  const sample = BRANDS[pv] || BRANDS[0];
  const firstName = (prof && (prof.first || prof.name)) || '';
  const move = (id, to) => setStatus(x => ({ ...x, [id]: to }));
  const drop = to => { if (dragId != null) move(dragId, to); setDragId(null); setOverCol(null); };
  const form = id => forms[id] || { model: 'video', amount: 30 };
  const conclude = b => {
    const f = form(b.id);
    setContracts(c => [...c.filter(x => x.brand !== b.name), { id: 'u' + b.id, brand: b.name, model: f.model, amount: +f.amount || 0, paid: 0 }]);
    set(b.id, 'client');
  };
  return (
    <>
      <h1>Suivi</h1>
      <div className="bx-tabs" role="tablist" style={{ marginTop: 8 }}>
        <button className={tab === 'board' ? 'on' : ''} onClick={() => setTab('board')}>Avancement</button>
        <button className={tab === 'msgs' ? 'on' : ''} onClick={() => setTab('msgs')}>Mes messages</button>
      </div>
      <p className="muted">Suis l’avancement de chaque marque. Elles avancent avec les étapes, et tu peux aussi les déplacer à la main : glisse une carte dans une autre colonne ou utilise le menu sous la carte.</p>

      {tab === 'board' && (<>
      <div className="card">
        <h2>À faire <span className="tag">{todo}</span></h2>
        {!todo && <p className="muted" style={{ margin: 0 }}>Rien à traiter pour le moment. Contacte des marques depuis l’onglet Marques.</p>}
        {replied.map(b => (
          <div className="check" key={b.id} style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px' }}>
              <b>{b.name}</b> <span className="tag">a répondu</span>
              <p className="muted" style={{ margin: '4px 0' }}>« {REPLIES[b.id % REPLIES.length]} »</p>
              <label>Réponse proposée par l’IA</label>
              <textarea key={b.id + getMsg('reply')} defaultValue={fillMsg(getMsg('reply'), b, firstName)} />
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
        <h2 style={{ margin: 0 }}>Avancement</h2>
      </div>
      <div className="board">
        {STAGES.map(([k, l, hint]) => {
          const items = inStage(k);
          return (
            <div className={'col' + (overCol === k ? ' over' : '')} key={k} onDragOver={e => { e.preventDefault(); setOverCol(k); }} onDragLeave={() => setOverCol(o => (o === k ? null : o))} onDrop={() => drop(k)}>
              <h3><span>{l}</span><span>{items.length}</span></h3>
              {items.map(b => (
                <div className="item mv" key={b.id} draggable onDragStart={() => setDragId(b.id)} onDragEnd={() => { setDragId(null); setOverCol(null); }}>
                  <b>{b.name}</b>
                  <small>{b.type} · {b.handle}</small>
                  <small style={{ marginTop: 4 }}>{hint}</small>
                  <select className="mv-sel" aria-label={'Déplacer ' + b.name} value={k} onChange={e => move(b.id, e.target.value)}>
                    {STAGES.map(([sk, sl]) => <option key={sk} value={sk}>{sl}</option>)}
                    <option value="archived">Archivée</option>
                  </select>
                </div>))}
              {!items.length && <p className="muted" style={{ fontSize: 13 }}>Aucune marque ici.</p>}
            </div>);
        })}
      </div>
      </>)}
      {tab === 'msgs' && (
        <div>
          <p className="muted" style={{ marginTop: 0 }}>Modifie ici tes messages. Ils sont utilisés quand tu contactes une marque et pour les relances. Les mots entre accolades sont remplacés par la marque concernée.</p>
          <div className="msg-grid">
            {MSG_DEFS.map(m => (
              <div className="card msg-card" key={m.k}>
                <header><i className="chap-n">{m.n}</i><div><h3 style={{ margin: 0 }}>{m.t}</h3><small className="muted">{m.d}</small></div>
                  {m.delay && <label className="msg-delay">Après <input type="number" min="1" max="30" value={cad[m.delay]} onChange={e => setCad({ ...cad, [m.delay]: Math.max(1, +e.target.value || 1) })} /> jours</label>}
                </header>
                <textarea value={getMsg(m.k)} onFocus={() => setLastVar(m.k)} onChange={e => setMsg(m.k, e.target.value)} style={{ minHeight: 120 }} />
                <div className="msg-actions">
                  {VARS.map(v => <button key={v} className="chip" onClick={() => addVar(m.k, v)}>{v}</button>)}
                  <button className="btn sm ghost" style={{ marginLeft: 'auto' }} onClick={() => resetMsg(m.k)}>Rétablir</button>
                </div>
                <div className="msg-prev"><small>Aperçu pour {sample.name}</small><p>{fillMsg(getMsg(m.k), sample, firstName)}</p></div>
              </div>))}
          </div>
          <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ margin: 0 }}>Aperçu avec la marque</label>
            <select style={{ width: 220 }} value={pv} onChange={e => setPv(+e.target.value)}>{BRANDS.slice(0, 30).map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}</select>
          </div>
        </div>
      )}
    </>
  );
}
