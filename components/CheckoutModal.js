'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { WhopElements, Checkout, CheckoutElement } from '@whop/elements-react';
import { loadWhop } from '@whop/elements';

// Paiement intégré Whop (carte, Apple Pay, Google Pay, etc.) dans une fenêtre sur le site.
// Les données bancaires sont saisies dans le cadre Whop : elles ne passent jamais par ce site.
export const preloadWhop = () => { try { if (typeof window !== 'undefined') loadWhop(); } catch (e) {} };

export default function CheckoutModal({ plan, email, onClose }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [ok, setOk] = useState(false);
  const [shake, setShake] = useState(false);
  const cgvRef = useRef(null);
  useEffect(() => { const t = setTimeout(() => setReady(true), 12000); return () => clearTimeout(t); }, []);
  const elements = useMemo(() => (typeof window !== 'undefined' ? loadWhop() : null), []);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    const b = document.body, h = document.documentElement;
    const y = window.scrollY;
    const prev = { pos: b.style.position, top: b.style.top, w: b.style.width, ov: b.style.overflow, hov: h.style.overflow };
    b.style.position = 'fixed'; b.style.top = '-' + y + 'px'; b.style.width = '100%'; b.style.overflow = 'hidden'; h.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', k);
      b.style.position = prev.pos; b.style.top = prev.top; b.style.width = prev.w; b.style.overflow = prev.ov; h.style.overflow = prev.hov;
      window.scrollTo(0, y);
    };
  }, [onClose]);
  const price = String(plan.price).replace('.', ',') + ',00 €';
  if (!mounted) return null;
  return createPortal(
    <div className="fmodal" role="dialog" aria-modal="true" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="fmodal-in pay">
        <div className="fmodal-h"><b>{plan.name} · {price}</b><button type="button" aria-label="Fermer" onClick={onClose}>×</button></div>
        <div className="fguar">
          <span className="f48">48 h</span>
          <div><b className="fg-sent">Tu appliques la méthode pendant 48 heures, tu ne fais aucune vente, on te rembourse la totalité de ce que tu as payé.</b><p><Link href="/remboursement">Sous conditions</Link></p></div>
        </div>
        {plan.days > 0 && <p className="fpay-note">Sans engagement · résiliable à tout moment</p>}
        <div className="fpay-wrap">
        <div className="fpay-embed" inert={ok ? undefined : ''}>
          {!ready && <div className="fpay-skel" aria-hidden="true"><i /><i /><i /><i /></div>}
          {(
            <WhopElements elements={elements} locale="fr" appearance={{ theme: { appearance: 'dark', accentColor: 'blue' } }}>
              <Checkout plan={plan.planId} returnUrl={typeof window !== 'undefined' ? window.location.origin + '/merci' : undefined} onComplete={() => router.push('/merci')}>
                <CheckoutElement buyerEmail={email || undefined} onReady={() => setReady(true)} />
              </Checkout>
            </WhopElements>
          )}
        </div>
        {!ok && <button type="button" className="fpay-gate" aria-label="Accepte les CGV pour payer" tabIndex={-1} onClick={() => { if (cgvRef.current) cgvRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); setShake(true); setTimeout(() => setShake(false), 700); }} />}
        </div>
        <label ref={cgvRef} className={'fpay-cgv' + (shake ? ' shake' : '')}>
          <input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />
          <span>J’accepte les <Link href="/cgv" target="_blank">CGV</Link>, avec accès immédiat et un droit de rétractation limité à 48 heures.</span>
        </label>
        <p className="fpay-sec">🔒 Paiement sécurisé, encaissé par Whop</p>
        <p className="fpay-fb">Le paiement ne s’affiche pas ? <a href={ok ? plan.link : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!ok}>Payer sur la page sécurisée Whop ↗</a></p>
        <p className="fpay-fb sm">Elle s’ouvre dans un autre onglet. Une fois payé, reviens sur celui-ci.</p>
      </div>
    </div>,
    document.body
  );
}
