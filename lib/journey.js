// Parcours en étapes, affiché dans le plan (onboarding) et sur l'accueil de l'espace.
// done(s) reçoit l'état de l'utilisateur : { themes, tplEdited, seen, saved, contacted, followed, replied, test, clients, briefed, clips }.
export const JOURNEY = [
  { id: 'bases', title: 'Poser les bases', steps: [
    { t: 'Choisis tes univers', d: 'Dans Marques, valide les univers qui te parlent : on affiche d’abord les marques qui leur correspondent.', href: '/marques', cta: 'Choisir', done: s => s.themes },
    { t: 'Prépare ton message d’approche', d: 'Dans Suivi, écris ton premier message et tes relances, ou fais-les rédiger par l’IA d’après ton profil.', href: '/pipeline', cta: 'Écrire mes messages', done: s => s.tplEdited },
  ] },
  { id: 'trouver', title: 'Trouver tes marques', steps: [
    { t: 'Parcours 10 fiches de marques', d: 'Ouvre les fiches dans ton univers : tu vois ce qu’elles vendent et comment les contacter.', href: '/marques', cta: 'Explorer', done: s => s.seen >= 10 },
    { t: 'Enregistre 5 marques avec ★', d: 'Garde celles qui te parlent vraiment, et appuie sur « + Suivi » pour les ajouter à ton répertoire.', href: '/marques', cta: 'Enregistrer', done: s => s.saved >= 5 },
  ] },
  { id: 'contacter', title: 'Contacter les marques', steps: [
    { t: 'Envoie tes 3 premiers messages', d: 'Depuis la fiche d’une marque : message prêt à copier, un clic pour ouvrir la conversation.', href: '/marques', cta: 'Contacter', done: s => s.contacted >= 3 },
    { t: 'Relance une marque sans réponse', d: 'Après quelques jours, un second message double souvent les chances d’une réponse.', href: '/pipeline', cta: 'Voir le suivi', done: s => s.followed >= 1 || s.replied >= 1 },
  ] },
  { id: 'tourner', title: 'Tourner tes vidéos', steps: [
    { t: 'Prépare le plan de tournage d’une marque', d: 'Dans le Studio, choisis une marque de tes contrats, écris tes textes ou fais-les proposer par l’IA, puis filme-toi avec le prompteur.', href: '/studio', cta: 'Ouvrir le Studio', done: s => s.briefed },
    { t: 'Filme tes premiers clips', d: 'Prompteur, un texte à la fois : accroche, corps, appel à l’action. Une seule séance de tournage.', href: '/studio', cta: 'Tourner', done: s => s.clips >= 3 },
  ] },
  { id: 'payer', title: 'Être payé', steps: [
    { t: 'Fais passer une marque en vidéo test', d: 'Quand une marque répond, envoie-lui une vidéo et passe-la à l’étape « Vidéo test ».', href: '/pipeline', cta: 'Voir le suivi', done: s => s.test >= 1 || s.clients >= 1 },
    { t: 'Enregistre ton premier contrat', d: 'Dans Résultats, note l’accord conclu (montant, modèle) : tes revenus se suivent tout seuls.', href: '/resultats', cta: 'Enregistrer', done: s => s.clients >= 1 },
  ] },
];
export const JOURNEY_STEPS = JOURNEY.flatMap(c => c.steps.map(s => ({ ...s, chapter: c.title })));
