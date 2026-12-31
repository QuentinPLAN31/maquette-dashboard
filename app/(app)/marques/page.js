'use client';
import { useEffect, useMemo, useState } from 'react';
import CompanyLogo from '@/components/CompanyLogo';
import { useBrands } from '@/lib/useBrands';
import { THEMES, GENERAL } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import BrandPanel from '@/components/BrandPanel';

const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const LABELS = { new: 'Nouvelle', todo: 'À contacter', contacted: 'Envoyé', followup: 'Relancée', replied: 'A répondu', test: 'Vidéo test', client: 'Contrat', archived: 'Archivée' };
const B2B = /\b(b2b|saas|teams?|enterprises?|api|apis|developers?|devs?|sales|crm|workflow|workflows|agents?|agencies|agency|startups?|founders?|engineers?|infrastructure|devops|compliance|analytics|recruit\w*|hiring|marketers?|businesses|companies|customer support|lead gen\w*|outbound|seo|automation|platform for|no-code|open[- ]source|sdk|cloud|security|leads?|funnels?|shopify|investors?|screener|software|platform|build|ship|deploy|dashboard|ecommerce|e-commerce|merchants?|stores?|brands?|creators?|influencers?|ads?|content|publish\\w*|billing|invoice\\w*|payments?|saas|dev|ios and android|mac|llm|ai agents?|prompts?|data|tokens?|credits?|models?|bots?|chatbots?|extension|plugin|integration\\w*|app review|tech pack)\b/i;
const CONSO_THEMES = ['Alimentation', 'Beauté', 'Mode', 'Sport & bien-être', 'Maison & déco'];
const CONSO_WORDS = /\b(money|earn|cash|side hustle|savings?|budget|invest\w*|recipes?|food|meal|cook\w*|fitness|workout|health|sleep|habit|travel|dating|fashion|beauty|skin\w*|home|kids|parents?|pets?|students?|learn\w*|language|game|games|photo|music|personal|your life|daily|diet)\b/i;
const isConsumer = b => {
  const t = (b.desc || '') + ' ' + (b.name || '');
  if (b.type === 'E-com') return !B2B.test(t);
  if (B2B.test(t)) return false;
  return CONSO_THEMES.includes(b.theme) || CONSO_WORDS.test(t);
};
const SORTS = { score: 'Potentiel', name: 'Nom (A-Z)', theme: 'Univers' };

function Star({ on, onClick }) {
  return (
    <button type="button" className={'bx-star' + (on ? ' on' : '')} onClick={onClick} aria-label={on ? 'Retirer des enregistrées' : 'Enregistrer cette marque'} aria-pressed={on}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" /></svg>
    </button>
  );
}

export default function Marques() {
  const [all, addBrand, , bmeta] = useBrands();
  const [shown, setShown] = useState(60);
  const [status, setStatus] = useStore('status', {});
  const [chan] = useStore('channels', {});
  const [mine, setMine, themesReady] = useStore('myThemes', null);
  const [saved, setSaved] = useStore('saved', []);
  const [seen, setSeen] = useStore('seen', []);
  const [openId, setOpenId] = useState(null);
  const [queue, setQueue] = useState(null);
  const [tab, setTab] = useState('all');
  const [theme, setTheme] = useState('');
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('score');
  const [contact, setContact] = useState('');
  const [lang, setLang] = useState('');
  const [sel, setSel] = useState(new Set());
  const [msg, setMsg] = useState('');
  const [editThemes, setEditThemes] = useState(false);
  const [pick, setPick] = useState([]);
  const [add, setAdd] = useState({ type: 'SaaS', email: '' });
  const st = id => status[id] || 'new';
  const hasMine = !!(mine && mine.length);
  const focus = hasMine ? mine : GENERAL;
  const inFocus = b => b.featured || (hasMine ? focus.includes(b.theme) : isConsumer(b));
  const myLabel = 'Dans tes univers';

  useEffect(() => { if (themesReady && mine === null) setEditThemes(true); }, [themesReady, mine]);
  useEffect(() => { if (themesReady) setTab('mine'); }, [themesReady]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setShown(60); }, [tab, theme, type, q, sort, contact, lang]);
  useEffect(() => { if (editThemes) setPick(mine || []); }, [editThemes]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = id => { setOpenId(id); setSeen(s => (s.includes(id) ? s : [...s, id])); };
  const toggleSave = id => setSaved(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

  const base = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    return all
      .filter(b => !type || b.type === type)
      .filter(b => !theme || b.theme === theme)
      .filter(b => !contact || (contact === 'email' ? b.email : contact === 'social' ? (b.socials || []).length > 0 : b.email || (b.socials || []).length > 0))
      .filter(b => !lang || b.lang === lang)
      .filter(b => { const hay = b.hay || norm([b.name, b.handle, b.theme, b.type === 'E-com' ? 'e-commerce boutique' : 'saas logiciel application', b.pain, b.goal, b.offer].join(' ')); return terms.every(t => hay.includes(t)); });
  }, [all, q, type, theme, contact, lang]);
  const counts = {
    all: base.length,
    mine: base.filter(inFocus).length,
    saved: base.filter(b => saved.includes(b.id)).length,
    fresh: base.filter(b => st(b.id) === 'new').length,
  };
  const list = useMemo(() => base
    .filter(b => tab === 'all' || (tab === 'mine' && inFocus(b)) || (tab === 'saved' && saved.includes(b.id)) || (tab === 'fresh' && (st(b.id) === 'new' || st(b.id) === 'todo')))
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'theme' ? (a.theme || '').localeCompare(b.theme || '') || b.score - a.score : b.score - a.score)),
  [base, tab, sort, saved, status, mine, hasMine]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = id => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); setSel(n); };
  const isOpen = id => st(id) === 'new' || st(id) === 'todo';
  const selectable = list.slice(0, shown).filter(b => isOpen(b.id));
  const allOn = selectable.length > 0 && selectable.every(b => sel.has(b.id));
  const send = () => {
    const ids = [...sel].filter(isOpen);
    if (!ids.length) return;
    setQueue(ids); open(ids[0]); setSel(new Set());
  };
  const toSuivi = ids => {
    const n = ids.filter(id => st(id) === 'new');
    if (!n.length) return;
    setStatus(s => ({ ...s, ...Object.fromEntries(n.map(id => [id, 'todo'])) }));
    setMsg(n.length === 1 ? 'Marque ajoutée au Suivi, statut « À contacter ».' : n.length + ' marques ajoutées au Suivi, statut « À contacter ».');
    setSel(new Set());
  };
  const create = () => {
    const b = addBrand(q, add.type, add.email);
    setMsg(`« ${b.name} » ajoutée à ta liste.${b.email ? '' : ' Ajoute un email pour pouvoir la contacter.'}`);
    setAdd({ type: add.type, email: '' }); setQ('');
  };
  const saveThemes = () => { setMine(pick); setEditThemes(false); if (pick.length) setTab('mine'); };
  const count = t => all.filter(b => b.theme === t).length;

  return (
    <>
      <div className="bx-head">
        <div><h1>Marques</h1><p className="muted" style={{ margin: 0 }}>{bmeta.loading ? 'Chargement des marques…' : all.length.toLocaleString('fr-FR') + ' marques classées par potentiel.'} Ouvre une fiche pour voir comment la contacter.</p></div>
      </div>
      {msg && <div className="msg">{msg}</div>}

      {editThemes && (
        <div className="card">
          <h2>Quels univers te parlent ?</h2>
          <p className="muted" style={{ marginTop: 0 }}>On affiche d’abord les marques de tes univers. Tu peux changer quand tu veux.</p>
          <div className="bx-themes">{THEMES.map(t => (
            <label key={t} className={'bx-theme' + (pick.includes(t) ? ' on' : '')}>
              <input type="checkbox" checked={pick.includes(t)} onChange={() => setPick(p => (p.includes(t) ? p.filter(x => x !== t) : [...p, t]))} />
              <span>{t}</span><em>{count(t)}</em>
            </label>))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            <button className="btn" onClick={saveThemes}>{pick.length ? `Valider (${pick.length})` : 'Continuer sans univers'}</button>
            {mine !== null && <button className="btn ghost" onClick={() => setEditThemes(false)}>Annuler</button>}
          </div>
        </div>
      )}

      <div className="bx-bar">
        <input className="bx-search" placeholder="Rechercher…" value={q} onChange={e => setQ(e.target.value)} />
        <select value={theme} onChange={e => setTheme(e.target.value)} aria-label="Univers"><option value="">Tous les univers</option>{THEMES.map(t => <option key={t} value={t}>{t}</option>)}</select>
        <select value={type} onChange={e => setType(e.target.value)} aria-label="Type"><option value="">Tous les types</option><option value="SaaS">SaaS</option><option value="E-com">E-commerce</option></select>
        <select value={contact} onChange={e => setContact(e.target.value)} aria-label="Contact"><option value="">Tous les contacts</option><option value="any">Contact trouvé</option><option value="email">Avec email</option><option value="social">Avec réseaux</option></select>
        <select value={lang} onChange={e => setLang(e.target.value)} aria-label="Langue"><option value="">Toutes les langues</option><option value="fr">Site en français</option><option value="en">Site en anglais</option></select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Trier par">{Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>Trier : {l}</option>)}</select>
      </div>

      <div className="bx-tabs" role="tablist">
        {[['mine', myLabel], ['all', 'Toutes'], ['saved', 'Enregistrées'], ['fresh', 'Pas encore contactées']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<em>{counts[k]}</em></button>))}
        <span style={{ flex: 1 }} />
        <button className="bx-link" onClick={() => setEditThemes(true)}>Modifier mes univers</button>
      </div>
      {tab === 'mine' && <p className="muted" style={{ fontSize: 13, margin: '-4px 0 12px' }}>Les marques de {hasMine ? 'tes univers : ' + mine.join(', ') : 'thèmes grand public'}, triées par potentiel. L’onglet « Toutes » montre aussi les autres univers, avec leur propre potentiel.</p>}

      {list.length === 0 ? (
        <div className="card bx-empty">
          <b>Aucune marque ne correspond{q.trim() ? ` à « ${q.trim()} »` : ''}.</b>
          {q.trim() ? (
            <>
              <p className="muted">Tu connais cette marque ? Ajoute-la à ta liste pour la contacter et préparer ses vidéos.</p>
              <div className="row">
                <div className="fit"><label>Type</label><select value={add.type} onChange={e => setAdd({ ...add, type: e.target.value })}><option value="SaaS">SaaS</option><option value="E-com">E-commerce</option></select></div>
                <div><label>Email de contact (optionnel)</label><input type="email" value={add.email} onChange={e => setAdd({ ...add, email: e.target.value })} placeholder="contact@marque.com" /></div>
                <div className="fit"><button className="btn coral" onClick={create}>Ajouter « {q.trim()} »</button></div>
              </div>
            </>
          ) : <p className="muted" style={{ marginBottom: 0 }}>Change les filtres ou l’onglet pour voir d’autres marques.</p>}
        </div>
      ) : (
        <div className="card bx-card">
          <div className="scroll"><table className="bx-table">
            <thead><tr>
              <th style={{ width: 34 }}><input type="checkbox" checked={allOn} disabled={!selectable.length} onChange={() => setSel(allOn ? new Set() : new Set(selectable.map(b => b.id)))} aria-label="Tout sélectionner" /></th>
              <th style={{ width: 40 }} />
              <th>Marque</th><th>Univers</th><th>Type</th>
              <th title="Estimation indicative : popularité de la marque, lancement récent, informations disponibles">Potentiel</th>
              <th>Contact</th><th>Statut</th><th />
            </tr></thead>
            <tbody>{list.slice(0, shown).map(b => (
              <tr key={b.id} className={(seen.includes(b.id) ? 'seen ' : '') + (b.featured ? 'bx-feat' : '')}>
                <td><input type="checkbox" disabled={!isOpen(b.id)} checked={sel.has(b.id)} onChange={() => toggle(b.id)} aria-label={`Sélectionner ${b.name}`} /></td>
                <td><Star on={saved.includes(b.id)} onClick={() => toggleSave(b.id)} /></td>
                <td>
                  <button className="bx-name" onClick={() => open(b.id)}><CompanyLogo brand={b} /><span><b>{b.name}{b.featured && <em className="feat-tag">★ Recommandé</em>}</b><small>{b.sub || b.handle}</small></span></button>
                </td>
                <td>{b.theme || '—'}</td>
                <td><span className="tag">{b.type}</span></td>
                <td style={{ minWidth: 120 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><div className="bar" style={{ flex: 1 }}><i style={{ width: b.score + '%' }} /></div><b>{b.score}</b></div></td>
                <td className={b.email ? 'okc' : 'muted'} style={{ fontSize: 13 }}>{b.email ? 'Email' + ((b.socials || []).length ? ' + ' + b.socials.length + ' réseau' + (b.socials.length > 1 ? 'x' : '') : '') : (b.socials || []).length ? b.socials.join(', ') : 'À trouver'}</td>
                <td><span className={'bx-st s-' + st(b.id)}>{LABELS[st(b.id)]}</span>{(chan[b.id] || []).length > 0 && <small className="bx-ch">{chan[b.id].join(' + ')}</small>}</td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{st(b.id) === 'new' ? <button className="btn sm ghost" onClick={() => toSuivi([b.id])}>+ Suivi</button> : st(b.id) === 'todo' ? <small className="muted">✓ Dans le suivi</small> : null}</td>
              </tr>))}</tbody>
          </table></div>
          {list.length > shown && <div style={{ textAlign: 'center', marginTop: 14 }}><button className="btn ghost" onClick={() => setShown(n => n + 100)}>Afficher 100 de plus ({(list.length - shown).toLocaleString('fr-FR')} restantes)</button></div>}
          {q.trim() && !all.some(b => norm(b.name) === norm(q)) && (
            <p className="muted" style={{ margin: '14px 0 0' }}>Une marque qui manque ? <button className="bx-link" onClick={create}>Ajouter « {q.trim()} »</button></p>
          )}
        </div>
      )}

      {sel.size > 0 && (
        <div className="bx-act" role="region" aria-label="Actions sur la sélection">
          <span><b>{sel.size}</b> marque{sel.size > 1 ? 's' : ''} sélectionnée{sel.size > 1 ? 's' : ''}</span>
          <button className="btn ghost sm" onClick={() => setSel(new Set())}>Annuler</button>
          <button className="btn ghost sm" onClick={() => toSuivi([...sel])}>Ajouter au Suivi</button>
          <button className="btn" onClick={send}>Contacter la sélection</button>
        </div>
      )}
      {openId && all.find(b => b.id === openId) && <BrandPanel rafale={!!queue} brand={all.find(b => b.id === openId)} list={queue ? queue.map(id => all.find(b => b.id === id)).filter(Boolean) : list} mine={mine} saved={saved.includes(openId)} onSave={() => toggleSave(openId)} onClose={() => { setOpenId(null); setQueue(null); }} onOpen={open} />}
    </>
  );
}
