'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { WhopElements, Checkout, CheckoutElement, ExpressCheckoutElement } from '@whop/elements-react';
import { loadWhop } from '@whop/elements';

// Paiement intégré Whop (carte, Apple Pay, Google Pay, etc.) dans une fenêtre sur le site.
// Les données bancaires sont saisies dans le cadre Whop : elles ne passent jamais par ce site.
export const preloadWhop = () => { try { if (typeof window !== 'undefined') loadWhop(); } catch (e) {} };

export default function CheckoutModal({ plan, email, onClose }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 12000); return () => clearTimeout(t); }, []);
  const elements = useMemo(() => (typeof window !== 'undefined' ? loadWhop() : null), []);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  const price = String(plan.price).replace('.', ',') + ',00 €';
  if (!mounted) return null;
  return createPortal(
    <div className="fmodal" role="dialog" aria-modal="true" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="fmodal-in pay">
        <div className="fmodal-h"><b>{plan.name} · {price}</b><button type="button" aria-label="Fermer" onClick={onClose}>×</button></div>
        <div className="fguar">
          <span className="f48">48 h</span>
          <div><b>Satisfait ou remboursé.</b><p>Tu peux te faire rembourser dans les 48 heures qui suivent ton paiement, sans justification. <Link href="/remboursement">Conditions</Link></p></div>
        </div>
        {plan.days > 0 && <p className="fpay-note">Sans engagement · résiliable à tout moment</p>}
        <div className="fpay-embed">
          {!ready && <div className="fpay-skel" aria-hidden="true"><i /><i /><i /><i /></div>}
          {(
            <WhopElements elements={elements} locale="fr" appearance={{ theme: { appearance: 'dark', accentColor: 'blue' } }}>
              <Checkout plan={plan.planId} returnUrl={typeof window !== 'undefined' ? window.location.origin + '/merci' : undefined} onComplete={() => router.push('/merci')}>
                <ExpressCheckoutElement wallets={{ payPal: 'never' }} />
              </Checkout>
              <p className="fpay-or">Ou paie par carte</p>
              <Checkout plan={plan.planId} returnUrl={typeof window !== 'undefined' ? window.location.origin + '/merci' : undefined} onComplete={() => router.push('/merci')}>
                <CheckoutElement buyerEmail={email || undefined} onReady={() => setReady(true)} />
              </Checkout>
            </WhopElements>
          )}
        </div>
        <p className="fpay-sec">🔒 Paiement sécurisé, encaissé par Whop</p>
        <p className="fpay-fb">Le paiement ne s’affiche pas ? <a href={plan.link} target="_blank" rel="noopener noreferrer">Payer sur la page sécurisée Whop ↗</a></p>
        <p className="fpay-fb sm">Elle s’ouvre dans un autre onglet. Une fois payé, reviens sur celui-ci.</p>
      </div>
    </div>,
    document.body
  );
}
