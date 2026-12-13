'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WhopCheckoutEmbed } from '@whop/checkout/react';

// Paiement intégré Whop (carte, Apple Pay, Google Pay, etc.) dans une fenêtre sur le site.
// Les données bancaires sont saisies dans le cadre Whop : elles ne passent jamais par ce site.
export default function CheckoutModal({ plan, email, onClose }) {
  const router = useRouter();
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  const price = String(plan.price).replace('.', ',') + ',00 €';
  return (
    <div className="fmodal" role="dialog" aria-modal="true" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="fmodal-in pay">
        <div className="fmodal-h"><b>{plan.name} · {price}</b><button type="button" aria-label="Fermer" onClick={onClose}>×</button></div>
        <div className="fguar">
          <span className="f48">48 h</span>
          <div><b>Satisfait ou remboursé.</b><p>Tu peux te faire rembourser dans les 48 heures qui suivent ton paiement, sans justification. <Link href="/remboursement">Conditions</Link></p></div>
        </div>
        {plan.days > 0 && <p className="fpay-note">Sans engagement · résiliable à tout moment</p>}
        <div className="fpay-embed">
          <WhopCheckoutEmbed
            planId={plan.planId}
            theme="dark"
            locale="fr"
            skipRedirect
            prefill={email ? { email } : undefined}
            themeOptions={{ accentColor: 'blue', backgroundColor: '#0f1116', borderRadius: 14 }}
            onComplete={() => router.push('/merci')}
            fallback={<p className="fnote" style={{ padding: 24 }}>Chargement du paiement sécurisé…</p>}
          />
        </div>
        <p className="fpay-sec">🔒 Paiement sécurisé, encaissé par Whop</p>
        <p className="fpay-fb">Le paiement ne s’affiche pas ? <a href={plan.link} target="_blank" rel="noopener noreferrer">Payer sur la page sécurisée Whop ↗</a></p>
        <p className="fpay-fb sm">Elle s’ouvre dans un autre onglet. Une fois payé, reviens sur celui-ci.</p>
      </div>
    </div>
  );
}
