import Link from 'next/link';
import Notifs from '@/components/Notifs';

const STEPS = [
  ['1', 'Choisis tes marques', 'Une banque de marques SaaS et e-commerce, classées par thème. Tu gardes celles qui te parlent.'],
  ['2', 'Contacte en un clic', 'Le message est déjà prêt. Tu le copies, tu l’envoies sur le réseau de la marque ou par email.'],
  ['3', 'Tourne une seule fois', 'L’outil assemble ton tournage en plusieurs vidéos : accroche, corps et appel à l’action se combinent.'],
  ['4', 'Suis tes résultats', 'Tes accords, tes vidéos et ce que tu gagnes, au même endroit.'],
];
const FAQ = [
  ['Est-ce que vous prenez une commission ?', 'Non. Tu t’arranges directement avec chaque marque et ce qu’elle te paie est pour toi. On n’est pas un intermédiaire.'],
  ['Il faut déjà avoir de l’expérience ?', 'Non. Le questionnaire te demande ton niveau et adapte ton plan. L’outil est fait pour qu’un seul tournage serve pour plusieurs vidéos.'],
  ['Les marques vont forcément me répondre ?', 'Non, personne ne peut le promettre. Tu contactes des marques qui font déjà de la publicité, mais les réponses dépendent de ton message, de ton profil et de la marque.'],
  ['D’où viennent les marques ?', 'De sources publiques : annuaires de produits, sites des marques et publicités visibles. On ne garde que des contacts professionnels.'],
  ['Mes messages partent à ma place sur les réseaux ?', 'Non, et c’est voulu : les réseaux interdisent les envois automatiques. On prépare le message et on ouvre la conversation, tu l’envoies toi-même en quelques secondes.'],
  ['C’est gratuit ?', 'L’accès anticipé est en préparation. Les personnes inscrites sur la liste seront prévenues en premier, avec le tarif avant toute demande de paiement.'],
];

export default function Landing() {
  return (
    <>
      <section className="hero">
        <div className="s-in hero-grid">
          <div>
            <span className="badge">Accès anticipé · sans commission</span>
            <h1>Trouve des marques qui te paient pour tes vidéos.</h1>
            <p className="lead">Une banque de marques SaaS et e-commerce, un message prêt à envoyer et un seul tournage pour toutes tes vidéos. Pour débuter comme pour les créateurs déjà lancés.</p>
            <div className="cta-row">
              <Link href="/onboarding" className="btn big">Créer mon plan →</Link>
              <a href="#comment" className="btn big ghost">Comment ça marche</a>
            </div>
            <p className="small">Deux minutes de questions, sans carte bancaire.</p>
          </div>
          <Notifs />
        </div>
      </section>

      <section className="stats-strip">
        <div className="s-in">
          <div><b>5 000+</b><span>marques avec un contact trouvé</span></div>
          <div><b>5</b><span>canaux : email, Instagram, TikTok, LinkedIn, X</span></div>
          <div><b>0 %</b><span>de commission sur tes accords</span></div>
        </div>
      </section>

      <section id="comment" className="block">
        <div className="s-in">
          <h2>Trouve. Contacte. Tourne.</h2>
          <div className="steps">
            {STEPS.map(([n, t, d]) => <div className="step" key={n}><span className="n">{n}</span><h3>{t}</h3><p>{d}</p></div>)}
          </div>
          <div style={{ textAlign: 'center', marginTop: 28 }}><Link href="/onboarding" className="btn big coral">Commencer maintenant →</Link></div>
        </div>
      </section>

      <section className="block alt">
        <div className="s-in feat">
          <div className="fcard">
            <h3>Une banque de marques filtrée par thème</h3>
            <p>Beauté, mode, finance, productivité… Choisis tes univers et vois d’abord les marques qui correspondent à ton profil.</p>
            <div className="mini">
              {[['Glowbar', 'Beauté', 94], ['Fripée', 'Mode', 91], ['Klaro', 'Finance', 87]].map(([a, b, c]) => (
                <div className="mini-row" key={a}><b>{a}</b><span className="tag">{b}</span><span className="muted">besoin {c}</span></div>
              ))}
            </div>
          </div>
          <div className="fcard">
            <h3>Un message prêt, un clic pour ouvrir la conversation</h3>
            <p>Le message est copié, le profil de la marque s’ouvre, tu colles et tu envoies. Le suivi se met à jour tout seul.</p>
            <div className="mini">
              <div className="bubble">Bonjour Glowbar, je crée des vidéos courtes pour des marques du secteur beauté…</div>
              <div className="chips"><span className="chip on">Email</span><span className="chip">Instagram ★</span><span className="chip">TikTok</span></div>
            </div>
          </div>
          <div className="fcard">
            <h3>Un tournage, plusieurs vidéos</h3>
            <p>Tu filmes tes accroches, ton corps de vidéo et ton appel à l’action. L’outil les combine en variantes prêtes à publier.</p>
            <div className="mini">
              <div className="var-grid">{['A+1+X', 'A+2+Y', 'B+1+Y', 'B+2+X', 'C+1+X', 'C+2+Y'].map(v => <span key={v} className="tag">{v}</span>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="s-in two">
          <div>
            <h2>Pour qui ?</h2>
            <p className="lead2">Pour toi qui n’as jamais publié de vidéo, comme pour toi qui as déjà une audience et veux la faire travailler avec des marques.</p>
          </div>
          <ul className="checks">
            <li>Tu choisis ta spécialité, ou tu n’en as pas : l’outil s’adapte.</li>
            <li>Tu filmes avec ton téléphone, le prompteur est intégré.</li>
            <li>Tu gardes 100 % de ce que les marques te paient.</li>
          </ul>
        </div>
      </section>

      <section id="questions" className="block alt">
        <div className="s-in narrow">
          <h2>Les questions qu’on nous pose souvent</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <section className="final">
        <div className="s-in">
          <h2>Prêt à trouver tes premières marques ?</h2>
          <p>Réponds à quelques questions, on prépare ton plan.</p>
          <Link href="/onboarding" className="btn big coral">Créer mon plan →</Link>
        </div>
      </section>
    </>
  );
}
