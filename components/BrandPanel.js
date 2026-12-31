'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import CompanyLogo from '@/components/CompanyLogo';
import { useBrands } from '@/lib/useBrands';
import { useStore } from '@/lib/useStore';
import { fitFor } from '@/lib/fit';
import { LOGOS } from '@/lib/logos';

import { DEFAULT_MSGS, fillMsg } from '@/lib/messages';
const DEFAULT_TPL = DEFAULT_MSGS.first;
const NETS = [
  ['instagram', 'Instagram', 30],
  ['tiktok', 'TikTok', 30],
  ['linkedin', 'LinkedIn', 20],
  ['x', 'X', 30],
];
const PLAT = Object.fromEntries(LOGOS.platforms.map(p => [p.title.toLowerCase(), p.path]));
const ICON = {
  instagram: PLAT.instagram,
  tiktok: PLAT.tiktok,
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  email: 'M1.5 4.5h21A1.5 1.5 0 0 1 24 6v12a1.5 1.5 0 0 1-1.5 1.5h-21A1.5 1.5 0 0 1 0 18V6a1.5 1.5 0 0 1 1.5-1.5zm.9 2.1v.35l9.6 6.3 9.6-6.3V6.6zm19.2 2.75-9.05 5.94a1 1 0 0 1-1.1 0L2.4 9.35v7.95h19.2z',
};
const NetIcon = ({ k }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={ICON[k]} /></svg>;
const BEST = { SaaS: ['linkedin', 'x'], 'E-com': ['instagram', 'tiktok'] };
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
const today = () => new Date().toISOString().slice(0, 10);

function urlFor(b, net) {
  if (b.links && b.links[net]) return b.links[net];
  const h = (b.handle || '').replace('@', '') || slug(b.name);
  return { instagram: `https://www.instagram.com/${h}/`, tiktok: `https://www.tiktok.com/@${h}`, linkedin: `https://www.linkedin.com/company/${slug(b.name)}/`, x: `https://x.com/${h}` }[net];
}

export default function BrandPanel({ brand, list, rafale, mine, saved, onSave, onClose, onOpen }) {
  const [, , , bmeta] = useBrands();
  const [mailIn, setMailIn] = useState('');
  const [tplRaw, setTpl] = useStore('dmTemplate', null);
  const tpl = tplRaw || DEFAULT_TPL;
  const [prof] = useStore('profile', null);
  const [status, setStatus] = useStore('status', {});
  const [chan, setChan] = useStore('channels', {});
  const [log, setLog] = useStore('dmLog', {});
  const [, setSent] = useStore('sent', {});
  const [text, setText] = useState('');
  const [pending, setPending] = useState(null);
  const [note, setNote] = useState('');
  const [editTpl, setEditTpl] = useState(false);
  const pendingRef = useRef(null);
  pendingRef.current = pending;
  const quickRef = useRef(null);

  const firstName = (prof && (prof.first || prof.name)) || '';
  const base = useMemo(() => fillMsg(tpl, brand, firstName), [tpl, brand, firstName]);
  useEffect(() => { setText(base); setNote(''); setPending(null); }, [base]);

  const count = net => (log[today()] || {})[net] || 0;
  const best = BEST[brand.type] || [];
  const idx = list.findIndex(b => b.id === brand.id);
  const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

  const markSent = (net, label) => {
    setSent(x => (x[brand.id] ? x : { ...x, [brand.id]: { name: brand.name, at: new Date().toISOString() } }));
    setStatus(s => ({ ...s, [brand.id]: s[brand.id] && s[brand.id] !== 'new' && s[brand.id] !== 'todo' ? s[brand.id] : 'contacted' }));
    setChan(c => ({ ...c, [brand.id]: [...new Set([...(c[brand.id] || []), label])] }));
    if (net !== 'email') setLog(l => ({ ...l, [today()]: { ...(l[today()] || {}), [net]: ((l[today()] || {})[net] || 0) + 1 } }));
  };

  const openNet = (net, label) => {
    try { navigator.clipboard.writeText(text); } catch (_) {}
    window.open(urlFor(brand, net), '_blank', 'noopener');
    setPending({ net, label });
    setNote(`Message copié. Colle-le dans la conversation avec Ctrl+V (ou ⌘V), envoie-le, puis ferme l’onglet : tu reviens ici.`);
  };
  const addr = brand.emailAddr || (typeof brand.email === 'string' ? brand.email : '');
  const mailParts = () => ({ to: encodeURIComponent(addr), su: encodeURIComponent('Vidéo test pour ' + brand.name), body: encodeURIComponent(text) });
  const sendEmail = () => {
    const m = mailParts();
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${m.to}&su=${m.su}&body=${m.body}`, '_blank', 'noopener');
    setPending({ net: 'email', label: 'Email' });
    setNote('Gmail s’ouvre avec le message prêt. Envoie-le, puis reviens ici pour valider.');
  };
  const mailtoHref = () => { const m = mailParts(); return `mailto:${addr}?subject=${m.su}&body=${m.body}`; };
  const confirm = () => {
    markSent(pending.net, pending.label);
    setPending(null);
    if (next) onOpen(next.id); else onClose();
  };

  // Au retour sur l’onglet, on demande directement si le message est parti.
  useEffect(() => {
    const f = () => { if (document.visibilityState === 'visible' && pendingRef.current) setNote('Message envoyé ? Valide pour passer à la marque suivante.'); };
    document.addEventListener('visibilitychange', f);
    window.addEventListener('focus', f);
    return () => { document.removeEventListener('visibilitychange', f); window.removeEventListener('focus', f); };
  }, []);
  useEffect(() => {
    const k = e => { if (e.key === 'Enter' && !['TEXTAREA', 'INPUT', 'SELECT', 'BUTTON'].includes(document.activeElement?.tagName)) { if (pendingRef.current) confirm(); else if (quickRef.current) quickRef.current(); } if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const done = chan[brand.id] || [];
  const has = k => k === 'email' ? !!addr : !(brand.imported && !(brand.links || {})[k]);
  const ALL = [['email', 'Email'], ...NETS.map(([k, l]) => [k, l])];
  const quickNet = (() => {
    if (addr) return { k: 'email', l: 'Email' };
    const order = [...best, ...NETS.map(n => n[0])];
    const k = order.find(x => has(x));
    return k ? { k, l: ALL.find(a => a[0] === k)[1] } : null;
  })();
  const go = (k, l) => { if (k === 'email') sendEmail(); else openNet(k, l); };
  const quick = () => { if (quickNet) go(quickNet.k, quickNet.l); };
  quickRef.current = quick;
  const [editMsg, setEditMsg] = useState(false);
  useEffect(() => { setEditMsg(false); }, [brand.id]);
  const f = fitFor(brand, mine);

  return (
    <aside className="drawer" role="dialog" aria-label={`Contacter ${brand.name}`}>
      <div className="drawer-h">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><CompanyLogo brand={brand} size={44} /><div><h2 style={{ margin: 0 }}>{brand.name}{brand.featured && <em className="feat-tag">★ Recommandé</em>}</h2><div className="muted" style={{ fontSize: 13 }}>{brand.theme || '—'} · {brand.type}{brand.site ? <> · <a href={'https://' + brand.site} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>{brand.site}</a></> : ''}</div></div></div>
        <div style={{ display: 'flex', gap: 8 }}>
          {onSave && <button className={'bp-save' + (saved ? ' on' : '')} onClick={onSave} title={saved ? 'Enregistrée' : 'Enregistrer'}>{saved ? '★' : '☆'}</button>}
          <button className="bp-x" onClick={onClose} aria-label="Fermer" title="Fermer">✕</button>
        </div>
      </div>
      {list.length > 1 && idx >= 0 && <div className="qx-prog"><i style={{ width: ((idx + 1) / list.length * 100) + '%' }} /><span>{idx + 1} / {list.length}</span></div>}
      {done.length > 0 && <p className="okc" style={{ margin: '8px 0 0' }}>Déjà contactée : {done.join(', ')}</p>}

      <div className="qx">
        <div className="qx-msg">
          {editMsg
            ? <textarea autoFocus value={text} onChange={e => setText(e.target.value)} />
            : <p onClick={() => setEditMsg(true)} title="Cliquer pour modifier">{text}</p>}
          <button className="qx-edit" onClick={() => setEditMsg(!editMsg)}>{editMsg ? 'OK' : '✎ Modifier'}</button>
        </div>

        {!pending ? (
          quickNet ? (
            <button className={'qx-go net-' + quickNet.k} onClick={quick}>
              <NetIcon k={quickNet.k} /><span>{quickNet.k === 'email' ? 'Ouvrir Gmail avec le message' : 'Copier le message et ouvrir ' + quickNet.l}</span><kbd>↵</kbd>
            </button>
          ) : (
            <div className="qx-none">
              <b>Aucun contact trouvé pour cette marque.</b>
              <div className="qx-find">
                <a className="btn sm ghost" href={'https://www.google.com/search?q=' + encodeURIComponent('"' + brand.name + '" contact email')} target="_blank" rel="noopener noreferrer">Chercher son email</a>
                {brand.site && <a className="btn sm ghost" href={'https://' + brand.site} target="_blank" rel="noopener noreferrer">Site officiel</a>}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input type="email" value={mailIn} onChange={e => setMailIn(e.target.value)} placeholder="Colle ici l’email trouvé" />
                <button className="btn sm" disabled={!/.+@.+\..+/.test(mailIn)} onClick={() => { bmeta.setEmail(brand.id, mailIn); setMailIn(''); }}>OK</button>
              </div>
            </div>
          )
        ) : (
          <div className="qx-done">
            <button className="qx-go qx-ok" onClick={confirm}><span>✓ Envoyé{next ? ', marque suivante' : ''}</span><kbd>↵</kbd></button>
            <div className="qx-row2">
              <span className="muted">{pending.net === 'email' ? 'Envoie le mail dans Gmail, puis reviens ici.' : 'Message copié : colle-le (⌘V), envoie, reviens ici.'}</span>
              <button className="qx-link" onClick={() => { setPending(null); setNote(''); }}>Pas encore</button>
            </div>
          </div>
        )}

        <div className="qx-nets">
          {ALL.map(([k, l]) => (
            <button key={k} className={'qx-net net-' + k + (quickNet && quickNet.k === k ? ' main' : '')} disabled={!has(k)} title={has(k) ? l + (k !== 'email' ? ' · ' + count(k) + '/' + (NETS.find(n => n[0] === k) || [])[2] + ' aujourd’hui' : '') : l + ' : non trouvé'} onClick={() => go(k, l)}>
              <NetIcon k={k} />{best.includes(k) && <i>★</i>}
            </button>
          ))}
          {next && <button className="qx-skip" onClick={() => onOpen(next.id)}>Passer →</button>}
        </div>
        {addr && <p className="qx-addr">{addr}{(brand.emails || []).length > 1 && <span className="muted"> · autres : {brand.emails.slice(1).join(', ')}</span>}</p>}
      </div>

      <details className="qx-more">
        <summary>Détails de la marque et réglages</summary>
        <div className={'bp-fit' + (f.match ? ' good' : '')}><b>{f.title}</b><p>{f.text}</p></div>
        {brand.desc && <p style={{ fontSize: 14 }}>{brand.desc}</p>}
        {brand.imported && quickNet && (
          <div className="bp-find">
            <label>Autre contact</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {brand.site && <a className="btn sm ghost" href={'https://' + brand.site} target="_blank" rel="noopener noreferrer">Site officiel</a>}
              <a className="btn sm ghost" href={'https://www.google.com/search?q=' + encodeURIComponent('"' + brand.name + '" contact email')} target="_blank" rel="noopener noreferrer">Chercher son email</a>
            </div>
            {!brand.email && (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input type="email" value={mailIn} onChange={e => setMailIn(e.target.value)} placeholder="Colle ici l’email trouvé" />
                <button className="btn sm" disabled={!/.+@.+\..+/.test(mailIn)} onClick={() => { bmeta.setEmail(brand.id, mailIn); setMailIn(''); }}>Enregistrer</button>
              </div>)}
          </div>
        )}
        <label>Modèle commun à toutes les marques ({'{marque}'} et {'{theme}'} sont remplacés)</label>
        <textarea value={tpl} onChange={e => setTpl(e.target.value)} />
        <button className="btn sm ghost" onClick={() => setTpl(DEFAULT_TPL)} style={{ marginTop: 6 }}>Rétablir le modèle d’origine</button>
        {addr && <p className="muted" style={{ fontSize: 12.5 }}>Pas Gmail ? <a href={mailtoHref()} style={{ color: '#3d5fff', fontWeight: 600 }}>Ouvrir avec ma messagerie</a>.</p>}
        <p className="muted" style={{ fontSize: 12 }}>★ = canal conseillé pour ce type de marque. Le compteur du jour (au survol d’un logo) est un repère prudent, pas une règle officielle des réseaux.</p>
      </details>
    </aside>
  );
}
