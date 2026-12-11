'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { THEMES, BRANDS } from '@/lib/mock';
import { useBrands } from '@/lib/useBrands';

const SOURCES = [
  { id: 'social', name: 'Comptes de marques TikTok et Instagram', how: 'Recherche par mot-clé et hashtag de comptes de marques, puis lecture de la bio pour trouver le site et les contacts.', email: 'Moyen', note: 'Utile pour les petites marques qui n’ont pas de pub. La bio donne souvent le site et l’email.' },
  { id: 'aff', name: 'Programmes d’affiliation et d’ambassadeurs', how: 'Annuaires de programmes partenaires et pages « devenir ambassadeur » des marques.', email: 'Bon', note: 'Ces marques cherchent déjà des créateurs : meilleure chance de réponse.' },
  { id: 'meta', name: 'Bibliothèque de publicités Meta', how: 'Recherche par mot-clé des annonceurs qui paient de la pub en ce moment.', email: 'Faible', note: 'Une marque qui dépense en pub a un budget. L’email se trouve ensuite sur son site.' },
  { id: 'tt', name: 'TikTok Creative Center (pubs populaires)', how: 'Pubs TikTok qui performent, classées par secteur.', email: 'Faible', note: 'Montre aussi le style de vidéo qui marche pour ce thème.' },
  { id: 'dir', name: 'Annuaires de logiciels et de produits', how: 'Listes de SaaS par catégorie (annuaires de lancements, comparateurs d’avis, alternatives).', email: 'Moyen', note: 'Idéal pour les SaaS, une catégorie à la fois.' },
  { id: 'shop', name: 'Boutiques en ligne', how: 'Boutiques repérées via Instagram, TikTok Shop et les marketplaces, par niche.', email: 'Moyen', note: 'Beaucoup de petites marques : la réponse est souvent rapide.' },
  { id: 'web', name: 'Recherche web + page contact', how: 'Recherche « thème + marque », puis lecture de la page contact ou des mentions légales.', email: 'Bon', note: 'La méthode la plus lente, mais celle qui trouve le plus d’emails.' },
];
const KW = {
  Finance: ['facturation', 'paiement en ligne', 'épargne', 'budget', 'comptabilité freelance', 'néobanque'],
  Productivité: ['gestion de tâches', 'prise de notes', 'concentration', 'agenda', 'organisation', 'télétravail'],
  Marketing: ['emailing', 'prospection', 'réseaux sociaux', 'rédaction', 'génération de leads', 'SEO'],
  Création: ['montage vidéo', 'design graphique', 'podcast', 'musique', 'photo', 'création de contenu'],
  Beauté: ['soin visage', 'cheveux', 'maquillage', 'routine beauté', 'cosmétique naturelle', 'parfum'],
  'Sport & bien-être': ['course à pied', 'musculation', 'yoga', 'sommeil', 'nutrition sportive', 'méditation'],
  Mode: ['vêtements durables', 'chaussures', 'accessoires', 'seconde main', 'lunettes', 'sacs'],
  'Maison & déco': ['décoration', 'rangement', 'plantes', 'luminaire', 'cuisine', 'linge de maison'],
  Alimentation: ['box repas', 'thé et café', 'snacking sain', 'recettes', 'compléments', 'épicerie en ligne'],
  Éducation: ['langues', 'révisions', 'cours en ligne', 'mémorisation', 'soutien scolaire', 'orientation'],
};
const SAAS_THEMES = ['Finance', 'Productivité', 'Marketing', 'Création', 'Éducation'];
const PRE = ['Nova', 'Luma', 'Orbi', 'Vela', 'Pika', 'Mento', 'Zeno', 'Kiwo', 'Brio', 'Alba', 'Tiko', 'Soma', 'Dalia', 'Yuzu', 'Ondo', 'Lyra'];
const SUF = { Finance: ['pay', 'fund', 'cash', 'bank'], Productivité: ['task', 'flow', 'desk', 'plan'], Marketing: ['lead', 'mail', 'reach', 'grow'], Création: ['cut', 'studio', 'pix', 'wave'], Beauté: ['skin', 'glow', 'bloom', 'care'], 'Sport & bien-être': ['fit', 'move', 'zen', 'run'], Mode: ['wear', 'mode', 'style', 'fripe'], 'Maison & déco': ['home', 'deco', 'nest', 'casa'], Alimentation: ['food', 'box', 'gourmet', 'bio'], Éducation: ['learn', 'class', 'lingo', 'brain'] };

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export default function Collecte() {
  const [all, , addMany] = useBrands();
  const [theme, setTheme] = useState('Finance');
  const [desc, setDesc] = useState('');
  const [keywords, setKeywords] = useState(null);
  const [src, setSrc] = useState(() => new Set(['aff', 'meta', 'social', 'web']));
  const [run, setRun] = useState(null);
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const genKeywords = () => {
    const extra = desc.split(/[^\p{L}\p{N}-]+/u).filter(w => w.length > 4).slice(0, 4);
    setKeywords([...new Set([...(KW[theme] || []), ...extra])]);
  };
  const toggleSrc = id => setSrc(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const launch = () => {
    clearInterval(timer.current);
    setRows(null); setMsg('');
    const R = rng(hash(theme + desc + [...src].join()));
    const k = Math.max(1, src.size);
    const found = 18 * k + Math.floor(R() * 10);
    const withSite = Math.round(found * 0.85);
    const withAds = Math.round(withSite * 0.62);
    const withEmail = Math.round(withAds * 0.55);
    const onTheme = Math.round(withEmail * 0.78);
    const target = { found, withSite, withAds, withEmail, onTheme };
    let step = 0;
    setRun({ ...Object.fromEntries(Object.keys(target).map(x => [x, 0])), pct: 0, done: false });
    timer.current = setInterval(() => {
      step++;
      const f = Math.min(1, step / 20);
      setRun({ ...Object.fromEntries(Object.entries(target).map(([x, v]) => [x, Math.round(v * f)])), pct: Math.round(f * 100), done: f >= 1 });
      if (f >= 1) { clearInterval(timer.current); setRows(makeRows(R, target)); }
    }, 150);
  };

  const makeRows = (R, t) => {
    const taken = new Set(all.map(b => b.name.toLowerCase()));
    const type = SAAS_THEMES.includes(theme) ? 'SaaS' : 'E-com';
    const out = [];
    const n = Math.min(9, Math.max(5, t.onTheme));
    let guard = 0;
    while (out.length < n && guard++ < 200) {
      const name = PRE[Math.floor(R() * PRE.length)] + SUF[theme][Math.floor(R() * SUF[theme].length)];
      const nm = name[0].toUpperCase() + name.slice(1);
      if (taken.has(nm.toLowerCase())) continue;
      taken.add(nm.toLowerCase());
      const ids = [...src];
      const ok = { ads: R() < 0.85, site: R() < 0.95, email: R() < 0.6, theme: R() < 0.8 };
      const socials = ['Site', ...(R() < 0.8 ? ['Instagram'] : []), ...(R() < 0.65 ? ['TikTok'] : []), ...(R() < 0.3 ? ['LinkedIn'] : [])];
      out.push({ id: out.length, name: nm, socials, type: R() < 0.85 ? type : (type === 'SaaS' ? 'E-com' : 'SaaS'), source: SOURCES.find(s => s.id === ids[Math.floor(R() * ids.length)]).name, ok, manualEmail: '', followers: Math.round(5000 + R() * 60000), ads: ok.ads ? Math.round(2 + R() * 20) : 0, score: Math.round(60 + R() * 38), keep: false });
    }
    return out.map(r => ({ ...r, keep: r.ok.email && r.ok.theme && r.ok.site }));
  };

  const emailOk = r => r.ok.email || /.+@.+\..+/.test(r.manualEmail);
  const patch = (id, p) => setRows(rs => rs.map(r => (r.id === id ? { ...r, ...p } : r)));
  const chosen = useMemo(() => (rows || []).filter(r => r.keep), [rows]);
  const addToBank = () => {
    addMany(chosen.map(r => ({ socials: r.socials, name: r.name, type: r.type, theme, followers: r.followers, ads: r.ads, score: r.score, email: emailOk(r) })));
    setMsg(`${chosen.length} marque${chosen.length > 1 ? 's' : ''} ajoutée${chosen.length > 1 ? 's' : ''} à la banque, thème « ${theme} ». Elles apparaissent dans l’onglet Marques.`);
    setRows(rs => rs.filter(r => !r.keep));
  };
  const Chk = ({ v }) => <span className={v ? 'okc' : 'muted'}>{v ? '✓' : '✗'}</span>;
  const stat = (l, v) => <div><b style={{ fontSize: 22 }}>{v}</b><div className="muted" style={{ fontSize: 12.5 }}>{l}</div></div>;

  return (
    <>
      <h1>Collecte de marques</h1>
      <p className="muted">Outil interne : c’est ici que tu (ou ton équipe) alimentes la banque de marques, thème par thème. Dans la maquette, la collecte est simulée : les marques générées sont fictives.</p>
      {msg && <div className="msg">{msg}</div>}

      <details className="card" open>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Plan pour remplir la banque (à lire d’abord)</summary>
        <div style={{ marginTop: 12 }}>
          <p><b>Objectif de départ : 10 thèmes × 30 marques = 300 marques avec un email vérifié.</b> C’est assez pour lancer, avec de la variété. Pas besoin de 5 000 marques au début.</p>
          <p><b>Où chercher, par ordre d’intérêt :</b></p>
          <ol>
            <li><b>Programmes d’affiliation et pages « ambassadeur »</b> : ces marques cherchent déjà des créateurs. Meilleur taux de réponse.</li>
            <li><b>Annonceurs actifs</b> (bibliothèque de pubs Meta, Creative Center TikTok) : ils ont un budget et publient déjà des vidéos.</li>
            <li><b>Annuaires de SaaS et boutiques de niche</b> : pour la variété, une catégorie à la fois.</li>
            <li><b>Tes utilisateurs</b> : un bouton « Proposer une marque » (avec récompense, par exemple un mois offert si la marque accepte). La banque grandit sans que tu fasses rien.</li>
            <li><b>Les marques elles-mêmes</b> : une page « Vous êtes une marque ? Recevez des vidéos » avec un formulaire. Ce sont les contacts les plus fiables.</li>
          </ol>
          <p><b>Fiabilité (la leçon du filtre créateurs) :</b> on ne cherche pas une précision parfaite. On empile trois barrières : des signaux objectifs (pub active, site en ligne, email trouvé), la lecture du site par l’IA pour confirmer le thème, puis une relecture humaine de 10 secondes par marque avant l’ajout. Au début, garde toujours cette relecture.</p>
          <p><b>Rythme :</b> en semi-automatique, compte une à deux heures par thème pour 30 marques validées. À confirmer par un vrai test sur 2 thèmes.</p>
          <p className="muted" style={{ marginBottom: 0 }}>Règles à respecter : n’utiliser que des emails professionnels, mettre un lien de désinscription dans chaque message, et vérifier les conditions d’usage de chaque source avant d’automatiser quoi que ce soit.</p>
        </div>
      </details>

      <div className="card">
        <h2>1. Quel type de marques chercher ?</h2>
        <div className="row">
          <div className="fit"><label>Thème</label><select value={theme} onChange={e => { setTheme(e.target.value); setKeywords(null); setRows(null); setRun(null); }}>{THEMES.map(t => <option key={t}>{t}</option>)}</select></div>
          <div style={{ flex: 3 }}><label>Précise (facultatif)</label><input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Ex : applications de budget pour étudiants, petites marques de soins vegan…" /></div>
          <div className="fit"><button className="btn" onClick={genKeywords}>Générer les mots-clés</button></div>
        </div>
        {keywords && <div className="chips" style={{ marginTop: 12 }}>{keywords.map(w => <span key={w} className="tag">{w}</span>)}</div>}
      </div>

      <div className="card">
        <h2>2. Où chercher ?</h2>
        <div className="scroll"><table>
          <thead><tr><th></th><th>Source</th><th>Comment ça marche</th><th>Email trouvé</th><th>À savoir</th></tr></thead>
          <tbody>{SOURCES.map(s => (
            <tr key={s.id}>
              <td><input type="checkbox" checked={src.has(s.id)} onChange={() => toggleSrc(s.id)} /></td>
              <td><b>{s.name}</b></td><td>{s.how}</td><td><span className="tag">{s.email}</span></td><td className="muted">{s.note}</td>
            </tr>))}</tbody>
        </table></div>
        <div style={{ marginTop: 12 }}><button className="btn coral" disabled={!src.size || (run && !run.done)} onClick={launch}>{run && !run.done ? 'Collecte en cours…' : 'Lancer la collecte (simulation)'}</button></div>
        {run && (
          <div style={{ marginTop: 14 }}>
            <div className="bar"><i style={{ width: run.pct + '%' }} /></div>
            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', marginTop: 12 }}>
              {stat('marques repérées', run.found)}{stat('avec un site en ligne', run.withSite)}{stat('avec une pub active', run.withAds)}{stat('avec un email trouvé', run.withEmail)}{stat('thème confirmé', run.onTheme)}
            </div>
          </div>
        )}
      </div>

      {rows && (
        <div className="card">
          <h2>3. Relis et ajoute à la banque</h2>
          <p className="muted" style={{ marginTop: 0 }}>« Réseaux trouvés » liste ce qu’on a pu déduire de son site et de ses comptes. Les marques qui passent les contrôles (site, email, thème) sont pré-cochées. Si l’email manque, tu peux le saisir toi-même après avoir regardé le site.</p>
          {rows.length === 0 ? <p className="muted">Tout a été ajouté. Relance une collecte sur un autre thème.</p> : (
            <>
              <div className="scroll"><table>
                <thead><tr><th></th><th>Marque</th><th>Source</th><th>Réseaux trouvés</th><th>Pub active</th><th>Site</th><th>Thème confirmé</th><th>Email</th></tr></thead>
                <tbody>{rows.map(r => (
                  <tr key={r.id}>
                    <td><input type="checkbox" checked={r.keep} onChange={e => patch(r.id, { keep: e.target.checked })} /></td>
                    <td><b>{r.name}</b> <span className="tag">{r.type}</span></td>
                    <td className="muted">{r.source}</td>
                    <td className="muted">{r.socials.join(', ')}</td>
                    <td><Chk v={r.ok.ads} /></td><td><Chk v={r.ok.site} /></td><td><Chk v={r.ok.theme} /></td>
                    <td>{r.ok.email ? <span className="okc">✓ trouvé</span> : <input style={{ minWidth: 170 }} placeholder="saisir l’email" value={r.manualEmail} onChange={e => patch(r.id, { manualEmail: e.target.value })} />}</td>
                  </tr>))}</tbody>
              </table></div>
              <div style={{ marginTop: 12 }}><button className="btn" disabled={!chosen.length} onClick={addToBank}>Ajouter à la banque ({chosen.length})</button></div>
            </>
          )}
        </div>
      )}
    </>
  );
}
