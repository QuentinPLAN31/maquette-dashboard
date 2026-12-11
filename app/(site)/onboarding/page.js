'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useBrands } from '@/lib/useBrands';
import { THEMES, GENERAL } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

const EXPERIENCE = [
  ['jamais', 'Jamais, je débute', 'Parfait : l’outil est fait pour que tu tournes une fois et obtiennes plusieurs vidéos. Pas besoin d’avoir déjà de l’expérience.'],
  ['un peu', 'Un peu, pour moi ou mes amis', 'Tu as déjà fait le plus dur : te lancer devant la caméra. On s’occupe du reste.'],
  ['regulier', 'Régulièrement, j’ai déjà une audience', 'Tu peux aller vite : ta liste de marques et tes variantes sont prêtes dès ce soir.'],
];
const TIME = [
  [1, 'Moins de 2 h', 'Une seule séance de tournage bien préparée suffit pour plusieurs vidéos.'],
  [4, 'De 2 à 5 h', 'Un bon rythme pour démarrer : une séance par semaine suffit.'],
  [8, 'Plus de 5 h', 'Tu peux travailler avec plusieurs marques en parallèle.'],
];
const GEAR = [
  ['telephone', 'Mon téléphone seulement', 'Un téléphone suffit : tu peux filmer directement depuis le Studio, avec le prompteur.'],
  ['materiel', 'Un téléphone, un micro et un éclairage', 'Tu auras une image plus propre, mais ça ne change pas ton plan de départ.'],
];
const STEPS = ['Profil', 'Spécialité', 'Temps', 'Objectif', 'Matériel', 'Ton plan', 'Compte'];
// Hypothèses fictives de la maquette, annoncées comme telles dans l’écran.
const PAY = 30;
const PER_BRAND = 4;

const fmt = n => n.toLocaleString('fr-FR');

export default function Onboarding() {
  const router = useRouter();
  const [all] = useBrands();
  const [, setMine] = useStore('myThemes', null);
  const [, setProfile] = useStore('profile', null);
  const [, setDone] = useStore('onboarded', false);
  const [step, setStep] = useState(0);
  const [exp, setExp] = useState(null);
  const [themes, setThemes] = useState([]);
  const [none, setNone] = useState(false);
  const [hours, setHours] = useState(null);
  const [goal, setGoal] = useState(500);
  const [gear, setGear] = useState(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [first, setFirst] = useState('');

  const count = t => all.filter(b => b.theme === t).length;
  const toggle = t => { setNone(false); setThemes(p => (p.includes(t) ? p.filter(x => x !== t) : [...p, t])); };
  const noneOn = () => { setNone(true); setThemes([]); };

  const videosNeeded = Math.ceil(goal / PAY);
  const brandsNeeded = Math.ceil(videosNeeded / PER_BRAND);
  const capacity = hours ? Math.round(hours * 2 * 4.3) : 0;
  const ratio = capacity ? videosNeeded / capacity : 1;
  const level = ratio <= 0.6 ? ['Accessible', 'var(--ok)'] : ratio <= 1 ? ['Réaliste', 'var(--accent)'] : ['Ambitieux', 'var(--accent2)'];

  const focus = themes.length ? themes : GENERAL;
  const suggested = useMemo(() => all.filter(b => focus.includes(b.theme)).sort((a, b) => b.score - a.score).slice(0, 5), [all, themes]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = step === 0 ? EXPERIENCE.find(x => x[0] === exp) : step === 2 ? TIME.find(x => x[0] === hours) : step === 4 ? GEAR.find(x => x[0] === gear) : null;
  const canNext = [exp, themes.length || none, hours, true, gear, true, /^\S+@\S+\.\S+$/.test(email) && first.trim()][step];
  const msg = step === 1
    ? (themes.length ? 'Ça devrait bien marcher avec des marques de ton domaine. Les autres thèmes restent possibles, mais ce sera plus compliqué.'
      : none ? `Tu peux tout tenter, mais les thèmes plus généralistes (${GENERAL.join(', ')}) devraient mieux marcher pour toi au début.` : '')
    : cur ? cur[2] : '';

  const finish = async () => {
    setBusy(true); setErr('');
    const profile = { first: first.trim(), email: email.trim(), exp, themes, none, hours, goal, gear };
    try {
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      if (!r.ok) throw new Error('Erreur ' + r.status);
    } catch (e) { setBusy(false); setErr('L’inscription n’a pas fonctionné. Réessaie dans un instant.'); return; }
    setMine(themes); setProfile(profile); setDone(true);
    router.push('/merci');
  };

  return (
    <div className="ob ob-wrap">
      <div className="ob-progress" aria-label={`Étape ${step + 1} sur ${STEPS.length}`}>
        {STEPS.map((s, i) => <i key={s} className={i <= step ? 'on' : ''} title={s} />)}
      </div>
      <div className="ob-top">
        {step > 0 ? <button className="btn sm ghost" onClick={() => setStep(step - 1)}>← Précédent</button> : <Link href="/" className="btn sm ghost">← Accueil</Link>}
        <span className="muted">{STEPS[step]} · {step + 1}/{STEPS.length}</span>
      </div>

      {step === 0 && (
        <section>
          <p className="ob-k">Ton profil</p>
          <h1>Tu as déjà créé du contenu ?</h1>
          <div className="opts">{EXPERIENCE.map(([k, l]) => <button key={k} className={'opt' + (exp === k ? ' on' : '')} onClick={() => setExp(k)}>{l}</button>)}</div>
        </section>
      )}

      {step === 1 && (
        <section>
          <p className="ob-k">Ta spécialité</p>
          <h1>Quels univers te parlent ?</h1>
          <p className="muted">Choisis-en un ou plusieurs : on te montre d’abord les marques correspondantes. Tu pourras changer plus tard.</p>
          <div className="chips">
            {THEMES.map(t => <button key={t} className={'chip' + (themes.includes(t) ? ' on' : '')} onClick={() => toggle(t)}>{t} · {count(t)}</button>)}
            <button className={'chip' + (none ? ' on' : '')} onClick={noneOn}>Aucune en particulier</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <p className="ob-k">Ton temps</p>
          <h1>Combien de temps par semaine ?</h1>
          <p className="muted">Pour tourner, répondre aux marques et publier. Compte large.</p>
          <div className="opts">{TIME.map(([k, l]) => <button key={k} className={'opt' + (hours === k ? ' on' : '')} onClick={() => setHours(k)}>{l}</button>)}</div>
        </section>
      )}

      {step === 3 && (
        <section>
          <p className="ob-k">Ton objectif</p>
          <h1>Combien veux-tu gagner par mois ?</h1>
          <div className="card ob-goal">
            <div className="ob-big">{fmt(goal)} €</div>
            <input type="range" min="100" max="3000" step="50" value={goal} onChange={e => setGoal(+e.target.value)} />
            <div className="ob-scale"><span>100 €</span><span>3 000 €</span></div>
            <p style={{ margin: '14px 0 4px' }}>Il te faudrait environ <b>{videosNeeded} vidéos par mois</b>, soit <b>{brandsNeeded} marque{brandsNeeded > 1 ? 's' : ''}</b>.</p>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>Hypothèses de la maquette (fictives) : {PAY} € par vidéo, {PER_BRAND} vidéos par marque et par mois. Tes vrais tarifs dépendront de chaque marque.</p>
          </div>
        </section>
      )}

      {step === 4 && (
        <section>
          <p className="ob-k">Ton matériel</p>
          <h1>Avec quoi vas-tu filmer ?</h1>
          <div className="opts">{GEAR.map(([k, l]) => <button key={k} className={'opt' + (gear === k ? ' on' : '')} onClick={() => setGear(k)}>{l}</button>)}</div>
        </section>
      )}

      {step === 5 && (
        <section>
          <p className="ob-k">Ton plan</p>
          <h1>Voilà ton point de départ</h1>
          <div className="card ob-goal">
            <div className="ob-lvl" style={{ color: level[1] }}>{level[0]}</div>
            <p style={{ margin: '4px 0 12px' }}>Pour <b>{fmt(goal)} € par mois</b>, avec ton temps, vise <b>{videosNeeded} vidéos par mois</b> auprès de <b>{brandsNeeded} marque{brandsNeeded > 1 ? 's' : ''}</b>. Tes variantes sont montées automatiquement à partir d’un seul tournage.</p>
            {ratio > 1 && <p className="muted" style={{ marginTop: 0 }}>Ça fait beaucoup pour le temps que tu as indiqué : commence plus bas, tu pourras monter ensuite.</p>}
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>Scénario, pas une promesse : ce qui compte, ce sont les accords que tu conclus avec les marques.</p>
          </div>
          <div className="card">
            <h2>Marques pour commencer</h2>
            <p className="muted" style={{ marginTop: 0 }}>{themes.length ? `Dans tes univers (${themes.join(', ')}).` : 'Thèmes généralistes, plus simples pour débuter.'}</p>
            {suggested.map(b => <div className="check" key={b.id}><b style={{ flex: 1 }}>{b.name}</b><span className="tag">{b.theme}</span><span className="muted">besoin {b.score}</span></div>)}
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Premier pas : contacte 3 de ces marques, puis tourne ton premier clip dans le Studio.</p>
          </div>
        </section>
      )}

      {step === 6 && (
        <section>
          <p className="ob-k">Dernière étape</p>
          <h1>Garde ton plan et rejoins l’accès anticipé</h1>
          <p className="muted">On te prévient dès que ton accès est ouvert, avec le tarif avant toute demande de paiement. Pas de mot de passe pour l’instant.</p>
          <div className="card" style={{ maxWidth: 420 }}>
            <label>Ton prénom</label><input value={first} onChange={e => setFirst(e.target.value)} />
            <label style={{ marginTop: 10 }}>Ton email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
        </section>
      )}

      {msg && step < 5 && <div className="ob-msg">{msg}</div>}

      <div style={{ marginTop: 18 }}>
        {step < 6
          ? <button className="btn" disabled={!canNext} onClick={() => setStep(step + 1)}>{step === 5 ? 'Garder mon plan' : 'Continuer'} →</button>
          : <><button className="btn" disabled={!canNext || busy} onClick={finish}>{busy ? 'Envoi…' : 'Rejoindre l’accès anticipé'}</button>{err && <p style={{ color: 'var(--danger)', marginBottom: 0 }}>{err}</p>}<p className="muted" style={{ fontSize: 12.5 }}>En continuant, tu acceptes que ton email et tes réponses soient utilisés pour t’informer de l’ouverture. <a href="/confidentialite">Confidentialité</a></p></>}
      </div>
    </div>
  );
}
