'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useBrands } from '@/lib/useBrands';
import { THEMES, GENERAL } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { Logo } from '@/components/SiteHeader';
import './flow.css';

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

  const Check = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>;
  const Opt = ({ on, onClick, children, small }) => (
    <button type="button" className={'fopt' + (on ? ' on' : '') + (small ? ' sm' : '')} onClick={onClick} aria-pressed={on}>
      <span className="fbox">{on && <Check />}</span><span className="flab">{children}</span>
    </button>
  );
  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="flow-page">
      <header className="flow-head">
        <div className="flow-in">
          <Logo />
          <Link href="/" className="flow-back">← Retour à l’accueil</Link>
        </div>
      </header>
      <div className="flow-in">
        <div className="fbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Étape ${step + 1} sur ${STEPS.length}`}><i style={{ width: pct + '%' }} /></div>

        <main className="fmain" key={step}>
          {step === 0 && (
            <section>
              <p className="fk">Ton profil</p>
              <h1>Tu as déjà créé du contenu ?</h1>
              <div className="fopts">{EXPERIENCE.map(([k, l]) => <Opt key={k} on={exp === k} onClick={() => setExp(k)}>{l}</Opt>)}</div>
            </section>
          )}

          {step === 1 && (
            <section>
              <p className="fk">Ta spécialité</p>
              <h1>Quels univers te parlent ?</h1>
              <p className="fsub">Choisis-en un ou plusieurs : on te montre d’abord les marques correspondantes. Tu pourras changer plus tard.</p>
              <div className="fopts two">
                {THEMES.map(t => <Opt small key={t} on={themes.includes(t)} onClick={() => toggle(t)}>{t} <em>{count(t)}</em></Opt>)}
                <Opt small on={none} onClick={noneOn}>Aucune en particulier</Opt>
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <p className="fk">Ton temps</p>
              <h1>Combien de temps par semaine ?</h1>
              <p className="fsub">Pour tourner, répondre aux marques et publier. Compte large.</p>
              <div className="fopts">{TIME.map(([k, l]) => <Opt key={k} on={hours === k} onClick={() => setHours(k)}>{l}</Opt>)}</div>
            </section>
          )}

          {step === 3 && (
            <section>
              <p className="fk">Ton objectif</p>
              <h1>Combien veux-tu gagner par mois ?</h1>
              <div className="fcard">
                <div className="fbig">{fmt(goal)} €</div>
                <input type="range" min="100" max="3000" step="50" value={goal} onChange={e => setGoal(+e.target.value)} style={{ '--p': ((goal - 100) / 2900) * 100 + '%' }} />
                <div className="fscale"><span>100 €</span><span>3 000 €</span></div>
                <p>Il te faudrait environ <b>{videosNeeded} vidéos par mois</b>, soit <b>{brandsNeeded} marque{brandsNeeded > 1 ? 's' : ''}</b>.</p>
                <p className="fnote">Hypothèses de la maquette (fictives) : {PAY} € par vidéo, {PER_BRAND} vidéos par marque et par mois. Tes vrais tarifs dépendront de chaque marque.</p>
              </div>
            </section>
          )}

          {step === 4 && (
            <section>
              <p className="fk">Ton matériel</p>
              <h1>Avec quoi vas-tu filmer ?</h1>
              <div className="fopts">{GEAR.map(([k, l]) => <Opt key={k} on={gear === k} onClick={() => setGear(k)}>{l}</Opt>)}</div>
            </section>
          )}

          {step === 5 && (
            <section>
              <p className="fk">Ton plan</p>
              <h1>Voilà ton point de départ</h1>
              <div className="fcard">
                <div className="flvl" style={{ color: level[1] === 'var(--ok)' ? '#4ade80' : level[1] === 'var(--accent)' ? '#7b97ff' : '#ff8a6a' }}>{level[0]}</div>
                <p>Pour <b>{fmt(goal)} € par mois</b>, avec ton temps, vise <b>{videosNeeded} vidéos par mois</b> auprès de <b>{brandsNeeded} marque{brandsNeeded > 1 ? 's' : ''}</b>. Tes variantes sont montées automatiquement à partir d’un seul tournage.</p>
                {ratio > 1 && <p className="fnote">Ça fait beaucoup pour le temps que tu as indiqué : commence plus bas, tu pourras monter ensuite.</p>}
                <p className="fnote">Scénario, pas une promesse : ce qui compte, ce sont les accords que tu conclus avec les marques.</p>
              </div>
              <div className="fcard">
                <h2>Marques pour commencer</h2>
                <p className="fnote" style={{ marginTop: 0 }}>{themes.length ? `Dans tes univers (${themes.join(', ')}).` : 'Thèmes généralistes, plus simples pour débuter.'}</p>
                {suggested.map(b => <div className="frow" key={b.id}><b>{b.name}</b><span className="ftag">{b.theme}</span><span className="fnote">besoin {b.score}</span></div>)}
                <p className="fnote" style={{ marginBottom: 0 }}>Premier pas : contacte 3 de ces marques, puis tourne ton premier clip dans le Studio.</p>
              </div>
            </section>
          )}

          {step === 6 && (
            <section>
              <p className="fk">Dernière étape</p>
              <h1>Garde ton plan et rejoins l’accès anticipé</h1>
              <p className="fsub">On te prévient dès que ton accès est ouvert, avec le tarif avant toute demande de paiement. Pas de mot de passe pour l’instant.</p>
              <div className="fcard fform">
                <label>Ton prénom<input value={first} onChange={e => setFirst(e.target.value)} autoComplete="given-name" /></label>
                <label>Ton email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
              </div>
            </section>
          )}

          {msg && step < 5 && <div className="fmsg"><span className="fmi">i</span><p>{msg}</p></div>}

          <div className="fnav">
            {step > 0 ? <button type="button" className="fprev" onClick={() => setStep(step - 1)}>← Précédent</button> : <span />}
            {step < 6
              ? <button type="button" className="fnext" disabled={!canNext} onClick={() => setStep(step + 1)}>{step === 5 ? 'Garder mon plan' : 'Continuer'} →</button>
              : <button type="button" className="fnext" disabled={!canNext || busy} onClick={finish}>{busy ? 'Envoi…' : 'Rejoindre l’accès anticipé'}</button>}
          </div>
          {step === 6 && <>{err && <p className="ferr">{err}</p>}<p className="fnote">En continuant, tu acceptes que ton email et tes réponses soient utilisés pour t’informer de l’ouverture. <a href="/confidentialite">Confidentialité</a></p></>}
        </main>
      </div>
    </div>
  );
}
