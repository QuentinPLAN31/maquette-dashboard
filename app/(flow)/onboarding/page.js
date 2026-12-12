'use client';
import { Fragment, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useBrands } from '@/lib/useBrands';
import { THEMES, GENERAL } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { Logo } from '@/components/SiteHeader';
import './flow.css';

const EMOJI = { Finance: '💶', Productivité: '⚡', Marketing: '📣', Création: '🎨', Beauté: '💄', 'Sport & bien-être': '🏃', Mode: '👗', 'Maison & déco': '🏠', Alimentation: '🍎', Éducation: '🎓' };
// Hypothèses fictives de la maquette, annoncées comme telles à l’écran.
const PAY = 30;
const PER_BRAND = 4;
const HOURS_PER_VIDEO = 1.5;
const fmt = n => n.toLocaleString('fr-FR');

const SCREENS = [
  { t: 'single', id: 'dream', k: 'Ce qui te fait avancer', q: 'Quel est ton rêve ultime ?', custom: true,
    opts: [['1000', 'Faire mes premiers 1 000 €'], ['libre', 'Être libre financièrement'], ['parents', 'Mettre mes parents à la retraite'], ['travail', 'Quitter mon travail'], ['etudes', 'Arrêter les études']] },
  { t: 'info', id: 'proof', k: 'Tu n’es pas le premier', title: 'Tu n’es pas le premier à te lancer.',
    body: 'Beaucoup de créateurs démarrent là où tu en es : sans audience, avec un simple téléphone. Ce qui change tout : savoir à qui écrire, et ne tourner qu’une fois.', btn: 'Continuer' },
  { t: 'single', id: 'exp', k: 'Ton parcours', q: 'Depuis combien de temps tu crées du contenu ?',
    opts: [['jamais', 'Je n’en ai jamais fait', 'Tu démarres au meilleur moment. La plupart des créateurs qui avancent ont commencé exactement comme toi.'],
      ['moins1', 'Depuis moins d’un an', 'Tu as déjà fait le plus dur : te lancer devant la caméra. On s’occupe du reste.'],
      ['1a3', 'Entre 1 et 3 ans', 'Tu connais déjà les codes. Il te reste à les transformer en accords avec des marques.'],
      ['3plus', 'Plus de 3 ans', 'Tu peux aller vite : ta liste de marques t’attend dès la création de ton compte.']] },
  { t: 'single', id: 'audience', k: 'Ton audience', q: 'Tu as déjà une audience sur les réseaux ?',
    opts: [['aucune', 'Pas encore, je pars de zéro', 'Aucun souci : beaucoup de marques paient pour la qualité de la vidéo, pas pour le nombre d’abonnés.'],
      ['petite', 'Moins de 1 000 abonnés', 'C’est un bon début : les marques cherchent aussi de petits comptes, plus proches de leur public.'],
      ['moyenne', 'Entre 1 000 et 10 000 abonnés', 'Ton audience est un vrai atout pour négocier un meilleur tarif.'],
      ['grande', 'Plus de 10 000 abonnés', 'Tu peux viser des marques plus grandes et des tarifs plus élevés dès le départ.']] },
  { t: 'info', id: 'explain', k: 'En trente secondes', title: 'Une collaboration de marque, c’est quoi ?',
    body: 'Un service en ligne (SaaS), c’est un logiciel qu’on utilise par abonnement : Notion, Canva, Shopify… Ces entreprises paient des créateurs pour le montrer en vidéo. Les marques e-commerce (beauté, mode, déco) font pareil avec leurs produits. Tu tournes une fois, l’outil monte plusieurs variantes.',
    point: ['1', 'Le revenu se répète', 'Une marque qui commande 4 vidéos par mois à 30 € rapporte 120 € chaque mois. Avec 5 marques, ça fait 600 € par mois. Exemple chiffré, pas une promesse.'], btn: 'Compris' },
  { t: 'info', id: 'almost', k: 'On y est presque', title: 'Pour finaliser ton plan, aide-moi à mieux comprendre ton projet avec quelques questions courtes.', btn: 'Continuer' },
  { t: 'single', id: 'block', k: 'Ce qui bloque', q: 'Qu’est-ce qui t’empêche d’atteindre ce rêve ?', custom: true,
    opts: [['methode', 'Le manque de méthode', 'C’est précisément ce qu’on est là pour te donner. Une méthode s’apprend en quelques jours, la motivation, elle, ne s’achète pas.'],
      ['concentration', 'J’ai du mal à me concentrer', 'Un tournage court et préparé, avec un prompteur, demande bien moins de concentration qu’un long montage.'],
      ['essaie', 'J’essaie, mais je n’y arrive pas', 'Souvent, ce n’est pas un problème de motivation mais de cible : on te montre à qui écrire en premier.'],
      ['debut', 'Je commence tout juste', 'Parfait : on part de zéro avec toi, étape par étape.']] },
  { t: 'likert', id: 'grit', k: 'Ton tempérament', q: 'Je suis du genre à persévérer même quand c’est dur.' },
  { t: 'single', id: 'hours', k: 'Ton carburant', q: 'Tu peux y consacrer combien d’heures par semaine ?',
    opts: [[3, 'Moins de 5 h', 'Une seule séance de tournage bien préparée suffit pour plusieurs vidéos.'],
      [10, '5 à 15 h', 'Parfait : tu tournes une fois et l’outil assemble les variantes. C’est largement assez pour travailler avec plusieurs marques.'],
      [20, 'Plus de 15 h', 'Tu peux travailler avec plusieurs marques en parallèle.']] },
  { t: 'themes', id: 'themes', k: 'Ta spécialité', q: 'Quels univers te parlent ?' },
  { t: 'single', id: 'gear', k: 'Ton matériel', q: 'Avec quoi vas-tu filmer ?',
    opts: [['telephone', 'Mon téléphone seulement', 'Un téléphone suffit : tu peux filmer directement depuis le Studio, avec le prompteur.'],
      ['materiel', 'Un téléphone, un micro et un éclairage', 'Tu auras une image plus propre, mais ça ne change pas ton plan de départ.']] },
  { t: 'goal', id: 'goal', k: 'Ton objectif', q: 'Combien veux-tu gagner par mois dans 3 mois ?' },
  { t: 'variants', id: 'variants', k: 'Un seul tournage', title: 'Ça paraît beaucoup ? Pas tant que ça.' },
  { t: 'calc', id: 'calc', k: 'Calcul en cours' },
  { t: 'plan', id: 'plan', k: 'Ton plan' },
  { t: 'account', id: 'account', k: 'Dernière étape' },
];
const LIKERT = ['Pas du tout', 'Plutôt non', 'Je ne sais pas', 'Plutôt oui', 'Complètement'];
const CALC_STEPS = ['Analyse de tes réponses', 'Identification de tes univers', 'Croisement avec les marques qui paient', 'Assemblage de ta projection'];
const CALC_QS = [['comfort', 'Tu es à l’aise pour te filmer face caméra ?'], ['contact', 'Tu es prêt à envoyer ton premier message à une marque cette semaine ?']];

const Check = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>;
const Opt = ({ on, onClick, children, small, icon }) => (
  <button type="button" className={'fopt' + (on ? ' on' : '') + (small ? ' sm' : '')} onClick={onClick} aria-pressed={on}>
    <span className="fbox">{on ? <Check /> : icon ? <span className="fico">{icon}</span> : null}</span><span className="flab">{children}</span>
  </button>
);

export default function Onboarding() {
  const router = useRouter();
  const [all] = useBrands();
  const [, setMine] = useStore('myThemes', null);
  const [, setProfile] = useStore('profile', null);
  const [, setDone] = useStore('onboarded', false);
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ themes: [], goal: 1500 });
  const [custom, setCustom] = useState({ dream: '', block: '' });
  const [none, setNone] = useState(false);
  const [email, setEmail] = useState('');
  const [first, setFirst] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pct, setPct] = useState(0);

  const S = SCREENS[step];
  const set = (k, v) => setA(p => ({ ...p, [k]: v }));
  const next = () => setStep(s => Math.min(s + 1, SCREENS.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const hours = a.hours || 10;
  const goal = a.goal;
  const videosNeeded = Math.ceil(goal / PAY);
  const brandsNeeded = Math.ceil(videosNeeded / PER_BRAND);
  const capacity = Math.max(1, Math.round((hours * 4.3) / HOURS_PER_VIDEO));
  const ratio = videosNeeded / capacity;
  const level = ratio <= 0.6 ? 0 : ratio <= 1 ? 1 : 2;
  const LV = [['Accessible', '#4ade80'], ['Réaliste', '#7b97ff'], ['Ambitieux', '#ff8a6a']][level];
  const focus = a.themes.length ? a.themes : GENERAL;
  const suggested = useMemo(() => all.filter(b => focus.includes(b.theme)).sort((x, y) => y.score - x.score).slice(0, 6), [all, a.themes]); // eslint-disable-line react-hooks/exhaustive-deps

  // Écran de calcul : compteur + deux questions Oui / Non.
  useEffect(() => {
    if (S.t !== 'calc') return;
    setPct(0);
    const id = setInterval(() => setPct(p => (p >= 100 ? 100 : p + 1)), 85);
    return () => clearInterval(id);
  }, [S.t]);

  const toggleTheme = t => { setNone(false); set('themes', a.themes.includes(t) ? a.themes.filter(x => x !== t) : [...a.themes, t]); };
  const finish = async () => {
    setBusy(true); setErr('');
    const profile = { first: first.trim(), email: email.trim(), ...a, dreamCustom: custom.dream, blockCustom: custom.block, none };
    try {
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      if (!r.ok) throw new Error('Erreur ' + r.status);
    } catch (e) { setBusy(false); setErr('L’inscription n’a pas fonctionné. Réessaie dans un instant.'); return; }
    setMine(a.themes); setProfile(profile); setDone(true);
    router.push('/merci');
  };

  const curOpt = S.opts && S.opts.find(o => o[0] === a[S.id]);
  const isCustom = a[S.id] === '__custom';
  const canNext = (() => {
    if (S.t === 'single') return a[S.id] !== undefined && (!isCustom || custom[S.id].trim());
    if (S.t === 'themes') return a.themes.length || none;
    if (S.t === 'calc') return pct >= 100 && a.comfort && a.contact;
    if (S.t === 'account') return /^\S+@\S+\.\S+$/.test(email) && first.trim();
    return true;
  })();
  const barPct = Math.round(((step + 1) / SCREENS.length) * 100);
  const goalLabel = goal >= 10000 ? '10 000 € +' : fmt(goal) + ' €';
  const levelMsg = ['Atteignable avec le temps que tu indiques, à condition de contacter régulièrement des marques.', 'Réaliste, mais il faudra tenir un bon rythme de contact et de tournage.', 'Ambitieux : commence par un palier plus bas, tu pourras monter ensuite.'][level];

  return (
    <div className="flow-page">
      <header className="flow-head">
        <div className="flow-in">
          <Logo />
          <Link href="/" className="flow-back">← Retour à l’accueil</Link>
        </div>
      </header>
      <div className="flow-in">
        <div className="fbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={barPct} aria-label={`Étape ${step + 1} sur ${SCREENS.length}`}><i style={{ width: barPct + '%' }} /></div>
        {step > 0 && S.t !== 'calc' && <button type="button" className="fback" onClick={back}>← Question précédente</button>}

        <main className="fmain" key={step}>
          {S.t === 'single' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.q}</h1>
              <div className="fopts">
                {S.opts.map(([v, l]) => <Opt key={v} on={a[S.id] === v} onClick={() => set(S.id, v)}>{l}</Opt>)}
                {S.custom && (
                  <button type="button" className={'fopt dashed' + (isCustom ? ' on' : '')} onClick={() => set(S.id, '__custom')} aria-pressed={isCustom}>
                    <span className="fbox">{isCustom && <Check />}</span><span className="flab">Ma réponse n’est pas dans la liste <em>Écris-la toi-même</em></span>
                  </button>
                )}
              </div>
              {isCustom && <input className="fcustom" autoFocus placeholder="Écris ta réponse" value={custom[S.id]} onChange={e => setCustom(p => ({ ...p, [S.id]: e.target.value }))} />}
              {curOpt && curOpt[2] && <div className="fmsg"><span className="fmi">i</span><p>{curOpt[2]}</p></div>}
            </section>
          )}

          {S.t === 'info' && S.id === 'explain' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.title}</h1>
              <div className="fduo">
                <div className="fkind saas"><span className="fkico">💻</span><b>Les services en ligne (SaaS)</b><p>Des logiciels qu’on utilise par abonnement : Notion, Canva, Shopify… Ces entreprises paient des créateurs pour les montrer en vidéo.</p></div>
                <div className="fkind shop"><span className="fkico">🛍️</span><b>Les marques e-commerce</b><p>Beauté, mode, déco… Elles font pareil avec leurs produits.</p></div>
              </div>
              <div className="frev">
                <p className="frev-k">Le revenu se répète</p>
                <div className="frev-row"><span>1 marque · 4 vidéos × 30 €</span><i>→</i><b>120 € / mois</b></div>
                <div className="frev-row"><span>5 marques</span><i>→</i><b>600 € / mois</b></div>
              </div>
            </section>
          )}

          {S.t === 'info' && S.id !== 'explain' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.title}</h1>
              {S.body && <p className="fsub big">{S.body}</p>}
              {S.id === 'proof' && (
                <div className="fpath">
                  {[['📱', 'Ton téléphone'], ['🎬', 'Un tournage'], ['🧩', 'Des variantes'], ['🤝', 'Des marques']].map(([e, l], i) => (
                    <div key={l} className={'fnode n' + i}><span>{e}</span><b>{l}</b></div>
                  ))}
                </div>
              )}
              {S.point && <div className="fpoint"><span className="fnum">{S.point[0]}</span><div><b>{S.point[1]}</b><p>{S.point[2]}</p></div></div>}
            </section>
          )}

          {S.t === 'variants' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.title}</h1>
              <p className="fsub big">Tu ne tournes pas chaque vidéo : tu filmes des morceaux, et l’outil les assemble tout seul.</p>
              <div className="fvar">
                {[['4', 'accroches'], ['3', 'contenus'], ['2', 'offres'], ['2', 'conclusions']].map(([n, l], i) => (
                  <Fragment key={l}><div className={'fvt c' + i}><b>{n}</b><span>{l}</span></div>{i < 3 && <i className="fx">×</i>}</Fragment>
                ))}
                <i className="fx eq">=</i>
                <div className="fvres"><b>48</b><span>vidéos différentes</span></div>
              </div>
              <p className="fsub" style={{ marginTop: 26 }}>Un seul tournage suffit pour tester plusieurs combinaisons et voir celle qui plaît le plus aux marques.</p>
            </section>
          )}

          {S.t === 'likert' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.q}</h1>
              <div className="fopts">{LIKERT.map((l, i) => <Opt key={l} on={a[S.id] === i} onClick={() => { set(S.id, i); setTimeout(next, 220); }}>{l}</Opt>)}</div>
            </section>
          )}

          {S.t === 'themes' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.q}</h1>
              <p className="fsub">Choisis-en un ou plusieurs : on te montre d’abord les marques correspondantes. Tu pourras changer plus tard.</p>
              <div className="fopts two">
                {THEMES.map(t => <Opt small key={t} icon={EMOJI[t] || '✨'} on={a.themes.includes(t)} onClick={() => toggleTheme(t)}>{t}</Opt>)}
                <Opt small icon="🎲" on={none} onClick={() => { setNone(true); set('themes', []); }}>Aucune en particulier</Opt>
              </div>
              {none && <div className="fmsg"><span className="fmi">i</span><p>Tu peux tout tenter, mais les thèmes plus généralistes ({GENERAL.join(', ')}) devraient mieux marcher pour toi au début.</p></div>}
            </section>
          )}

          {S.t === 'goal' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>{S.q}</h1>
              <div className="fcard fgoal">
                <div className="fgoal-top">
                  <div className="fmoney">{goalLabel}</div>
                  <span className="fper">par mois</span>
                </div>
                <input type="range" min="100" max="10000" step="100" value={goal} onChange={e => set('goal', +e.target.value)} style={{ '--p': ((goal - 100) / 9900) * 100 + '%' }} aria-label="Objectif mensuel" />
                <div className="fscale"><span>100 €</span><span>10 000 € +</span></div>
                <div className="fstat2">
                  <div><b>{videosNeeded}</b><span>vidéos par mois</span></div>
                  <div><b>{brandsNeeded}</b><span>marque{brandsNeeded > 1 ? 's' : ''} à {PER_BRAND} vidéos</span></div>
                </div>
                <p className="flevel">{levelMsg}</p>
                <p className="fnote">Estimation sur la base de {PAY} € par vidéo. Tes tarifs réels dépendront de chaque marque.</p>
              </div>
            </section>
          )}

          {S.t === 'calc' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>On assemble ta projection.</h1>
              <p className="fsub">Encore deux questions pendant que ça tourne.</p>
              <div className="fcard fcalc">
                <div className="fpct">{pct}<span>%</span></div>
                <ul className="fsteps">
                  {CALC_STEPS.map((l, i) => { const done = pct >= (i + 1) * 25; const act = !done && pct >= i * 25; return <li key={l} className={done ? 'done' : act ? 'act' : ''}><span className="fdot">{done ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : null}</span>{l}</li>; })}
                </ul>
              </div>
              {CALC_QS.map(([id, q]) => (
                <div className="fcard fyn" key={id}>
                  <p>{q}</p>
                  <div className="fyn-b">
                    {['Non', 'Oui'].map(l => <button type="button" key={l} className={'fyn-o' + (a[id] === l ? ' on' : '')} onClick={() => set(id, l)}>{l}</button>)}
                  </div>
                </div>
              ))}
            </section>
          )}

          {S.t === 'plan' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>Ton plan est prêt.</h1>
              <div className="fcard fhero">
                <span className="fbadge" style={{ color: LV[1], borderColor: LV[1] + '66', background: LV[1] + '18' }}>{LV[0]}</span>
                <div className="fmoney big">{goalLabel}</div>
                <p className="fhero-sub">par mois, dans 3 mois</p>
                <div className="fstats">
                  <div><b>{videosNeeded}</b><span>vidéos par mois</span></div>
                  <div><b>{brandsNeeded}</b><span>marque{brandsNeeded > 1 ? 's' : ''} à contacter</span></div>
                  <div><b>1</b><span>seul tournage, plusieurs variantes</span></div>
                </div>
              </div>
              <div className="fcard">
                <h2>Tes 3 premiers pas</h2>
                {[['Contacte 3 marques de ta liste', 'Message prêt à copier, un clic pour ouvrir la conversation.'], ['Tourne ton premier clip', 'Dans le Studio, avec le prompteur : un tournage, plusieurs vidéos.'], ['Publie et relance', 'Suis les réponses et les accords dans ton tableau de bord.']].map(([h, p], i) => (
                  <div className="fstep" key={h}><span className="fnum">{i + 1}</span><div><b>{h}</b><p>{p}</p></div></div>
                ))}
              </div>
              <div className="fcard">
                <h2>Marques pour commencer</h2>
                <p className="fnote" style={{ marginTop: 0 }}>{a.themes.length ? `Dans tes univers : ${a.themes.join(', ')}.` : 'Thèmes généralistes, plus simples pour débuter.'}</p>
                <div className="fchips">{suggested.map(b => <span className="fchip" key={b.id}>{b.name}</span>)}</div>
              </div>
              <p className="fnote">Scénario, pas une promesse : ce qui compte, ce sont les accords que tu conclus avec les marques.</p>
            </section>
          )}

          {S.t === 'account' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1>Crée ton compte pour garder ton plan</h1>
              <p className="fsub">Ton plan et tes marques t’attendent dans ton espace. Le tarif t’est indiqué avant tout paiement.</p>
              <div className="fcard fform">
                <label>Ton prénom<input value={first} onChange={e => setFirst(e.target.value)} autoComplete="given-name" /></label>
                <label>Ton email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
              </div>
              <div className="fguar">
                <span className="fshield"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.100 7.900-7.500 9.500C7.600 19.400 4.500 16.100 4.500 11.500V6z" /><path d="M8.800 12.200l2.300 2.300 4.200-4.500" /></svg></span>
                <div><b>Remboursable sous 48 h</b><p>Tu peux te faire rembourser dans les 48 heures qui suivent ton paiement, sans justification. <Link href="/remboursement">Conditions</Link></p></div>
              </div>
            </section>
          )}

          {!['likert', 'account'].includes(S.t) && (
            <div className="fnav"><span />
              <button type="button" className="fnext" disabled={!canNext} onClick={next}>{S.t === 'info' ? S.btn : S.t === 'plan' ? 'Garder mon plan' : S.t === 'calc' ? 'Voir mon plan' : 'Continuer'} →</button>
            </div>
          )}
          {S.t === 'account' && (
            <>
              <div className="fnav"><span /><button type="button" className="fnext" disabled={!canNext || busy} onClick={finish}>{busy ? 'Envoi…' : 'Créer mon compte'}</button></div>
              {err && <p className="ferr">{err}</p>}
              <p className="fnote">En continuant, tu acceptes que ton email et tes réponses soient utilisés pour créer ton compte et préparer ton plan. <Link href="/confidentialite">Confidentialité</Link></p>
            </>
          )}
        </main>
      </div>
      <footer className="ffoot">
        <div className="flow-in">
          <p>{`Remboursable sous 48 h après ton paiement. `}<Link href="/remboursement">Conditions de remboursement</Link></p>
          <p><Link href="/mentions-legales">Mentions légales</Link> · <Link href="/confidentialite">Confidentialité</Link></p>
        </div>
      </footer>
    </div>
  );
}
