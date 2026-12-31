'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useBrands } from '@/lib/useBrands';
import './admin.css';

const eur = n => (Math.round((n || 0) * 100) / 100).toLocaleString('fr-FR') + ' €';
const nf = n => (n || 0).toLocaleString('fr-FR');
const d = s => (s ? new Date(s).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—');
const dt = s => (s ? new Date(s).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—');
const pct = (a, b) => (b ? Math.round((a / b) * 100) + ' %' : '—');
const OKS = ['active', 'trialing', 'past_due', 'completed'];
const STL = { todo: 'À contacter', contacted: 'Contactée', followup: 'Relancée', replied: 'A répondu', test: 'Vidéo test', client: 'Contrat' };
const ANS = { exp: 'Expérience', when: 'Échéance', price: 'Tarif visé / vidéo', daily: 'Temps par jour', care: '« On s’occupe de tout »', face: 'Visage', gear: 'Matériel', dream: 'Rêve', block: 'Blocage', goal: 'Objectif mensuel' };
const replied = s => (s.replied || 0) + (s.test || 0) + (s.client || 0);

function Bars({ data, fmt = nf, max: mx }) {
  const e = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  const max = mx || Math.max(1, ...e.map(x => x[1]));
  if (!e.length) return <p className="ad-empty">Rien pour l’instant.</p>;
  return <div className="ad-bars">{e.map(([k, v]) => <div key={k} className="ad-bar"><span>{STL[k] || k}</span><i><b style={{ width: (v / max) * 100 + '%' }} /></i><em>{fmt(v)}</em></div>)}</div>;
}
function Days({ data, days = 30 }) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) { const k = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); out.push([k, (data || {})[k] || 0]); }
  const max = Math.max(1, ...out.map(x => x[1]));
  return <div className="ad-days">{out.map(([k, v]) => <div key={k} title={k + ' : ' + v}><b style={{ height: (v / max) * 100 + '%' }} />{v > 0 && <em>{v}</em>}</div>)}</div>;
}
function Table({ cols, rows, initial, search }) {
  const [sort, setSort] = useState(initial || [cols[0].k, -1]);
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const f = t ? rows.filter(r => cols.some(c => String(c.s ? c.s(r) : r[c.k] ?? '').toLowerCase().includes(t))) : rows;
    const c = cols.find(x => x.k === sort[0]);
    const val = r => (c && c.v ? c.v(r) : r[sort[0]]);
    return [...f].sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''))) * sort[1]; });
  }, [rows, sort, q, cols]);
  const csv = () => {
    const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const txt = [cols.map(c => esc(c.l)).join(';'), ...list.map(r => cols.map(c => esc(c.v ? c.v(r) : c.r ? (typeof c.r(r) === 'string' || typeof c.r(r) === 'number' ? c.r(r) : r[c.k]) : r[c.k])).join(';'))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv' })); a.download = (search || 'export') + '.csv'; a.click();
  };
  return (
    <>
      <div className="ad-tbar"><input placeholder="Rechercher…" value={q} onChange={e => setQ(e.target.value)} /><span className="muted">{list.length} lignes</span><button className="btn sm ghost" onClick={csv}>Exporter en CSV</button></div>
      <div className="ad-tw"><table className="ad-t"><thead><tr>{cols.map(c => <th key={c.k} onClick={() => setSort([c.k, sort[0] === c.k ? -sort[1] : -1])} className={sort[0] === c.k ? 'on' : ''}>{c.l}{sort[0] === c.k ? (sort[1] < 0 ? ' ↓' : ' ↑') : ''}</th>)}</tr></thead>
        <tbody>{list.slice(0, 500).map((r, i) => <tr key={r.id || r.name || i}>{cols.map(c => <td key={c.k} className={c.n ? 'n' : ''}>{c.r ? c.r(r) : r[c.k]}</td>)}</tr>)}</tbody></table></div>
    </>
  );
}

export default function Admin() {
  const [BRANDS] = useBrands();
  const [st, setSt] = useState({ load: true });
  const [tab, setTab] = useState('vue');
  const load = async () => {
    setSt(s => ({ ...s, load: true }));
    try {
      const { data } = await supabase().auth.getSession();
      const tok = data.session && data.session.access_token;
      const r = await fetch('/api/admin/stats', { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
      const j = await r.json();
      setSt(r.ok ? { data: j } : { err: r.status === 403 ? 'forbidden' : j.error || 'Erreur ' + r.status });
    } catch (e) { setSt({ err: String(e.message || e) }); }
  };
  useEffect(() => { load(); }, []);

  const S = st.data;
  const brands = useMemo(() => {
    if (!S) return [];
    const names = Object.fromEntries((BRANDS || []).map(b => [String(b.id), b.name]));
    const byN = {};
    const get = n => (byN[n] = byN[n] || { name: n, users: 0, sent: 0, status: {}, channels: {}, saved: 0, contracts: 0, amount: 0, paid: 0, payers: 0, videos: 0, views: 0, clicks: 0, signups: 0 });
    S.brandsById.forEach(b => { const n = b.name || names[String(b.id)] || '#' + b.id; const x = get(n); x.users += b.users; x.sent += b.sent; x.saved += b.saved; Object.entries(b.status).forEach(([k, v]) => { x.status[k] = (x.status[k] || 0) + v; }); Object.entries(b.channels).forEach(([k, v]) => { x.channels[k] = (x.channels[k] || 0) + v; }); });
    S.brandsByName.forEach(b => { const x = get(b.name); ['contracts', 'amount', 'paid', 'payers', 'videos', 'views', 'clicks', 'signups'].forEach(k => { x[k] += b[k]; }); });
    return Object.values(byN).map(x => ({ ...x, replied: replied(x.status), tests: (x.status.test || 0) + (x.status.client || 0), clients: x.status.client || 0 }));
  }, [S, BRANDS]);

  if (st.err === 'forbidden') return <div className="card" style={{ padding: 28 }}><h1>Accès réservé</h1><p className="muted">Cette page est réservée à l’administrateur de LookPay.</p></div>;
  if (st.err) return <div className="card" style={{ padding: 28 }}><h1>Admin</h1><p>Impossible de charger les statistiques : {st.err}</p><button className="btn" onClick={load}>Réessayer</button></div>;
  if (!S) return <div className="card" style={{ padding: 28 }}><p className="muted">Chargement des statistiques…</p></div>;

  const U = S.users;
  const active = U.filter(u => u.membership.some(m => OKS.includes(m.status)));
  const caLook = S.payments.filter(p => !['failed', 'refunded'].includes(p.status)).reduce((s, p) => s + p.amount, 0);
  const sum = k => U.reduce((s, u) => s + (u[k] || 0), 0);
  const contacted = U.filter(u => u.sent > 0 || Object.keys(u.status).some(k => k !== 'todo'));
  const withReply = U.filter(u => replied(u.status) > 0);
  const withContract = U.filter(u => u.contracts > 0);
  const withPaid = U.filter(u => u.received > 0);
  const msgs = Object.values(S.totals.daily).reduce((a, b) => a + b, 0) + Object.values(S.totals.channels).length * 0;
  const totalSent = sum('sent');
  const active7 = U.filter(u => u.lastAct && Date.now() - new Date(u.lastAct) < 7 * 86400000).length;
  const funnel = [['Inscrits', U.length], ['Onboarding fini', U.filter(u => u.onboarded).length], ['Abonnés actifs', active.length], ['Ont contacté ≥ 1 marque', contacted.length], ['Ont eu une réponse', withReply.length], ['Ont signé un contrat', withContract.length], ['Ont été payés', withPaid.length]];

  const userCols = [
    { k: 'email', l: 'Utilisateur', r: u => <span><b>{u.name || '—'}</b><br /><small className="muted">{u.email}</small></span>, s: u => u.name + ' ' + u.email },
    { k: 'created', l: 'Inscrit', r: u => d(u.created) },
    { k: 'lastAct', l: 'Dernière activité', r: u => dt(u.lastAct) },
    { k: 'mem', l: 'Abonnement', v: u => (u.membership[0] || {}).status || '', r: u => u.membership.length ? u.membership.map(m => m.status).join(', ') : <span className="muted">aucun</span> },
    { k: 'paidLookpay', l: 'Payé à LookPay', n: 1, r: u => eur(u.paidLookpay) },
    { k: 'goal', l: 'Objectif / mois', n: 1, r: u => (u.goal ? eur(u.goal) : '—') },
    { k: 'themes', l: 'Univers', v: u => u.themes.join(', '), r: u => u.themes.join(', ') || '—' },
    { k: 'sent', l: 'Marques contactées', n: 1 },
    { k: 'rep', l: 'Réponses', n: 1, v: u => replied(u.status), r: u => replied(u.status) },
    { k: 'contracts', l: 'Contrats', n: 1 },
    { k: 'amount', l: 'Montant contrats', n: 1, r: u => eur(u.amount) },
    { k: 'received', l: 'Reçu', n: 1, r: u => eur(u.received) },
    { k: 'videos', l: 'Vidéos', n: 1 },
    { k: 'views', l: 'Vues', n: 1, r: u => nf(u.views) },
    { k: 'saved', l: 'Enregistrées', n: 1 },
  ];
  const brandCols = [
    { k: 'name', l: 'Marque', r: b => <b>{b.name}</b> },
    { k: 'users', l: 'Créateurs qui l’ont contactée', n: 1 },
    { k: 'sent', l: 'Envois', n: 1 },
    { k: 'ch', l: 'Canaux', v: b => Object.keys(b.channels).join(', '), r: b => Object.entries(b.channels).map(([k, v]) => k + ' ' + v).join(' · ') || '—' },
    { k: 'replied', l: 'Réponses', n: 1 },
    { k: 'rate', l: 'Taux de réponse', n: 1, v: b => (b.users ? b.replied / b.users : 0), r: b => pct(b.replied, b.users) },
    { k: 'tests', l: 'Vidéos test', n: 1 },
    { k: 'contracts', l: 'Contrats', n: 1 },
    { k: 'amount', l: 'Montant', n: 1, r: b => eur(b.amount) },
    { k: 'paid', l: 'Payé aux créateurs', n: 1, r: b => eur(b.paid) },
    { k: 'payers', l: 'Créateurs payés', n: 1 },
    { k: 'videos', l: 'Vidéos', n: 1 },
    { k: 'views', l: 'Vues', n: 1, r: b => nf(b.views) },
    { k: 'saved', l: 'Enregistrée par', n: 1 },
  ];

  return (
    <div className="ad">
      <div className="ad-h">
        <div><h1>Admin</h1><p className="muted">Données de tous les comptes · mis à jour {dt(S.at)}</p></div>
        <button className="btn" onClick={load} disabled={st.load}>{st.load ? 'Chargement…' : 'Rafraîchir'}</button>
      </div>
      <div className="bx-tabs">{[['vue', 'Vue d’ensemble'], ['users', 'Utilisateurs'], ['brands', 'Marques'], ['onb', 'Onboarding'], ['pay', 'Paiements']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>

      {tab === 'vue' && <>
        <div className="ad-kpis">
          {[['Inscrits', nf(U.length)], ['Actifs 7 jours', nf(active7)], ['Abonnés actifs', nf(active.length)], ['Chiffre d’affaires LookPay', eur(caLook)],
            ['Marques contactées (envois)', nf(totalSent)], ['Marques distinctes contactées', nf(brands.filter(b => b.users > 0).length)], ['Réponses de marques', nf(U.reduce((s, u) => s + replied(u.status), 0))], ['Contrats signés', nf(sum('contracts'))],
            ['Montant des contrats', eur(sum('amount'))], ['Reçu par les créateurs', eur(sum('received'))], ['Vidéos suivies', nf(sum('videos'))], ['Vues totales', nf(sum('views'))]].map(([l, v]) => <div key={l} className="ad-kpi"><span>{l}</span><b>{v}</b></div>)}
        </div>
        <div className="ad-grid">
          <section className="card ad-c"><h3>Entonnoir</h3>{funnel.map(([l, v], i) => <div key={l} className="ad-fun"><span>{l}</span><i><b style={{ width: (v / Math.max(1, U.length)) * 100 + '%' }} /></i><em>{nf(v)}{i > 0 && <small> · {pct(v, funnel[i - 1][1])}</small>}</em></div>)}</section>
          <section className="card ad-c"><h3>Statuts des marques (tous comptes)</h3><Bars data={S.totals.status} /></section>
          <section className="card ad-c"><h3>Inscriptions (30 jours)</h3><Days data={S.totals.signups} /></section>
          <section className="card ad-c"><h3>Messages envoyés par jour (30 jours)</h3><Days data={S.totals.daily} /><p className="muted ad-note">Messages sur les réseaux comptés par le compteur du jour ; les emails n’y sont pas.</p></section>
          <section className="card ad-c"><h3>Canaux utilisés</h3><Bars data={S.totals.channels} /></section>
          <section className="card ad-c"><h3>Types de contrats</h3><Bars data={S.totals.models} /></section>
          <section className="card ad-c"><h3>Top marques contactées</h3><Bars data={Object.fromEntries(brands.filter(b => b.users).sort((a, b) => b.users - a.users).slice(0, 10).map(b => [b.name, b.users]))} /></section>
          <section className="card ad-c"><h3>Top marques qui paient</h3><Bars fmt={eur} data={Object.fromEntries(brands.filter(b => b.paid).sort((a, b) => b.paid - a.paid).slice(0, 10).map(b => [b.name, b.paid]))} /></section>
        </div>
      </>}

      {tab === 'users' && <section className="card ad-c"><Table search="utilisateurs" cols={userCols} rows={U} initial={['created', -1]} /></section>}
      {tab === 'brands' && <section className="card ad-c"><Table search="marques" cols={brandCols} rows={brands} initial={['users', -1]} /></section>}

      {tab === 'onb' && <div className="ad-grid">
        <section className="card ad-c"><h3>Univers choisis</h3><Bars data={S.totals.themes} /></section>
        {Object.entries(S.totals.answers).map(([k, v]) => <section key={k} className="card ad-c"><h3>{ANS[k] || k}</h3><Bars data={v} /></section>)}
        <section className="card ad-c ad-wide"><h3>Inscrits via le questionnaire ({S.waitlist.length})</h3><Table search="questionnaire" cols={[{ k: 'email', l: 'Email' }, { k: 'first', l: 'Prénom' }, { k: 'at', l: 'Date', r: w => d(w.at) }, { k: 'goal', l: 'Objectif', n: 1, v: w => (w.answers || {}).goal || 0, r: w => ((w.answers || {}).goal ? eur(w.answers.goal) : '—') }, { k: 'themes', l: 'Univers', v: w => ((w.answers || {}).themes || []).join(', '), r: w => ((w.answers || {}).themes || []).join(', ') || '—' }, { k: 'when', l: 'Échéance', v: w => (w.answers || {}).when || '', r: w => (w.answers || {}).when || '—' }, { k: 'price', l: 'Tarif', v: w => (w.answers || {}).price || '', r: w => (w.answers || {}).price || '—' }]} rows={S.waitlist} initial={['at', -1]} /></section>
      </div>}

      {tab === 'pay' && <div className="ad-grid">
        <section className="card ad-c ad-wide"><h3>Paiements reçus par LookPay</h3><Table search="paiements" cols={[{ k: 'at', l: 'Date', r: p => dt(p.at) }, { k: 'email', l: 'Client' }, { k: 'amount', l: 'Montant', n: 1, r: p => eur(p.amount) }, { k: 'status', l: 'Statut' }]} rows={S.payments} initial={['at', -1]} /></section>
        <section className="card ad-c ad-wide"><h3>Abonnements</h3><Table search="abonnements" cols={[{ k: 'email', l: 'Client' }, { k: 'status', l: 'Statut' }, { k: 'plan', l: 'Plan' }, { k: 'end', l: 'Fin de période', r: m => d(m.end) }, { k: 'cancel', l: 'Résiliation prévue', r: m => (m.cancel ? 'oui' : 'non') }, { k: 'updated', l: 'Mis à jour', r: m => dt(m.updated) }]} rows={S.memberships} initial={['updated', -1]} /></section>
        <section className="card ad-c ad-wide"><h3>Derniers webhooks Whop reçus</h3>{S.webhooks.length ? <Table search="webhooks" cols={[{ k: 'received_at', l: 'Reçu', r: w => dt(w.received_at) }, { k: 'type', l: 'Type' }, { k: 'id', l: 'Id' }]} rows={S.webhooks} initial={['received_at', -1]} /> : <p className="ad-empty">Aucun webhook reçu.</p>}</section>
      </div>}
    </div>
  );
}
