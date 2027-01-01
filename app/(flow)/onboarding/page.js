'use client';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { PLANS, PLAN_PERKS, APP_NAME } from '@/lib/config';
import { TESTIMONIALS } from '@/lib/testimonials';
import { DICT } from '@/lib/i18n';
import { useLang } from '@/components/LangProvider';
import { OB } from '@/lib/obI18n';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useBrands } from '@/lib/useBrands';
import { THEMES, GENERAL } from '@/lib/mock';
import { useStore } from '@/lib/useStore';
import { JOURNEY } from '@/lib/journey';
import CheckoutModal, { preloadWhop } from '@/components/CheckoutModal';
import { Logo } from '@/components/SiteHeader';
import './flow.css';

const EMOJI = { Finance: '💶', Productivité: '⚡', Marketing: '📣', Création: '🎨', Beauté: '💄', 'Sport & bien-être': '🏃', Mode: '👗', 'Maison & déco': '🏠', Alimentation: '🍎', Éducation: '🎓', 'IA & automatisation': '🤖', Développeurs: '💻', 'Applis & jeux': '📱' };
// Hypothèses fictives de la maquette, annoncées comme telles à l’écran.
const payFor = g => (g < 1000 ? 30 : g < 3000 ? 40 : g < 6000 ? 60 : 80);
const TIERS = [[300, 'Tes premiers revenus', 'Un excellent palier pour valider la méthode.'], [1000, 'Un vrai complément', 'De quoi payer tes abonnements et tes sorties.'], [2000, 'Un revenu d’appoint solide', 'Le loyer d’un petit appartement, couvert par tes vidéos.'], [4000, 'Un salaire à temps plein', 'Tes vidéos deviennent ton revenu principal.'], [7000, 'Mieux qu’un salaire', 'Un niveau que peu de gens atteignent en quelques mois.'], [10000, 'Très ambitieux', 'Il faudra travailler avec beaucoup de marques et publier presque tous les jours.'], [20000, 'Une vraie entreprise', 'À ce niveau, tu fais tourner plusieurs marques en parallèle, avec un gros volume de vidéos.'], [30000, 'Un objectif d’entrepreneur', 'Très ambitieux : il demande un rythme soutenu, beaucoup de marques et de la régularité.'], [Infinity, '30 000 € et plus', 'Le plafond de l’échelle. Atteignable seulement avec un énorme volume et un vrai réseau de marques.']];
const PER_BRAND = 4;
const HOURS_PER_VIDEO = 1.5;
const Hl = ({ s, g }) => {
  const i = g ? s.indexOf(g) : -1;
  if (i < 0) return s;
  return <>{s.slice(0, i)}<span className="fg">{g}</span>{s.slice(i + g.length)}</>;
};
const LOC = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES', it: 'it-IT' };

const SCREENS = [
  { t: 'single', id: 'dream', g: 'rêve ultime', k: 'Ce qui te fait avancer', q: 'Quel est ton rêve ultime ?', custom: true,
    opts: [['1000', 'Faire mes premiers 1 000 €'], ['libre', 'Être libre financièrement'], ['parents', 'Mettre mes parents à la retraite'], ['travail', 'Quitter mon travail'], ['etudes', 'Arrêter les études']] },
  { t: 'info', id: 'proof', g: 'simple téléphone', k: 'Pour démarrer', title: 'Un simple téléphone suffit pour commencer.',
    body: 'Beaucoup de créateurs démarrent sans audience et sans matériel. Tu filmes une fois, l’outil monte les variantes, et tu les proposes aux marques.', btn: 'Continuer' },
  { t: 'single', id: 'exp', g: 'crées du contenu', k: 'Ton parcours', q: 'Depuis combien de temps tu crées du contenu ?',
    opts: [['jamais', 'Je n’en ai jamais fait', 'Tu démarres au meilleur moment. La plupart des créateurs qui avancent ont commencé exactement comme toi.'],
      ['moins1', 'Depuis moins d’un an', 'Tu as déjà fait le plus dur : te lancer devant la caméra. On s’occupe du reste.'],
      ['1a3', 'Entre 1 et 3 ans', 'Tu connais déjà les codes. Il te reste à les transformer en accords avec des marques.'],
      ['3plus', 'Plus de 3 ans', 'Tu peux aller vite : ta liste de marques t’attend dès la création de ton compte.']] },
  { t: 'single', id: 'audience', g: 'audience', k: 'Ton audience', q: 'Tu as déjà une audience sur les réseaux ?',
    opts: [['aucune', 'Pas encore, je pars de zéro', 'Aucun souci : beaucoup de marques paient pour la qualité de la vidéo, pas pour le nombre d’abonnés.'],
      ['petite', 'Moins de 1 000 abonnés', 'C’est un bon début : les marques cherchent aussi de petits comptes, plus proches de leur public.'],
      ['moyenne', 'Entre 1 000 et 10 000 abonnés', 'Ton audience est un vrai atout pour négocier un meilleur tarif.'],
      ['grande', 'Plus de 10 000 abonnés', 'Tu peux viser des marques plus grandes et des tarifs plus élevés dès le départ.']] },
  { t: 'info', id: 'explain', g: 'payé', k: 'En trente secondes', title: 'Concrètement, comment tu es payé ?',
    body: 'Un service en ligne (SaaS), c’est un logiciel qu’on utilise par abonnement : Shopify, HubSpot… Ces entreprises paient des créateurs pour le montrer en vidéo. Les marques e-commerce (beauté, mode, déco) font pareil avec leurs produits. Tu tournes une fois, l’outil monte plusieurs variantes.',
    point: ['1', 'Le revenu se répète', 'Une vidéo tous les deux jours à 30 €, ça fait environ 450 € par mois. À une vidéo par jour, 900 €.'], btn: 'Compris' },
  { t: 'single', id: 'face', g: 'ton visage', k: 'Face caméra', q: 'Filmer ton visage, tu en penses quoi ?',
    opts: [['ok', 'Ça ne me dérange pas', 'Parfait : c’est ce que les marques préfèrent, et tu gagneras vite en aisance.'],
      ['filtres', 'Je suis un peu gêné(e)', 'Pas de souci : tu peux utiliser des filtres, un fond flou ou des retouches directement dans le studio.'],
      ['ia', 'Je préfère ne pas montrer mon visage', 'Tu peux utiliser un visage généré par IA, intégré à l’app. Tu indiques simplement à la marque que le visage est généré.']] },
  { t: 'steps', id: 'shoot', g: 'tu tournes', k: 'Ton tournage', title: 'Voilà comment tu tournes,', dim: 'étape par étape.', btn: 'Suivant', items: [
    ['Tu choisis une marque', 'Le Studio te donne le texte à dire, découpé en morceaux courts : accroche, contenu, offre, conclusion.'],
    ['Tu te filmes une seule fois', 'Avec ton téléphone et le prompteur. Tu peux recommencer un morceau sans tout refaire.'],
    ['L’outil assemble les variantes', 'Il combine tes morceaux et te prépare plusieurs vidéos différentes, sans que tu montes rien.'],
    ['Tu envoies et tu publies', 'Tu proposes tes vidéos à la marque, puis tu les publies sur TikTok, Instagram ou Snapchat.'],
  ] },
  { t: 'info', id: 'almost', g: 'mieux comprendre ton projet', k: 'On y est presque', title: 'Pour finaliser ton plan, aide-moi à mieux comprendre ton projet avec quelques questions courtes.', btn: 'Continuer' },
  { t: 'single', id: 'block', g: 'ce rêve', k: 'Ce qui bloque', q: 'Qu’est-ce qui t’empêche d’atteindre ce rêve ?', custom: true,
    opts: [['methode', 'Le manque de méthode', 'C’est précisément ce qu’on est là pour te donner. Une méthode s’apprend en quelques jours, la motivation, elle, ne s’achète pas.'],
      ['concentration', 'J’ai du mal à me concentrer', 'Un tournage court et préparé, avec un prompteur, demande bien moins de concentration qu’un long montage.'],
      ['essaie', 'J’essaie, mais je n’y arrive pas', 'Souvent, ce n’est pas un problème de motivation mais de cible : on te montre à qui écrire en premier.'],
      ['debut', 'Je commence tout juste', 'Parfait : on part de zéro avec toi, étape par étape.']] },
  { t: 'likert', id: 'grit', g: 'persévérer', k: 'Ton tempérament', q: 'Je suis du genre à persévérer même quand c’est dur.' },
  { t: 'themes', id: 'themes', g: 'univers', k: 'Ta spécialité', q: 'Quels univers te parlent ?' },
  { t: 'single', id: 'gear', g: 'filmer', k: 'Ton matériel', q: 'Avec quoi vas-tu filmer ?',
    opts: [['telephone', 'Mon téléphone seulement', 'Un téléphone suffit : tu peux filmer directement depuis le Studio, avec le prompteur.'],
      ['materiel', 'Un téléphone, un micro et un éclairage', 'Tu auras une image plus propre, mais ça ne change pas ton plan de départ.']] },
  { t: 'steps', id: 'aim', gd: 'premier accord', k: 'Ton parcours', title: 'Du premier message', dim: 'à ton premier accord.', btn: 'Continuer', items: [
    ['Tu contactes tes premières marques', 'Un message prêt à copier, adapté à chaque marque de ta liste.'],
    ['Elles te répondent', 'Tu suis les réponses dans ton tableau de bord et tu relances au bon moment.'],
    ['Vous vous mettez d’accord', 'Tu fixes avec la marque ce qu’elle te paie et ce qu’elle attend de toi.'],
    ['Tu livres et tu suis tes revenus', 'Tu envoies la vidéo, puis tu vois dans l’app ce que chaque marque t’a payé.'],
  ] },
  { t: 'goal', id: 'goal', g: 'gagner par mois', k: 'Ton objectif', q: 'Combien veux-tu gagner par mois ?' },
  { t: 'single', id: 'when', g: 'En combien de temps', k: 'Ton échéance', q: 'En combien de temps veux-tu y arriver ?',
    opts: [['1w', 'En une semaine', 'Ambitieux, mais possible : on te montre d’abord les marques à contacter en priorité pour obtenir des réponses vite.'],
      ['1', 'En un mois', 'Un très bon rythme : le temps de contacter plusieurs marques, tourner et recevoir tes premières réponses.'],
      ['3', 'En 3 mois', 'Un délai réaliste pour installer un vrai rythme et travailler avec plusieurs marques.']] },
  { t: 'single', id: 'price', g: 'tarif', k: 'Ton tarif', q: 'Quel tarif veux-tu faire payer aux marques par vidéo ?',
    opts: [['20', 'Moins de 30 €', 'Un bon point de départ pour décrocher tes premiers accords et te faire connaître.'],
      ['40', 'Entre 30 et 60 €', 'Un tarif courant pour un créateur qui débute : assez bas pour être accepté, assez haut pour que ça compte.'],
      ['80', 'Entre 60 et 100 €', 'Un tarif plus ambitieux, que les marques acceptent surtout si tes vidéos plaisent ou si tu as déjà une audience.'],
      ['150', 'Plus de 100 €', 'Possible avec une audience ou des résultats prouvés. On te montrera comment les mettre en avant.'],
      ['nsp', 'Je ne sais pas encore', 'Pas de souci : tu fixeras ton tarif avec chaque marque, et l’app t’aide à suivre ce que chacune te paie.']] },
  { t: 'single', id: 'daily', g: 'par jour', k: 'Ton temps', q: 'Combien de temps veux-tu y consacrer par jour ?',
    opts: [['15', '15 minutes', 'C’est suffisant pour contacter une marque ou préparer un morceau de vidéo.'],
      ['30', '30 minutes', 'Le bon équilibre : un tournage court ou plusieurs messages envoyés chaque jour.'],
      ['60', '1 heure', 'Tu peux avancer vite : tournage, messages et suivi dans la même séance.'],
      ['full', 'Toute la journée', 'Tu pourras travailler avec plusieurs marques en parallèle.']] },
  { t: 'single', id: 'care', g: 'on s’occupait de tout', k: 'Ton gain de temps', q: 'Et si on s’occupait de tout ?',
    opts: [['oui', 'Oui, je veux que ce soit simple', 'On s’occupe de tout : les marques sont triées, le texte est écrit, les messages sont prêts, les vidéos sont assemblées et ton suivi est automatique. Tu n’as plus qu’à te filmer.'],
      ['main', 'Je préfère garder la main', 'Tu gardes le contrôle de chaque étape, et on s’occupe quand même du tri, des textes et du suivi pour que ça reste très rapide.']] },
  { t: 'gain', id: 'gain', g: 'potentiel', k: 'Ton potentiel', q: 'Voilà ton potentiel de gains par mois' },
  { t: 'variants', id: 'variants', g: 'Pas tant que ça.', k: 'Un seul tournage', title: 'Ça paraît beaucoup ? Pas tant que ça.' },
  { t: 'compare', id: 'compare', g: 'ta façon de faire', k: 'Avant, après', title: 'Ce qui change dans ta façon de faire.' },
  { t: 'calc', id: 'calc', k: 'Calcul en cours' },
  { t: 'plan', id: 'plan', k: 'Ton plan' },
  { t: 'account', id: 'account', k: 'Dernière étape' },
  { t: 'steps', id: 'how', gd: 'premiers accords', k: 'Ce qu’on fait maintenant', title: 'voilà comment on t’amène', dim: 'à tes premiers accords.', name: true, earn: true, btn: 'Continuer', items: [
    ['On classe les marques pour toi', 'Une banque triée par besoin de contenu, selon tes univers et ton audience.'],
    ['On t’aide à tourner', 'Le Studio, le prompteur et les variantes automatiques, sans montage.'],
    ['On t’aide à contacter les marques', 'Messages prêts à envoyer et suivi de chaque échange.'],
  ] },
  { t: 'method', id: 'method', g: 'méthode claire', k: 'Ce qui te sépare de tout ça', title: 'La seule chose qui te retient, c’est une méthode claire et une structure à appliquer.', body: 'Pas plus de motivation, de temps ou de talent. Une méthode.', btn: 'Voir les formules' },
  { t: 'promise', id: 'promise', k: 'On a une promesse à te faire' },
  { t: 'pricing', id: 'pricing', k: 'Ton offre' },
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
  useEffect(() => { preloadWhop(); }, []);
  const router = useRouter();
  const { lang } = useLang();
  const TD = DICT[lang] || DICT.fr;
  const T = (x, v) => { let r = (OB[lang] && OB[lang][x]) || x; if (v) for (const k in v) r = r.replace('{' + k + '}', v[k]); return r; };
  const trD = x => (typeof x === 'string' ? T(x) : Array.isArray(x) ? x.map(trD) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'id' || k === 't' ? v : trD(v)])) : x);
  const fmt = n => n.toLocaleString(LOC[lang] || 'fr-FR');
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

  const S = useMemo(() => trD(SCREENS[step]), [step, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k, v) => setA(p => ({ ...p, [k]: v }));
  const [planId, setPlanId] = useState('m3');
  const [pay, setPay] = useState(false);
  // Reprise : on garde l'avancement dans l'onglet pour qu'un rechargement ne ramène pas au début.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('lp-flow');
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d.step === 'number' && d.step < SCREENS.length) setStep(d.step);
        if (d.a) setA(d.a);
        if (d.custom) setCustom(d.custom);
        if (d.email) setEmail(d.email);
        if (d.first) setFirst(d.first);
        if (d.planId) setPlanId(d.planId);
      }
      // Lien direct vers une question : /onboarding?q=curseur (ou objectif)
      const q = new URLSearchParams(window.location.search).get('q');
      const JUMP = { curseur: 'goal', objectif: 'goal', goal: 'goal' };
      if (q && JUMP[q]) { const k = SCREENS.findIndex(x => x.t === JUMP[q] || x.id === JUMP[q]); if (k >= 0) setStep(k); }
    } catch (e) {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem('lp-flow', JSON.stringify({ step, a, custom, email, first, planId })); } catch (e) {}
  }, [ready, step, a, custom, email, first, planId]);
  const goPay = () => { setStep(SCREENS.findIndex(x => x.t === 'pricing')); window.scrollTo(0, 0); };

  const plan = PLANS.find(p => p.id === planId);
  const next = () => setStep(s => Math.min(s + 1, SCREENS.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const hours = a.hours || 10;
  const goal = a.goal;
  const PAY = payFor(goal);
  const videosNeeded = Math.ceil(goal / PAY);
  const brandsNeeded = Math.ceil(videosNeeded / PER_BRAND);
  const perDay = videosNeeded / 30;
  const rD = Math.round(perDay), rI = Math.round(1 / perDay);
  const rhythm = perDay >= 0.85 ? [String(rD), T(rD === 1 ? 'vidéo par jour' : 'vidéos par jour')] : ['1 / ' + T('{n} j', { n: rI }), T('une vidéo tous les {n} jours', { n: rI })];
  const rhythmText = perDay >= 0.85 ? (rD === 1 ? T('une vidéo par jour') : T('{n} vidéos par jour', { n: rD })) : T('une vidéo tous les {n} jours', { n: rI });
  const tier = trD(TIERS.find(t => goal < t[0]));
  const focus = a.themes.length ? a.themes : GENERAL;
  const suggested = useMemo(() => all.filter(b => focus.includes(b.theme)).sort((x, y) => y.score - x.score).slice(0, 6), [all, a.themes]); // eslint-disable-line react-hooks/exhaustive-deps

  // Écran « potentiel » : objectif ± 1 000 €, tiré une fois puis gardé.
  const [gainShown, setGainShown] = useState(0);
  const gainVal = Math.max(100, Math.round((goal + (a.gainOffset || 0)) / 10) * 10);
  useEffect(() => {
    if (S.t !== 'gain') return;
    if (a.gainOffset === undefined) set('gainOffset', Math.round(Math.random() * 2000 - 1000));
  }, [S.t]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (S.t !== 'gain') return;
    const t0 = performance.now(); let raf;
    const tick = now => { const k = Math.min(1, (now - t0) / 1400); setGainShown(Math.round(gainVal * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [S.t, gainVal]);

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
    try { await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) }); } catch (e) {}
    setMine(a.themes); setProfile({ ...profile, name: first.trim() }); setDone(true);
    next();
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
  const goalLabel = goal >= 30000 ? fmt(30000) + ' € +' : fmt(goal) + ' €';

  return (
    <div className="flow-page">
      <header className="flow-head">
        <div className="flow-in">
          <Logo />
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {process.env.NEXT_PUBLIC_HIDE_DEV !== '1' && <button type="button" className="fdev" onClick={goPay}>⚡ Aller au paiement (test)</button>}
            <Link href="/" className="flow-back">{T('← Retour à l’accueil')}</Link>
          </div>
        </div>
      </header>
      <div className="flow-in">
        <div className="fbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={barPct} aria-label={T('Étape {a} sur {b}', { a: step + 1, b: SCREENS.length })}><i style={{ width: barPct + '%' }} /></div>
        {step > 0 && S.t !== 'calc' && <button type="button" className="fback" onClick={back}>{T('← Question précédente')}</button>}

        <main className="fmain" key={step}>
          {S.t === 'single' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.q} g={S.g} /></h1>
              <div className="fopts">
                {S.opts.map(([v, l]) => <Opt key={v} on={a[S.id] === v} onClick={() => set(S.id, v)}>{l}</Opt>)}
                {S.custom && (
                  <button type="button" className={'fopt dashed' + (isCustom ? ' on' : '')} onClick={() => set(S.id, '__custom')} aria-pressed={isCustom}>
                    <span className="fbox">{isCustom && <Check />}</span><span className="flab">{T('Ma réponse n’est pas dans la liste')} <em>{T('Écris-la toi-même')}</em></span>
                  </button>
                )}
              </div>
              {isCustom && <input className="fcustom" autoFocus placeholder={T('Écris ta réponse')} value={custom[S.id]} onChange={e => setCustom(p => ({ ...p, [S.id]: e.target.value }))} />}
              {curOpt && curOpt[2] && <div className="fmsg"><span className="fmi">i</span><p>{curOpt[2]}</p></div>}
            </section>
          )}

          {S.t === 'info' && S.id === 'explain' && (
            <section className="fexplain">
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.title} g={S.g} /></h1>
              <p className="flead">{T('Des entreprises paient des créateurs pour présenter leur produit dans une courte vidéo face caméra.')}</p>
              <ul className="fwho">
                <li><span>💻</span><p><b>{T('Services en ligne (SaaS)')}</b> {T('Des logiciels par abonnement, comme Shopify ou HubSpot.')}</p></li>
                <li><span>🛍️</span><p><b>{T('Boutiques en ligne')}</b> {T('Beauté, mode, déco : leurs produits en situation.')}</p></li>
                <li><span>🎬</span><p><b>{T('Pas à l’aise face caméra ?')}</b> {T('Filtres, fond flou ou visage généré par IA.')}</p></li>
              </ul>
              <div className="fpay">
                <div><b>30 €</b><span>{T('par vidéo')}</span></div>
                <i>×</i>
                <div><b>20</b><span>{T('vidéos par mois')}</span></div>
                <i>=</i>
                <div className="gold"><b>600 €</b><span>{T('par mois et par marque')}</span></div>
              </div>
              <p className="fperf">{T('La plupart des marques paient à la performance : selon les vues ou les inscrits que ta vidéo rapporte. Il n’y a pas de plafond, une vidéo qui marche peut rapporter bien plus que 30 €.')}</p>
            </section>
          )}

          {S.t === 'info' && S.id !== 'explain' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.title} g={S.g} /></h1>
              {S.body && <p className="fsub big">{S.body}</p>}
              {S.id === 'proof' && (
                <div className="fpath">
                  {trD([['📱', 'Ton téléphone', 'Tu filmes'], ['🎬', 'Un tournage', 'Une seule fois'], ['🧩', 'Des variantes', 'Montées pour toi'], ['🤝', 'Des marques', 'Tu les leur proposes']]).map(([e, l, c], i) => (
                    <div key={l} className={'fnode n' + i}><span>{e}</span><b>{l}</b><small>{c}</small></div>
                  ))}
                </div>
              )}
              {S.point && <div className="fpoint"><span className="fnum">{S.point[0]}</span><div><b>{S.point[1]}</b><p>{S.point[2]}</p></div></div>}
            </section>
          )}

          {S.t === 'compare' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.title} g={S.g} /></h1>
              <div className="fcmp">
                <div className="fcmp-c bad">
                  <b className="fcmp-t">{T('Avant')}</b>
                  {trD(['Tu cherches les marques une par une', 'Tu montes chaque vidéo à la main', 'Tes échanges sont éparpillés']).map(x => <p key={x}><i>✕</i>{x}</p>)}
                </div>
                <div className="fcmp-c good">
                  <b className="fcmp-t">{T('Avec {a}', { a: APP_NAME })}</b>
                  {trD(['Les marques sont classées pour toi', 'Un tournage, plusieurs variantes', 'Tout est suivi au même endroit']).map(x => <p key={x}><i>✓</i>{x}</p>)}
                </div>
              </div>
            </section>
          )}

          {S.t === 'steps' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.name ? (first.trim() ? first.trim().charAt(0).toUpperCase() + first.trim().slice(1) + ', ' + S.title : S.title.charAt(0).toUpperCase() + S.title.slice(1)) : S.title} g={S.g} /> <span className="fdim"><Hl s={S.dim} g={S.gd} /></span></h1>
              <div className="fhow">
                {S.items.map(([h, d], i) => <div className="fhow-i" key={h} style={{ animationDelay: i * 120 + 'ms' }}><span>{String(i + 1).padStart(2, '0')}</span><div><b>{h}</b><p>{d}</p></div></div>)}
                {S.earn && (
                  <div className="fhow-i earn" style={{ animationDelay: S.items.length * 120 + 'ms' }}>
                    <span>{String(S.items.length + 1).padStart(2, '0')}</span>
                    <div><b>{T('Tu postes les vidéos pour les marques et tu gagnes')}</b><strong className="fearn">{goalLabel} <em>{T('par mois')}</em></strong></div>
                  </div>
                )}
              </div>
            </section>
          )}

          {S.t === 'method' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.title} g={S.g} /></h1>
              <p className="fsub big">{S.body}</p>
              <div className="fnav" style={{ justifyContent: 'flex-start' }}><button type="button" className="fnext" onClick={next}>{S.btn} →</button></div>
            </section>
          )}

          {S.t === 'variants' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.title} g={S.g} /></h1>
              <p className="fsub big">{T('Pour publier {r}, tu ne tournes pas chaque vidéo : tu filmes des morceaux, et l’outil les assemble tout seul.', { r: rhythmText })}</p>
              <div className="fvar">
                {trD([['4', 'accroches'], ['3', 'contenus'], ['2', 'offres'], ['2', 'conclusions']]).map(([n, l], i) => (
                  <Fragment key={l}><div className={'fvt c' + i}><b>{n}</b><span>{l}</span></div>{i < 3 && <i className="fx">×</i>}</Fragment>
                ))}
                <i className="fx eq">=</i>
                <div className="fvres"><b>48</b><span>{T('vidéos différentes')}</span></div>
              </div>
              <p className="fsub" style={{ marginTop: 26 }}>{T('Un seul tournage suffit pour tester plusieurs combinaisons et voir celle qui plaît le plus aux marques.')}</p>
            </section>
          )}

          {S.t === 'likert' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.q} g={S.g} /></h1>
              <div className="fopts">{trD(LIKERT).map((l, i) => <Opt key={l} on={a[S.id] === i} onClick={() => { set(S.id, i); setTimeout(next, 220); }}>{l}</Opt>)}</div>
            </section>
          )}

          {S.t === 'themes' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.q} g={S.g} /></h1>
              <p className="fsub">{T('Choisis-en un ou plusieurs : on te montre d’abord les marques correspondantes. Tu pourras changer plus tard.')}</p>
              <div className="fopts two">
                {THEMES.map(t => <Opt small key={t} icon={EMOJI[t] || '✨'} on={a.themes.includes(t)} onClick={() => toggleTheme(t)}>{T(t)}</Opt>)}
                <Opt small icon="🎲" on={none} onClick={() => { setNone(true); set('themes', []); }}>{T('Aucune en particulier')}</Opt>
              </div>
              {none && <div className="fmsg"><span className="fmi">i</span><p>{T('Tu peux tout tenter, mais les thèmes plus généralistes ({l}) devraient mieux marcher pour toi au début.', { l: GENERAL.map(x => T(x)).join(', ') })}</p></div>}
            </section>
          )}

          {S.t === 'goal' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.q} g={S.g} /></h1>
              <div className="fcard fgoal">
                <div className="fgoal-top">
                  <div className="fmoney">{goalLabel}</div>
                  <span className="fper">{T('par mois')}</span>
                </div>
                <input type="range" min="100" max="30000" step="100" value={goal} onChange={e => set('goal', +e.target.value)} style={{ '--p': ((goal - 100) / 29900) * 100 + '%' }} aria-label={T('Objectif mensuel')} />
                <div className="fscale"><span>100 €</span><span>{fmt(30000)} € +</span></div>
                <p className="ftier"><b>{tier[1]}</b> · {tier[2]}</p>
                <div className="fstat2">
                  <div><b>{videosNeeded}</b><span>{T('vidéos par mois')}</span></div>
                  <div><b>{rhythm[0]}</b><span>{rhythm[1]}</span></div>
                </div>
              </div>
              <p className="fout">{T('Un seul tournage prépare plusieurs vidéos : le rythme est plus léger qu’il n’y paraît.')}</p>
            </section>
          )}

          {S.t === 'gain' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={S.q} g={S.g} /></h1>
              <div className="fcard fgain">
                <p className="fgain-l">{T('Potentiel estimé')}</p>
                <div className="fgain-v">{fmt(gainShown)} €<span>{T('/ mois')}</span></div>
                <div className="fgain-row">
                  <div><b>{fmt(goal)} €</b><span>{T('ton objectif')}</span></div>
                  <div><b>{videosNeeded}</b><span>{T('vidéos par mois')}</span></div>
                  <div><b>{brandsNeeded}</b><span>{T('marques à contacter')}</span></div>
                </div>
              </div>
              <p className="fout">{T('Estimation indicative à partir de ton objectif et de tes réponses, pas une garantie de revenus : tout dépend des marques et de ton rythme.')}</p>
            </section>
          )}

          {S.t === 'calc' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={T('On assemble ta projection.')} g={T('ta projection')} /></h1>
              <p className="fsub">{T('Encore deux questions pendant que ça tourne.')}</p>
              <div className="fcard fcalc">
                <div className="fpct">{pct}<span>%</span></div>
                <ul className="fsteps">
                  {trD(CALC_STEPS).map((l, i) => { const done = pct >= (i + 1) * 25; const act = !done && pct >= i * 25; return <li key={l} className={done ? 'done' : act ? 'act' : ''}><span className="fdot">{done ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : null}</span>{l}</li>; })}
                </ul>
              </div>
              {CALC_QS.map(([id, q]) => (
                <div className="fcard fyn" key={id}>
                  <p>{T(q)}</p>
                  <div className="fyn-b">
                    {['Non', 'Oui'].map(l => <button type="button" key={l} className={'fyn-o' + (a[id] === l ? ' on' : '')} onClick={() => set(id, l)}>{T(l)}</button>)}
                  </div>
                </div>
              ))}
            </section>
          )}

          {S.t === 'plan' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={T('Ton plan est prêt.')} g={T('prêt')} /></h1>
              <div className="fcard fhero">
                <div className="fmoney big">{goalLabel}</div>
                <p className="ftier c"><b>{tier[1]}</b></p>
                <p className="fhero-sub">{T('par mois')}{a.when ? T(a.when === '1w' ? ', en une semaine' : a.when === '1' ? ', en un mois' : ', en 3 mois') : ''}</p>
                <div className="fstats">
                  <div><b>{videosNeeded}</b><span>{T('vidéos par mois')}</span></div>
                  <div><b>{rhythm[0]}</b><span>{rhythm[1]}</span></div>
                  <div><b>1</b><span>{T('seul tournage, plusieurs variantes')}</span></div>
                </div>
              </div>
              <div className="fcard">
                <h2>{T('Ton parcours en 5 chapitres')}</h2>
                {JOURNEY.map((ch, i) => (
                  <div className="fstep" key={ch.id}><span className="fnum">{i + 1}</span><div><b>{T(ch.title)}</b><p>{ch.steps.map(x => T(x.t)).join(' · ')}</p></div></div>
                ))}
              </div>
              <div className="fcard">
                <h2>{T('Marques pour commencer')}</h2>
                <p className="fnote" style={{ marginTop: 0 }}>{a.themes.length ? T('Dans tes univers : {l}.', { l: a.themes.map(x => T(x)).join(', ') }) : T('Thèmes généralistes, plus simples pour débuter.')}</p>
                <div className="fchips">{suggested.map(b => <span className="fchip" key={b.id}>{b.name}</span>)}</div>
              </div>
              <p className="fnote">{T('Ce plan est un scénario, pas une promesse : ce qui compte, ce sont les accords que tu conclus avec les marques.')}</p>
            </section>
          )}

          {S.t === 'account' && (
            <section>
              <p className="fk">{S.k}</p>
              <h1><Hl s={T('Où t’envoyer ton plan ?')} g={T('ton plan')} /></h1>
              <div className="fcard fform">
                <label>{T('Ton prénom')}<input value={first} onChange={e => setFirst(e.target.value)} autoComplete="given-name" /></label>
                <label>{T('Ton email')}<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
              </div>
              <div className="fguar">
                <span className="f48">48 h</span>
                <div><b>{T('Tu appliques la méthode pendant 48 heures, tu ne fais aucune vente, on te rembourse la totalité de ce que tu as payé.')}</b><p><Link href="/remboursement">{T('Sous conditions')}</Link></p></div>
              </div>
            </section>
          )}

          {S.t === 'promise' && (
            <section className="fpromise">
              <p className="fpk"><Hl s={S.k} g="promesse" /></p>
              <div className="f48giant">48 h</div>
              <h1><Hl s={T('pour te faire rembourser.')} g={T('rembourser')} /></h1>
              <p className="fsub big">{T('Applique la méthode : si l’outil ne te convient pas, tu es remboursé intégralement. Conditions détaillées avant ton paiement.')}</p>
              <div className="fnav" style={{ justifyContent: 'flex-start' }}><button type="button" className="fnext" onClick={next}>{T('J’ai compris')} →</button></div>
            </section>
          )}

          {S.t === 'pricing' && (
            <section>
              <div className="fguar big">
                <span className="f48">48 h</span>
                <div><b>{T('Tu appliques la méthode pendant 48 heures, tu ne fais aucune vente, on te rembourse la totalité de ce que tu as payé.')}</b><p><Link href="/remboursement">{T('Sous conditions')}</Link></p></div>
              </div>
              <h1><Hl s={T('Choisis ton plan.')} g={T('ton plan')} /></h1>
              <div className="fplans">
                {PLANS.map(p => (
                  <button type="button" key={p.id} className={'fplan' + (planId === p.id ? ' on' : '')} onClick={() => setPlanId(p.id)}>
                    {p.best && <span className="fplan-badge">{T('Recommandé')}</span>}
                    <span className="fplan-radio">{planId === p.id ? '✓' : ''}</span>
                    <div className="fplan-l"><b>{T(p.name)}</b><span>{p.price} € {T(p.unit)}</span></div>
                    <div className="fplan-r">{p.days ? <><b>{(p.price / p.days).toLocaleString(LOC[lang] || 'fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</b><span>{T('/ jour')}</span></> : <><b>{T('À vie')}</b><span>{T('sans renouvellement')}</span></>}</div>
                  </button>
                ))}
              </div>
              <ul className="fperks">{PLAN_PERKS.map(x => <li key={x}>✓ {T(x)}</li>)}</ul>
              <button type="button" className="fnext full" onClick={() => setPay(true)}>{T('Continuer')}</button>

              <div className="ffaq2">
                <span className="faq-k">FAQ</span>
                <h2>{TD.faqT}</h2>
                <p className="ffaq2-sub">{TD.faqSub}</p>
                <div className="ffaq2-list">{TD.faq.filter((_, i) => i !== 3).map(([q, an], i) => <details key={q}><summary><em>{i + 1}</em>{q}</summary><p>{an}</p></details>)}</div>
              </div>

              {TESTIMONIALS.length > 0 && (
                <>
                  <h2 className="fh2">{T('Ce qu’ils en disent')}</h2>
                  <div className="ftesti">{TESTIMONIALS.map(t => <div className="fcard ftcard" key={t.name}>{t.photo ? <img src={t.photo} alt="" /> : <i>{t.name[0]}</i>}<div><p>« {t.text} »</p><b>{t.name}{t.example && process.env.NODE_ENV === 'production' && <em className="ex-tag">{T('Exemple')}</em>} <span className="tpmini"><img src="/trustpilot-stars.png" alt="" style={{ clipPath: `inset(0 ${100 - ((t.stars || 5) / 5) * 100}% 0 0)` }} /></span></b></div></div>)}</div>
                </>
              )}
            </section>
          )}

          {pay && plan && <CheckoutModal plan={plan} email={email.trim()} onClose={() => setPay(false)} />}

          {!['likert', 'account', 'promise', 'pricing', 'method'].includes(S.t) && (
            <div className="fnav"><span />
              <button type="button" className="fnext" disabled={!canNext} onClick={next}>{S.t === 'info' || S.t === 'steps' ? S.btn : T(S.t === 'plan' ? 'Garder mon plan' : S.t === 'calc' ? 'Voir mon plan' : 'Continuer')} →</button>
            </div>
          )}
          {S.t === 'account' && (
            <>
              <div className="fnav"><span /><button type="button" className="fnext" disabled={!canNext || busy} onClick={finish}>{T(busy ? 'Envoi…' : 'Continuer')}</button></div>
              {err && <p className="ferr">{err}</p>}
              <p className="fnote">{T('En continuant, tu acceptes que ton email et tes réponses soient utilisés pour créer ton compte et préparer ton plan.')} <Link href="/confidentialite">{T('Confidentialité')}</Link></p>
            </>
          )}
        </main>
      </div>
      <footer className="ffoot">
        <div className="flow-in">
          <p>{T('Remboursable sous 48 h après ton paiement, sous conditions. ')}<Link href="/remboursement">{T('Conditions de remboursement')}</Link></p>
          <p><Link href="/mentions-legales">{T('Mentions légales')}</Link> · <Link href="/confidentialite">{T('Confidentialité')}</Link></p>
        </div>
      </footer>
    </div>
  );
}
