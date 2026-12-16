import { GENERAL } from '@/lib/mock';

// Types de créateurs que les marques de chaque univers recherchent en priorité.
export const OPEN = {
  'Finance': 'créateurs qui parlent d’argent, d’entrepreneuriat et de gestion',
  'Productivité': 'créateurs productivité, organisation et outils numériques',
  'Marketing': 'créateurs business, marketing et entrepreneuriat',
  'Création': 'créateurs vidéo, design et contenu',
  'Beauté': 'créateurs beauté, soin et lifestyle',
  'Sport & bien-être': 'créateurs sport, santé et bien-être',
  'Mode': 'créateurs mode et lifestyle',
  'Maison & déco': 'créateurs maison, déco et lifestyle',
  'Alimentation': 'créateurs food, cuisine et nutrition',
  'Éducation': 'créateurs éducation, langues et apprentissage',
};

// Conseil affiché sur la fiche d'une marque. Toujours formulé de façon positive.
export function fitFor(brand, mine) {
  const open = OPEN[brand.theme] || 'créateurs de contenu';
  if (mine && mine.includes(brand.theme)) {
    return { match: true, title: 'Dans ton univers', text: `Cette marque travaille avec des ${open}. C’est ton domaine : mets-le en avant dans ton message.` };
  }
  if (mine && mine.length) {
    return { match: false, title: 'Un autre univers que le tien', text: `Cette marque cherche surtout des ${open}. Pour la contacter, montre ce qui te relie à cet univers : un usage, une idée, une vidéo qui parle à son public.` };
  }
  if (GENERAL.includes(brand.theme)) {
    return { match: true, title: 'Bon point de départ', text: `Les marques de cet univers acceptent volontiers des profils variés : une bonne façon de débuter, même sans spécialité.` };
  }
  return { match: false, title: 'Univers spécialisé', text: `Cette marque cherche surtout des ${open}. Un message qui explique ton lien avec cet univers a plus de chances d’aboutir.` };
}
