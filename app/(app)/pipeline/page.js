'use client';
import CompanyLogo from '@/components/CompanyLogo';
import { useState } from 'react';
import { useBrands } from '@/lib/useBrands';
import { REPLIES, MODELS, SAMPLE_CONTRACTS } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { aiWrite, localMessages } from '@/lib/writer';
import AiIcon from '@/components/AiIcon';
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
  const [selMsg, setSelMsg] = useState('first');
  const [aiProps, setAiProps] = useState([]);
  const [aiBusy, setAiBusy] = useState(false);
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
  const curDef = MSG_DEFS.find(m => m.k === selMsg);
  const askAi = async () => {
    setAiBusy(true);
    const pr = prof && { first: prof.first || prof.name, audience: prof.audience, themes: prof.themes };
    const r = await aiWrite({ kind: 'message', which: selMsg, profile: pr }, () => localMessages({ which: selMsg, profile: prof }));
    setAiProps(r.items); setAiBusy(false);
  };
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
      <section className="sv-msgs">
        <div className="sv-top">
          <div><h2 style={{ margin: 0 }}>Tes messages</h2><p className="muted" style={{ margin: '4px 0 0' }}>Écris une fois ce que tu envoies aux marques : le premier message, les relances et ta réponse quand elles s’intéressent. Les mots entre accolades sont remplacés pour chaque marque.</p></div>
          <button className="btn ai-btn" disabled={aiBusy} onClick={askAi}><AiIcon />{aiBusy ? 'Rédaction…' : 'Rédiger avec l’IA'}</button>
        </div>
        <div className="sv-steps">
          {MSG_DEFS.map((m, i) => (
            <button key={m.k} className={'sv-step' + (selMsg === m.k ? ' on' : '')} onClick={() => { setSelMsg(m.k); setAiProps([]); }}>
              <i className="chap-n">{m.n}</i>
              <span><b>{m.t}</b><small>{m.delay ? 'Après ' + cad[m.delay] + ' jours sans réponse' : m.k === 'first' ? 'Au départ' : 'Quand une marque répond'}</small></span>
              {i < MSG_DEFS.length - 1 && <em aria-hidden="true">→</em>}
            </button>))}
        </div>
        <div className="card sv-edit">
          <header><h3 style={{ margin: 0 }}>{curDef.t}</h3><small className="muted">{curDef.d}</small>
            {curDef.delay && <label className="msg-delay">Envoyer après <input type="number" min="1" max="30" value={cad[curDef.delay]} onChange={e => setCad({ ...cad, [curDef.delay]: Math.max(1, +e.target.value || 1) })} /> jours</label>}
          </header>
          {aiProps.length > 0 && (
            <div className="stu-props">
              <small>Propositions rédigées d’après ton profil. Choisis celle que tu préfères.</small>
              {aiProps.map(t => <div key={t} className="stu-prop"><p>{t}</p><div><button className="btn sm" onClick={() => { setMsg(selMsg, t); setAiProps(a => a.filter(x => x !== t)); }}>Utiliser</button></div></div>)}
            </div>
          )}
          <textarea value={getMsg(selMsg)} onChange={e => setMsg(selMsg, e.target.value)} style={{ minHeight: 120 }} />
          <div className="msg-actions">
            {VARS.map(v => <button key={v} className="chip" onClick={() => addVar(selMsg, v)}>{v}</button>)}
            <button className="btn sm ghost" style={{ marginLeft: 'auto' }} onClick={() => resetMsg(selMsg)}>Rétablir le modèle d’origine</button>
          </div>
          <div className="msg-prev"><small>Aperçu pour</small>
            <select value={pv} onChange={e => setPv(+e.target.value)} style={{ width: 200, marginLeft: 8, display: 'inline-block' }}>{BRANDS.slice(0, 30).map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}</select>
            <p>{fillMsg(getMsg(selMsg), sample, firstName)}</p></div>
        </div>
      </section>
      <h2 style={{ margin: '26px 0 6px' }}>Où en sont tes marques</h2>
      <p className="muted" style={{ marginTop: 0 }}>Les marques avancent avec les étapes. Tu peux aussi les déplacer à la main : glisse une carte dans une autre colonne ou utilise le menu sous la carte.</p>


      <div className="card">
        <h2>À faire <span className="tag">{todo}</span></h2>
        {!todo && <p className="muted" style={{ margin: 0 }}>Rien à traiter pour le moment. Contacte des marques depuis l’onglet Marques.</p>}
        {replied.map(b => (
          <div className="check" key={b.id} style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px' }}>
              <b>{b.name}</b> <span className="tag">a répondu</span>
              <p className="muted" style={{ margin: '4px 0' }}>« {REPLIES[b.id % REPLIES.length]} »</p>
              <label>Réponse proposée (ton modèle du Suivi)</label>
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

      <div className="board">
        {STAGES.map(([k, l, hint]) => {
          const items = inStage(k);
          return (
            <div className={'col' + (overCol === k ? ' over' : '')} key={k} onDragOver={e => { e.preventDefault(); setOverCol(k); }} onDragLeave={() => setOverCol(o => (o === k ? null : o))} onDrop={() => drop(k)}>
              <h3><span>{l}</span><span>{items.length}</span></h3>
              {items.map(b => (
                <div className="item mv" key={b.id} draggable onDragStart={() => setDragId(b.id)} onDragEnd={() => { setDragId(null); setOverCol(null); }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><CompanyLogo brand={b} size={24} /><b>{b.name}</b></span>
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
    </>
  );
}
