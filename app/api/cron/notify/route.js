import { relanceMail, weeklyMail, monthlyMail, monthName } from '@/lib/notifyMail';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const SB = process.env.SUPABASE_URL || 'https://ltzhzozpivblxwmgnsku.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_KEY;
const DAY = 86400000;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sb = (path, init = {}) => fetch(SB + path, { ...init, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', ...(init.headers || {}) } });

async function allUsers() {
  const out = [];
  for (let p = 1; p < 50; p++) {
    const r = await sb(`/auth/v1/admin/users?page=${p}&per_page=200`);
    if (!r.ok) break;
    const j = await r.json();
    const u = j.users || [];
    out.push(...u);
    if (u.length < 200) break;
  }
  return out;
}
async function allData() {
  const by = {};
  for (let off = 0; off < 200000; off += 1000) {
    const r = await sb(`/rest/v1/user_data?select=user_id,key,value&key=in.(prefs,sent,status,cadence,digest,notifLog,profile)&order=user_id&limit=1000&offset=${off}`);
    if (!r.ok) break;
    const rows = await r.json();
    rows.forEach(x => { (by[x.user_id] = by[x.user_id] || {})[x.key] = x.value; });
    if (rows.length < 1000) break;
  }
  return by;
}
async function send(to, m) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || 'Look Pay <noreply@look-pay.com>', to: [to], subject: m.subject, html: m.html,
      ...(process.env.REPLY_TO ? { reply_to: process.env.REPLY_TO } : {}),
      headers: { 'List-Unsubscribe': '<https://www.look-pay.com/reglages>' },
    }),
  });
  return r.ok;
}
const parisParts = d => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(d).map(p => [p.type, p.value]));

export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== 'Bearer ' + secret) return Response.json({ error: 'unauthorized' }, { status: 401 });
  if (!KEY || !process.env.RESEND_API_KEY) return Response.json({ error: 'SUPABASE_SERVICE_KEY ou RESEND_API_KEY manquant' }, { status: 500 });

  const url = new URL(req.url);
  const only = (url.searchParams.get('only') || '').toLowerCase();
  const force = url.searchParams.get('force') || '';
  const now = new Date();
  const P = parisParts(now);
  const today = `${P.year}-${P.month}-${P.day}`;
  const isMonday = P.weekday === 'Mon';
  const isFirst = P.day === '01';
  const prevMonth = new Date(now.getTime() - 5 * DAY);

  const [users, data] = await Promise.all([allUsers(), allData()]);
  const res = { users: users.length, relance: 0, weekly: 0, monthly: 0, failed: 0 };
  const logs = [];

  for (const u of users) {
    const email = (u.email || '').toLowerCase();
    if (!email || !u.email_confirmed_at) continue;
    if (only && email !== only) continue;
    const d = data[u.id] || {};
    const prefs = d.prefs || {};
    const lang = (u.user_metadata && u.user_metadata.lang) || 'fr';
    const name = (u.user_metadata && u.user_metadata.first_name) || (d.profile && (d.profile.first || d.profile.name)) || '';
    const sent = d.sent || {};
    const status = d.status || {};
    const cad = { d1: 3, d2: 7, ...(d.cadence || {}) };
    const log = { ...(d.notifLog || {}), relanced: { ...((d.notifLog || {}).relanced || {}) } };

    const entries = Object.entries(sent);
    if (!entries.length && !(d.digest && d.digest.contracts) && !force) continue;

    const due = [];
    entries.forEach(([id, v]) => {
      if (status[id] !== 'contacted') return;
      const days = Math.floor((now - new Date(v.at)) / DAY);
      const stage = days >= cad.d2 ? 2 : days >= cad.d1 ? 1 : 0;
      if (!stage || days > cad.d2 + 21) return;
      due.push({ id, name: v.name, stage, fresh: (log.relanced[id] || 0) < stage });
    });
    const dueNew = due.filter(x => x.fresh);
    const since = ms => entries.filter(([, v]) => now - new Date(v.at) < ms).length;
    const progress = Object.values(status).filter(s => s === 'replied' || s === 'test').length;

    const weekly = (force === 'weekly' || (isMonday && log.lastWeekly !== today)) && prefs.weekly !== false;
    const monthly = (force === 'monthly' || (isFirst && log.lastMonthly !== today)) && prefs.monthly !== false;
    const relance = (force === 'relance' || (!weekly && dueNew.length && log.lastRelance !== today)) && prefs.remind !== false;

    const jobs = [];
    if (weekly) jobs.push(['weekly', weeklyMail(lang, name, { contacted: since(7 * DAY), progress, due, digest: d.digest })]);
    if (monthly) jobs.push(['monthly', monthlyMail(lang, name, { contacted: since(31 * DAY), digest: d.digest }, monthName(prevMonth, lang))]);
    if (relance && (dueNew.length || force)) jobs.push(['relance', relanceMail(lang, name, force ? due : dueNew)]);

    for (const [kind, mail] of jobs) {
      const ok = await send(email, mail);
      if (ok) {
        res[kind]++;
        if (kind === 'weekly') { log.lastWeekly = today; due.forEach(x => { log.relanced[x.id] = x.stage; }); }
        if (kind === 'monthly') log.lastMonthly = today;
        if (kind === 'relance') { log.lastRelance = today; dueNew.forEach(x => { log.relanced[x.id] = x.stage; }); }
      } else res.failed++;
      await sleep(650);
    }
    if (jobs.length) logs.push({ user_id: u.id, key: 'notifLog', value: log, updated_at: new Date().toISOString() });
  }
  if (logs.length) await sb('/rest/v1/user_data', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(logs) });
  return Response.json(res);
}
