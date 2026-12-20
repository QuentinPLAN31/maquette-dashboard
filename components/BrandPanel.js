'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import CompanyLogo from '@/components/CompanyLogo';
import { useBrands } from '@/lib/useBrands';
import { useStore } from '@/lib/useStore';
import { fitFor } from '@/lib/fit';

import { DEFAULT_MSGS, fillMsg } from '@/lib/messages';
const DEFAULT_TPL = DEFAULT_MSGS.first;
const NETS = [
  ['instagram', 'Instagram', 30],
  ['tiktok', 'TikTok', 30],
  ['linkedin', 'LinkedIn', 20],
  ['x', 'X', 30],
];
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
  const quickNet = (() => { if (addr) return { k: 'email', l: 'Email' }; const n = NETS.find(([k]) => (brand.links || {})[k]); return n ? { k: n[0], l: n[1] } : null; })();
  const quick = () => { if (!quickNet) return; if (quickNet.k === 'email') sendEmail(); else openNet(quickNet.k, quickNet.l); };
  quickRef.current = quick;

  return (
    <aside className="drawer" role="dialog" aria-label={`Contacter ${brand.name}`}>
      <div className="drawer-h">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><CompanyLogo brand={brand} size={48} /><div><h2 style={{ margin: 0 }}>{brand.name}{brand.featured && <em className="feat-tag">★ Recommandé</em>}</h2><div className="muted" style={{ fontSize: 13 }}>{brand.handle ? brand.handle + ' · ' : ''}{brand.theme || '—'} · {brand.type}</div></div></div>
        <div style={{ display: 'flex', gap: 8 }}>
          {onSave && <button className={'bp-save' + (saved ? ' on' : '')} onClick={onSave}>{saved ? '★ Enregistrée' : '☆ Enregistrer'}</button>}
          <button className="bp-x" onClick={onClose} aria-label="Fermer" title="Fermer">✕</button>
        </div>
      </div>
      {done.length > 0 && <p className="okc" style={{ margin: '8px 0' }}>Déjà contactée : {done.join(', ')}</p>}
      {(() => { const f = fitFor(brand, mine); return (
        <div className={'bp-fit' + (f.match ? ' good' : '')}><b>{f.title}</b><p>{f.text}</p></div>
      ); })()}

      {rafale && list.length > 1 && (
        <div className="rafale">
          <div className="rafale-bar"><i style={{ width: ((idx + 1) / list.length * 100) + '%' }} /></div>
          <b>Mode rafale · {idx + 1} / {list.length}</b>
          <span>Entrée = envoyer, puis Entrée = valider et passer à la suivante</span>
          <button className="btn rafale-go" disabled={!quickNet || !!pending} onClick={quick}>{quickNet ? 'Envoyer par ' + quickNet.l + ' ↵' : 'Aucun contact trouvé'}</button>
        </div>
      )}
      <label>Message (modifiable avant l’envoi)</label>
      <textarea value={text} onChange={e => setText(e.target.value)} style={{ minHeight: 120 }} />
      <p style={{ margin: '6px 0 12px' }}><button className="btn sm ghost" onClick={() => setEditTpl(!editTpl)}>{editTpl ? 'Masquer le modèle' : 'Modifier le modèle commun'}</button></p>
      {editTpl && (
        <div style={{ marginBottom: 12 }}>
          <label>Modèle commun ({'{marque}'} et {'{theme}'} sont remplacés)</label>
          <textarea value={tpl} onChange={e => setTpl(e.target.value)} />
          <button className="btn sm ghost" onClick={() => setTpl(DEFAULT_TPL)} style={{ marginTop: 6 }}>Rétablir le modèle d’origine</button>
        </div>
      )}

      {brand.imported && (
        <div className="bp-info">
          {brand.desc && <p>{brand.desc}</p>}
          <dl>
            {brand.site && <><dt>Site</dt><dd><a href={'https://' + brand.site} target="_blank" rel="noopener noreferrer">{brand.site}</a></dd></>}
            {brand.lang && <><dt>Langue</dt><dd>{brand.lang === 'fr' ? 'Français' : brand.lang === 'en' ? 'Anglais' : brand.lang}</dd></>}
            {brand.votes > 0 && <><dt>Product Hunt</dt><dd>{brand.votes} votes au lancement</dd></>}
            <dt>Contact</dt><dd>{brand.email ? 'Email' : ''}{brand.email && (brand.socials || []).length ? ' + ' : ''}{(brand.socials || []).join(', ') || (brand.email ? '' : 'à trouver')}</dd>
          </dl>
        </div>
      )}
      {brand.imported && (
        <div className="bp-find">
          <label>Trouver le contact de la marque</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {brand.site && <a className="btn sm ghost" href={'https://' + brand.site} target="_blank" rel="noopener noreferrer">Site officiel</a>}
            {brand.ph && <a className="btn sm ghost" href={'https://www.producthunt.com/products/' + brand.ph} target="_blank" rel="noopener noreferrer">Fiche Product Hunt</a>}
            <a className="btn sm ghost" href={'https://www.google.com/search?q=' + encodeURIComponent('"' + brand.name + '" contact email')} target="_blank" rel="noopener noreferrer">Chercher son email</a>
          </div>
          {!brand.email && (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input type="email" value={mailIn} onChange={e => setMailIn(e.target.value)} placeholder="Colle ici l’email trouvé" />
              <button className="btn sm" disabled={!/.+@.+\..+/.test(mailIn)} onClick={() => { bmeta.setEmail(brand.id, mailIn); setMailIn(''); }}>Enregistrer</button>
            </div>)}
        </div>
      )}
      <label>Contacter par</label>
      <div className="chan">
        <button className="btn" disabled={!brand.email} onClick={sendEmail}>Email{!brand.email ? ' (à ajouter ci-dessus)' : ''}</button>
        {NETS.map(([k, l, lim]) => (
          <button key={k} className="btn ghost" disabled={brand.imported && !(brand.links || {})[k]} onClick={() => openNet(k, l)}>{l}{best.includes(k) ? ' ★' : ''}<small>{brand.imported && !(brand.links || {})[k] ? 'non trouvé' : count(k) + '/' + lim + ' aujourd’hui'}</small></button>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 12.5, margin: '8px 0' }}>★ = canal conseillé pour ce type de marque. Le compteur est un repère prudent pour ne pas envoyer trop de messages d’un coup ; ce n’est pas une règle officielle des réseaux.</p>
      {addr && <p style={{ fontSize: 13.5, margin: '0 0 6px' }}><b>{addr}</b>{(brand.emails || []).length > 1 && <span className="muted"> · autres : {brand.emails.slice(1).join(', ')}</span>}</p>}
      {brand.email && <p className="muted" style={{ fontSize: 12.5, margin: '0 0 8px' }}>Email : s’ouvre dans Gmail, prêt à envoyer. Pas Gmail ? <a href={mailtoHref()} style={{ color: '#3d5fff', fontWeight: 600 }}>Ouvrir avec ma messagerie</a>.</p>}

      {note && <div className="msg" style={{ marginTop: 12 }}>{note}</div>}
      {pending && (
        <div className="confirm">
          <b>Message envoyé sur {pending.label} ?</b>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <button className="btn" onClick={confirm}>Oui{next ? ', marque suivante' : ''} ↵</button>
            <button className="btn ghost" onClick={() => { setPending(null); setNote(''); }}>Pas encore</button>
          </div>
        </div>
      )}

      <div className="drawer-f">
        <span className="muted">{idx >= 0 ? `${idx + 1} / ${list.length}` : ''}</span>
        <button className="btn sm ghost" disabled={!next} onClick={() => next && onOpen(next.id)}>Passer à la suivante →</button>
      </div>
    </aside>
  );
}
