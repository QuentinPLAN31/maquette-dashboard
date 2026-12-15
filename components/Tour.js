'use client';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const KEY = 'mq-tour-done';
const STEPS = [
  { sel: '[data-tour="welcome"]', title: 'Bienvenue sur LookPay', text: 'Voici ton espace. On te montre l’essentiel en moins d’une minute.' },
  { sel: '[data-tour="steps"]', title: 'Tes premiers pas', text: 'Trois étapes pour démarrer : ton profil, tes premières marques, tes premiers clips.' },
  { sel: '[data-tour="stats"]', title: 'Ton tableau de bord', text: 'Marques contactées, réponses, clips filmés et taux de réponse, en un coup d’œil.' },
  { sel: '[data-tour="/marques"]', title: 'Marques', text: 'Découvre les marques qui rémunèrent les créateurs et contacte-les en un clic.' },
  { sel: '[data-tour="/pipeline"]', title: 'Suivi', text: 'Suis chaque échange : contacté, réponse, test, client.' },
  { sel: '[data-tour="/studio"]', title: 'Studio', text: 'Tu tournes une seule fois, l’outil monte les variantes pour chaque marque.' },
  { sel: '[data-tour="/resultats"]', title: 'Résultats', text: 'Retrouve tes vues, tes contrats et tes revenus au même endroit.' },
  { sel: '[data-tour="/collecte"]', title: 'Collecte', text: 'Cherche de nouvelles marques à contacter selon ta spécialité.' },
  { sel: '[data-tour="/reglages"]', title: 'Réglages', text: 'Ton profil, l’envoi des emails, et le bouton pour revoir ce tutoriel quand tu veux.' },
];

export default function Tour() {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const [steps, setSteps] = useState(STEPS);

  const begin = useCallback(() => {
    const ok = STEPS.filter(s => { const el = document.querySelector(s.sel); return el && el.getBoundingClientRect().width > 0; });
    if (!ok.length) return;
    setSteps(ok); setI(0); setOpen(true);
  }, []);

  useEffect(() => {
    let done = true;
    try { done = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!done && path === '/accueil') { const t = setTimeout(begin, 700); return () => clearTimeout(t); }
  }, [path, begin]);

  useEffect(() => {
    const f = () => { if (path !== '/accueil') router.push('/accueil'); setTimeout(begin, path === '/accueil' ? 50 : 900); };
    window.addEventListener('lp-tour-start', f);
    return () => window.removeEventListener('lp-tour-start', f);
  }, [path, router, begin]);

  const measure = useCallback(() => {
    const s = steps[i]; if (!s) return;
    const el = document.querySelector(s.sel); if (!el) return;
    const r = el.getBoundingClientRect();
    setRect({ x: r.left, y: r.top, w: r.width, h: r.height });
  }, [steps, i]);

  useLayoutEffect(() => {
    if (!open) return;
    const s = steps[i]; const el = s && document.querySelector(s.sel);
    if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
    measure();
    const f = () => measure();
    window.addEventListener('resize', f); window.addEventListener('scroll', f, true);
    return () => { window.removeEventListener('resize', f); window.removeEventListener('scroll', f, true); };
  }, [open, i, steps, measure]);

  const close = () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} setOpen(false); };
  useEffect(() => {
    if (!open) return;
    const k = e => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);

  if (!open || !rect) return null;
  const s = steps[i]; const last = i === steps.length - 1;
  const pad = 8, W = 340;
  const vw = window.innerWidth, vh = window.innerHeight;
  const right = rect.x + rect.w + 18 + W < vw;
  let left = right ? rect.x + rect.w + 18 : Math.min(Math.max(12, rect.x), vw - W - 12);
  let top = right ? Math.min(Math.max(12, rect.y), vh - 210) : rect.y + rect.h + 16;
  if (!right && top + 200 > vh) top = Math.max(12, rect.y - 200);

  return (
    <div className="tour" role="dialog" aria-label="Tutoriel">
      <div className="tour-hole" style={{ left: rect.x - pad, top: rect.y - pad, width: rect.w + pad * 2, height: rect.h + pad * 2 }} />
      <div className="tour-card" style={{ left, top, width: W }}>
        <div className="tour-dots">{steps.map((_, k) => <i key={k} className={k === i ? 'on' : k < i ? 'done' : ''} />)}</div>
        <h3>{s.title}</h3>
        <p>{s.text}</p>
        <div className="tour-act">
          <button type="button" className="tour-skip" onClick={close}>Passer</button>
          <span style={{ flex: 1 }} />
          {i > 0 && <button type="button" className="tour-prev" onClick={() => setI(i - 1)}>Précédent</button>}
          <button type="button" className="tour-next" onClick={() => (last ? close() : setI(i + 1))}>{last ? 'Terminer' : 'Suivant'}</button>
        </div>
      </div>
    </div>
  );
}
