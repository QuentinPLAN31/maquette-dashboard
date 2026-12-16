'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore, resetStore } from '@/lib/useStore';
import { supabase, authError } from '@/lib/supabase';
import { THEMES } from '@/lib/mock';
import { CONTACT_EMAIL } from '@/lib/config';

const DEFAULT_TPL = 'Bonjour {marque}, je crée des vidéos courtes pour des marques {theme}. Je peux vous préparer une vidéo test gratuite cette semaine : si elle vous plaît, on convient d’une rémunération. Seriez-vous ouverts à en discuter ?';
const AUD = [['aucune', 'Pas encore d’audience'], ['petite', 'Moins de 1 000 abonnés'], ['moyenne', 'Entre 1 000 et 10 000'], ['grande', 'Plus de 10 000']];

function Toggle({ on, onChange, label, hint }) {
  return (
    <label className="rg-toggle">
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      <input type="checkbox" role="switch" checked={on} onChange={e => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

export default function Reglages() {
  const router = useRouter();
  const [p, setP, ready] = useStore('profile', null);
  const [mine, setMine] = useStore('myThemes', null);
  const [tpl, setTpl] = useStore('dmTemplate', null);
  const [prefs, setPrefs] = useStore('prefs', { reply: true, remind: true, weekly: false });
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState('');
  const [gmail, setGmail] = useState('');
  const prof = p || {};
  const set = patch => setP({ ...prof, ...patch });
  const say = t => { setMsg(t); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  useEffect(() => { supabase().auth.getUser().then(({ data }) => { if (data.user) setEmail(data.user.email || ''); }); }, []);

  const changePw = async () => {
    if (pw.length < 8) { say('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    const { error } = await supabase().auth.updateUser({ password: pw });
    if (error) say(authError(error)); else { say('Mot de passe modifié.'); setPw(''); }
  };
  const logout = async () => { await supabase().auth.signOut(); router.replace('/connexion'); };
  const exportData = () => {
    const out = {};
    try { Object.keys(localStorage).filter(k => k.startsWith('mq-')).forEach(k => { out[k.slice(3)] = JSON.parse(localStorage.getItem(k)); }); } catch (e) {}
    const url = URL.createObjectURL(new Blob([JSON.stringify({ email, data: out }, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'lookpay-mes-donnees.json'; a.click(); URL.revokeObjectURL(url);
  };
  const reset = () => { if (window.confirm('Effacer ton suivi (statuts, enregistrées, clips filmés) sur cet appareil ?')) { resetStore(); window.location.reload(); } };
  const name = prof.name || prof.first || '';

  return (
    <>
      <h1>Réglages</h1>
      <p className="muted">Ton profil, tes préférences et ton compte.</p>
      {msg && <div className="msg">{msg}</div>}

      <div className="card">
        <h2>Profil</h2>
        <div className="grid2">
          <div><label>Prénom</label><input value={name} onChange={e => set({ name: e.target.value, first: e.target.value })} disabled={!ready} /></div>
          <div><label>Ville</label><input value={prof.city || ''} onChange={e => set({ city: e.target.value })} disabled={!ready} /></div>
          <div><label>Adresse email du compte</label><input value={email} disabled readOnly /></div>
          <div><label>Ton audience</label>
            <select value={prof.audience || 'aucune'} onChange={e => set({ audience: e.target.value })} disabled={!ready}>{AUD.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          <div><label>Objectif par mois (€)</label><input type="number" min="0" step="50" value={prof.goal || ''} onChange={e => set({ goal: +e.target.value || 0 })} disabled={!ready} /></div>
          <div><label>Heures disponibles par semaine</label><input type="number" min="1" max="60" value={prof.hours || ''} onChange={e => set({ hours: +e.target.value || 0 })} disabled={!ready} /></div>
        </div>
      </div>

      <div className="card">
        <h2>Mes univers</h2>
        <p className="muted" style={{ marginTop: 0 }}>On affiche d’abord les marques de ces univers dans l’onglet Marques.</p>
        <div className="bx-themes">{THEMES.map(t => {
          const on = (mine || []).includes(t);
          return (
            <label key={t} className={'bx-theme' + (on ? ' on' : '')}>
              <input type="checkbox" checked={on} onChange={() => setMine(m => ((m || []).includes(t) ? (m || []).filter(x => x !== t) : [...(m || []), t]))} />
              <span>{t}</span>
            </label>);
        })}</div>
      </div>

      <div className="card">
        <h2>Messages aux marques</h2>
        <p className="muted" style={{ marginTop: 0 }}>Modèle commun utilisé sur chaque fiche. <code>{'{marque}'}</code> et <code>{'{theme}'}</code> sont remplacés automatiquement.</p>
        <textarea value={tpl === null ? DEFAULT_TPL : tpl} onChange={e => setTpl(e.target.value)} style={{ minHeight: 130 }} />
        <p style={{ margin: '10px 0 0' }}><button className="btn ghost sm" onClick={() => setTpl(null)}>Rétablir le modèle d’origine</button></p>
      </div>

      <div className="card">
        <h2>Envoi des emails</h2>
        <p className="muted" style={{ marginTop: 0 }}>Tes messages partiront depuis ta propre adresse Gmail. La connexion arrive bientôt.</p>
        <div className="row">
          <div><label>Adresse Gmail</label><input type="email" value={gmail} onChange={e => setGmail(e.target.value)} placeholder="toi@gmail.com" /></div>
          <div className="fit"><button className="btn" onClick={() => say(gmail ? 'Ton adresse est notée : on te prévient dès que la connexion Gmail est disponible.' : 'Entre une adresse Gmail.')}>Me prévenir</button></div>
        </div>
      </div>

      <div className="card">
        <h2>Notifications</h2>
        <Toggle on={prefs.reply} onChange={v => setPrefs({ ...prefs, reply: v })} label="Réponse d’une marque" hint="Un email quand une marque te répond." />
        <Toggle on={prefs.remind} onChange={v => setPrefs({ ...prefs, remind: v })} label="Rappels de relance" hint="On te rappelle les marques à relancer après quelques jours." />
        <Toggle on={prefs.weekly} onChange={v => setPrefs({ ...prefs, weekly: v })} label="Résumé de la semaine" hint="Un récapitulatif de ton activité chaque lundi." />
      </div>

      <div className="card">
        <h2>Abonnement</h2>
        <p className="muted" style={{ marginTop: 0 }}>Pour changer d’offre, résilier ou demander un remboursement, écris-nous depuis l’adresse de ton compte.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn" href={`mailto:${CONTACT_EMAIL}?subject=Mon abonnement LookPay`}>Écrire au support</a>
          <Link className="btn ghost" href="/remboursement">Conditions de remboursement</Link>
          <Link className="btn ghost" href="/cgv">CGV</Link>
        </div>
      </div>

      <div className="card">
        <h2>Sécurité</h2>
        <div className="row">
          <div><label>Nouveau mot de passe</label><input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" placeholder="8 caractères minimum" /></div>
          <div className="fit"><button className="btn" onClick={changePw}>Modifier</button></div>
        </div>
        <p style={{ margin: '14px 0 0' }}><button className="btn ghost" onClick={logout}>Se déconnecter</button></p>
      </div>

      <div className="card">
        <h2>Tutoriel</h2>
        <p className="muted" style={{ marginTop: 0 }}>Revois la visite guidée des principales fonctionnalités.</p>
        <button className="btn" onClick={() => window.dispatchEvent(new Event('lp-tour-start'))}>Revoir le tutoriel</button>
      </div>

      <div className="card">
        <h2>Mes données</h2>
        <p className="muted" style={{ marginTop: 0 }}>Exporte tes données, efface ton suivi ou demande la suppression de ton compte (<Link href="/confidentialite" style={{ textDecoration: 'underline' }}>confidentialité</Link>).</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn ghost" onClick={exportData}>Exporter mes données</button>
          <button className="btn ghost" onClick={reset}>Effacer mon suivi</button>
          <a className="btn ghost" href={`mailto:${CONTACT_EMAIL}?subject=Suppression de mon compte LookPay`}>Supprimer mon compte</a>
        </div>
      </div>
    </>
  );
}
