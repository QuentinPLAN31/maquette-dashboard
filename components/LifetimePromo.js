'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LIFETIME } from '@/lib/config';
import CheckoutModal from '@/components/CheckoutModal';

const DAY = 86400000;
const FIRST = 10 * DAY;      // 1re offre 10 jours après la 1re visite
const WINDOW = DAY;          // l'offre dure 24 h
const CYCLE = 15 * DAY;      // puis revient 2 semaines après la fin

function windowNow(first) {
  const since = Date.now() - first - FIRST;
  if (since < 0) return null;
  const idx = Math.floor(since / CYCLE);
  const start = first + FIRST + idx * CYCLE;
  const end = start + WINDOW;
  return Date.now() < end ? { idx, end } : null;
}
const pad = n => String(n).padStart(2, '0');

export default function LifetimePromo() {
  const path = usePathname();
  const [win, setWin] = useState(null);
  const [left, setLeft] = useState(0);
  const [pay, setPay] = useState(false);
  useEffect(() => {
    try {
      const k = 'mq-first-visit';
      let t = parseInt(localStorage.getItem(k) || '0', 10);
      if (!t) { t = Date.now(); localStorage.setItem(k, String(t)); }
      const w = windowNow(t);
      if (w && localStorage.getItem('mq-promo-closed') !== String(w.idx)) setWin(w);
    } catch (e) {}
  }, []);
  useEffect(() => {
    if (!win) return;
    const tick = () => { const l = win.end - Date.now(); if (l <= 0) setWin(null); else setLeft(l); };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, [win]);
  const close = () => { try { if (win) localStorage.setItem('mq-promo-closed', String(win.idx)); } catch (e) {} setWin(null); };
  if (!win || !path?.startsWith('/accueil')) return null;
  if (pay) return <CheckoutModal plan={{ name: 'À vie, offre -40 %', price: LIFETIME.promo, unit: 'une seule fois', days: 0, planId: LIFETIME.planId, link: LIFETIME.promoLink }} email="" onClose={() => { close(); setPay(false); }} />;
  const h = Math.floor(left / 3600000), m = Math.floor(left / 60000) % 60, s = Math.floor(left / 1000) % 60;
  const pct = Math.round((1 - left / WINDOW) * 100);
  return (
    <div className="lp2" role="dialog" aria-modal="true" aria-labelledby="lp2-t" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="lp2-frame">
        <div className="lp2-card">
          <button type="button" className="lp2-x" aria-label="Fermer" onClick={close}>×</button>
          <span className="lp2-badge">Offre 24 h seulement</span>
          <h2 id="lp2-t">L’accès à vie à <span>-40 %</span></h2>
          <p className="lp2-sub">Un seul paiement, plus jamais d’abonnement.</p>
          <div className="lp2-cd" aria-label={`Il reste ${h} heures ${m} minutes`}>
            <div><b>{pad(h)}</b><small>heures</small></div><i>:</i>
            <div><b>{pad(m)}</b><small>min</small></div><i>:</i>
            <div><b>{pad(s)}</b><small>sec</small></div>
          </div>
          <div className="lp2-bar"><span style={{ width: `${pct}%` }} /></div>
          <div className="lp2-price"><s>{LIFETIME.price} €</s><b>{LIFETIME.promo} €</b></div>
          <ul className="lp2-list">
            <li>Toutes les fonctionnalités, pour toujours</li>
            <li>Toute la banque de marques, sans limite</li>
            <li>Aucun renouvellement</li>
          </ul>
          <button type="button" className="lp2-cta" onClick={() => setPay(true)}>Profiter de l’offre &#8594;</button>
          <p className="lp2-note">Remboursable sous 48 h après paiement, sous conditions. <button type="button" onClick={close}>Non merci</button></p>
        </div>
      </div>
    </div>
  );
}
