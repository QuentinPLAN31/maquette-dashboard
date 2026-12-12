'use client';
import { useEffect, useState } from 'react';
import { LIFETIME } from '@/lib/config';

const DAYS = 10;

export default function LifetimePromo() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      const k = 'mq-first-visit';
      let t = parseInt(localStorage.getItem(k) || '0', 10);
      if (!t) { t = Date.now(); localStorage.setItem(k, String(t)); }
      if (localStorage.getItem('mq-promo-dismissed')) return;
      if (Date.now() - t >= DAYS * 86400000) setShow(true);
    } catch (e) {}
  }, []);
  const close = () => { try { localStorage.setItem('mq-promo-dismissed', '1'); } catch (e) {} setShow(false); };
  if (!show) return null;
  return (
    <div className="fmodal" role="dialog" aria-modal="true" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="fmodal-in" style={{ marginTop: '12vh' }}>
        <div className="fmodal-h"><b>Offre à vie : -40 %</b><button type="button" aria-label="Fermer" onClick={close}>×</button></div>
        <div className="fmodal-card" style={{ margin: 22 }}>
          <p className="fmodal-name">Accès à vie, un seul paiement</p>
          <p className="fmodal-price"><s style={{ color: '#8a91a3', fontSize: 26, marginRight: 10 }}>{LIFETIME.price} €</s>{LIFETIME.promo} €</p>
          <p className="fmodal-unit">au lieu de {LIFETIME.price} €, sans renouvellement</p>
          {LIFETIME.promoLink
            ? <a className="fnext full" href={LIFETIME.promoLink} onClick={close}>Profiter de l’offre</a>
            : <p className="ferr">Lien de paiement de l’offre non configuré (NEXT_PUBLIC_CHECKOUT_LIFE_PROMO).</p>}
          <p className="fnote">Remboursable sous 48 h après paiement. <button type="button" onClick={close} style={{ background: 'none', border: 0, color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}>Non merci</button></p>
        </div>
      </div>
    </div>
  );
}
