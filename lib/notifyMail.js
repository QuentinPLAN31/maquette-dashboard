// Textes et mise en page des emails de notification (5 langues). Utilisé côté serveur uniquement.
const SITE = 'https://www.look-pay.com';

const D = {
  fr: {
    hi: n => (n ? `Salut ${n},` : 'Salut,'), open: 'Ouvrir mon suivi', results: 'Voir mes résultats', manage: 'Gérer mes notifications',
    relSubj: n => (n > 1 ? `${n} marques à relancer` : '1 marque à relancer'), relTitle: 'Des marques à relancer',
    relBody: 'Ces marques n’ont pas encore répondu. Une petite relance polie suffit souvent.', f1: '1re relance', f2: '2e relance',
    wkSubj: 'Ton récap de la semaine', wkTitle: 'Ta semaine sur Look Pay', contacted: 'Marques contactées', progress: 'Marques en discussion', clients: 'Contrats', due: 'À relancer', rest: 'Reste à recevoir',
    moSubj: m => `Ton bilan de ${m}`, moTitle: m => `Ton bilan de ${m}`, gained: 'Gagné', paid: 'Déjà reçu', videos: 'Vidéos publiées', contracts: 'Contrats',
    empty: 'Rien de nouveau cette semaine : c’est le bon moment pour contacter de nouvelles marques.',
  },
  en: {
    hi: n => (n ? `Hi ${n},` : 'Hi,'), open: 'Open my tracking', results: 'See my results', manage: 'Manage my notifications',
    relSubj: n => (n > 1 ? `${n} brands to follow up` : '1 brand to follow up'), relTitle: 'Brands to follow up',
    relBody: 'These brands haven’t replied yet. A short, polite reminder is often enough.', f1: '1st follow-up', f2: '2nd follow-up',
    wkSubj: 'Your weekly recap', wkTitle: 'Your week on Look Pay', contacted: 'Brands contacted', progress: 'Brands in conversation', clients: 'Contracts', due: 'To follow up', rest: 'Left to receive',
    moSubj: m => `Your ${m} recap`, moTitle: m => `Your ${m} recap`, gained: 'Earned', paid: 'Already received', videos: 'Videos published', contracts: 'Contracts',
    empty: 'Nothing new this week: a good moment to contact new brands.',
  },
  de: {
    hi: n => (n ? `Hallo ${n},` : 'Hallo,'), open: 'Mein Tracking öffnen', results: 'Meine Ergebnisse ansehen', manage: 'Benachrichtigungen verwalten',
    relSubj: n => (n > 1 ? `${n} Marken zum Nachfassen` : '1 Marke zum Nachfassen'), relTitle: 'Marken zum Nachfassen',
    relBody: 'Diese Marken haben noch nicht geantwortet. Eine kurze, höfliche Erinnerung reicht oft.', f1: '1. Nachfassen', f2: '2. Nachfassen',
    wkSubj: 'Dein Wochenrückblick', wkTitle: 'Deine Woche auf Look Pay', contacted: 'Kontaktierte Marken', progress: 'Marken im Gespräch', clients: 'Verträge', due: 'Nachzufassen', rest: 'Noch zu erhalten',
    moSubj: m => `Deine Bilanz für ${m}`, moTitle: m => `Deine Bilanz für ${m}`, gained: 'Verdient', paid: 'Bereits erhalten', videos: 'Veröffentlichte Videos', contracts: 'Verträge',
    empty: 'Diese Woche nichts Neues: ein guter Moment, neue Marken zu kontaktieren.',
  },
  es: {
    hi: n => (n ? `Hola ${n},` : 'Hola,'), open: 'Abrir mi seguimiento', results: 'Ver mis resultados', manage: 'Gestionar mis notificaciones',
    relSubj: n => (n > 1 ? `${n} marcas para recordar` : '1 marca para recordar'), relTitle: 'Marcas para recordar',
    relBody: 'Estas marcas aún no han respondido. Un recordatorio breve y educado suele bastar.', f1: '1.er recordatorio', f2: '2.º recordatorio',
    wkSubj: 'Tu resumen semanal', wkTitle: 'Tu semana en Look Pay', contacted: 'Marcas contactadas', progress: 'Marcas en conversación', clients: 'Contratos', due: 'Por recordar', rest: 'Pendiente de cobro',
    moSubj: m => `Tu balance de ${m}`, moTitle: m => `Tu balance de ${m}`, gained: 'Ganado', paid: 'Ya cobrado', videos: 'Vídeos publicados', contracts: 'Contratos',
    empty: 'Nada nuevo esta semana: buen momento para contactar con nuevas marcas.',
  },
  it: {
    hi: n => (n ? `Ciao ${n},` : 'Ciao,'), open: 'Apri il mio monitoraggio', results: 'Vedi i miei risultati', manage: 'Gestisci le notifiche',
    relSubj: n => (n > 1 ? `${n} brand da sollecitare` : '1 brand da sollecitare'), relTitle: 'Brand da sollecitare',
    relBody: 'Questi brand non hanno ancora risposto. Un breve promemoria educato spesso basta.', f1: '1º sollecito', f2: '2º sollecito',
    wkSubj: 'Il tuo riepilogo settimanale', wkTitle: 'La tua settimana su Look Pay', contacted: 'Brand contattati', progress: 'Brand in conversazione', clients: 'Contratti', due: 'Da sollecitare', rest: 'Ancora da ricevere',
    moSubj: m => `Il tuo bilancio di ${m}`, moTitle: m => `Il tuo bilancio di ${m}`, gained: 'Guadagnato', paid: 'Già ricevuto', videos: 'Video pubblicati', contracts: 'Contratti',
    empty: 'Niente di nuovo questa settimana: un buon momento per contattare nuovi brand.',
  },
};
const LOC = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES', it: 'it-IT' };
export const dict = lang => D[lang] || D.fr;
export const eur = (n, lang) => new Intl.NumberFormat(LOC[lang] || 'fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
export const monthName = (date, lang) => new Intl.DateTimeFormat(LOC[lang] || 'fr-FR', { month: 'long', timeZone: 'Europe/Paris' }).format(date);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function layout({ title, hi, intro, rows, list, cta, ctaUrl, manage }) {
  const rowsHtml = (rows || []).map(([k, v]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #ecebe4;font-size:15px;color:#4b5170;">${esc(k)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #ecebe4;font-size:16px;font-weight:700;color:#14183a;">${esc(v)}</td></tr>`).join('');
  const listHtml = (list || []).map(([k, v]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #ecebe4;font-size:15px;font-weight:700;color:#14183a;">${esc(k)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #ecebe4;font-size:13px;color:#8a8fa8;">${esc(v)}</td></tr>`).join('');
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="background:#ffffff;background-image:linear-gradient(135deg,#5b7bff 0%,#a78bfa 55%,#ff9a7a 100%);"><tr><td align="center" style="padding:44px 16px 52px;">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e6e5de;border-radius:28px;padding:38px 34px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="padding-bottom:26px;font-size:28px;font-weight:700;color:#14183a;letter-spacing:-0.5px;">Look <span style="background:#7c83ff;background-image:linear-gradient(90deg,#7c83ff,#ff9a7a);color:#ffffff;border-radius:12px;padding:2px 11px;">Pay</span></td></tr>
<tr><td style="font-size:23px;font-weight:700;color:#14183a;padding-bottom:10px;">${esc(title)}</td></tr>
<tr><td style="font-size:16px;line-height:1.6;color:#4b5170;padding-bottom:${rowsHtml || listHtml ? 14 : 28}px;">${esc(hi)}${intro ? '<br>' + esc(intro) : ''}</td></tr>
${rowsHtml ? `<tr><td style="padding-bottom:${listHtml ? 6 : 26}px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table></td></tr>` : ''}
${listHtml ? `<tr><td style="padding-bottom:26px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${listHtml}</table></td></tr>` : ''}
<tr><td style="padding-bottom:30px;"><a href="${ctaUrl}" style="display:inline-block;background:#3a5bff;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:15px 30px;border-radius:999px;">${esc(cta)}</a></td></tr>
<tr><td style="font-size:13px;line-height:1.55;color:#8a8fa8;border-top:1px solid #ecebe4;padding-top:20px;"><a href="${SITE}/reglages" style="color:#8a8fa8;text-decoration:underline;">${esc(manage)}</a> · www.look-pay.com</td></tr>
</table></td></tr></table></td></tr></table></body></html>`;
}

export function relanceMail(lang, name, items) {
  const d = dict(lang);
  return { subject: d.relSubj(items.length), html: layout({ title: d.relTitle, hi: d.hi(name), intro: d.relBody, list: items.map(i => [i.name, i.stage === 2 ? d.f2 : d.f1]), cta: d.open, ctaUrl: SITE + '/pipeline', manage: d.manage }) };
}
export function weeklyMail(lang, name, s) {
  const d = dict(lang);
  const rows = [[d.contacted, s.contacted], [d.progress, s.progress], [d.due, s.due.length]];
  if (s.digest && s.digest.contracts) rows.push([d.rest, eur(s.digest.rest, lang)]);
  return { subject: d.wkSubj, html: layout({ title: d.wkTitle, hi: d.hi(name), intro: s.contacted || s.progress || s.due.length ? '' : d.empty, rows, list: s.due.slice(0, 8).map(i => [i.name, i.stage === 2 ? d.f2 : d.f1]), cta: d.open, ctaUrl: SITE + '/pipeline', manage: d.manage }) };
}
export function monthlyMail(lang, name, s, month) {
  const d = dict(lang);
  const g = s.digest || {};
  const rows = [[d.contacted, s.contacted], [d.contracts, g.contracts || 0], [d.videos, g.videos || 0], [d.gained, eur(g.gained, lang)], [d.paid, eur(g.paid, lang)], [d.rest, eur(g.rest, lang)]];
  return { subject: d.moSubj(month), html: layout({ title: d.moTitle(month), hi: d.hi(name), rows, cta: d.results, ctaUrl: SITE + '/resultats', manage: d.manage }) };
}
