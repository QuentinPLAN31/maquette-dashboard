import Link from 'next/link';
import Phone3D from '@/components/Phone3D';
import Sky from '@/components/Sky';

const CHANNELS = ['Email', 'Instagram', 'TikTok', 'LinkedIn', 'X', 'Studio vidéo', 'Prompteur', 'Suivi des accords'];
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
      <section className="hero2">
        <Sky />
        <div className="blob b1" /><div className="blob b2" />
        <div className="hero2-in">
          <span className="tagline">La banque de marques qui paient les créateurs</span>
          <h1>Des marques te paient pour <em>tes vidéos</em></h1>
          <p className="sub">Trouve les marques, contacte-les en un clic, tourne une seule fois.</p>
          <Link href="/onboarding" className="btn big white">Créer mon plan →</Link>
          <p className="mini-note">Accès anticipé · sans commission · sans carte bancaire</p>
          <Phone3D />
        </div>
      </section>

      <section className="tools">
        <div className="s-in"><h2>Les outils que tu vas utiliser</h2></div>
        <div className="marquee" aria-hidden="false">
          <div className="track">
            {[...CHANNELS, ...CHANNELS].map((c, i) => <span key={i} className="pill"><i />{c}</span>)}
          </div>
        </div>
      </section>

      <section id="questions" className="block alt">
        <div className="s-in narrow">
          <h2>Les questions qu’on nous pose souvent</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </>
  );
}
