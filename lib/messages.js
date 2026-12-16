export const DEFAULT_MSGS = {
  first: 'Bonjour {marque}, je crée des vidéos courtes pour des marques {theme}. Je peux vous préparer une vidéo test gratuite cette semaine : si elle vous plaît, on convient d’une rémunération au résultat. Ça vous dit ?',
  follow1: 'Bonjour {marque}, je me permets de revenir vers vous au sujet de ma proposition de vidéo test. Souhaitez-vous que je vous la prépare cette semaine ?',
  follow2: 'Bonjour {marque}, dernier message de ma part : ma proposition de vidéo test reste ouverte si le sujet vous intéresse. Bonne continuation !',
  reply: 'Avec plaisir ! Je vous prépare une vidéo test gratuite cette semaine. Si elle vous plaît, on convient d’une rémunération au résultat (par vidéo, par vues ou par vente, comme vous préférez).',
};
export const DEFAULT_CADENCE = { d1: 3, d2: 7 };
export const VARS = ['{marque}', '{theme}', '{prenom}'];
export function fillMsg(tpl, brand, first) {
  const b = brand || {};
  return (tpl || '')
    .replace(/\{marque\}/g, b.name || 'votre marque')
    .replace(/\{theme\}/g, b.theme ? `du secteur ${b.theme.toLowerCase()}` : '')
    .replace(/\{prenom\}/g, first || '')
    .replace(/\s+/g, ' ').replace(' ,', ',').trim();
}
