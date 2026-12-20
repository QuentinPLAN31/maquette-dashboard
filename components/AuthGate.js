'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useLang } from '@/components/LangProvider';
import { hasAccess } from '@/lib/access';
import Link from 'next/link';

// Protège l'espace : sans session, on renvoie vers la page de connexion.
export default function AuthGate({ children }) {
  const router = useRouter();
  const { lang } = useLang();
  const [ok, setOk] = useState(false);
  const [paid, setPaid] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data.session) setOk(true); else router.replace('/connexion');
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => { if (!session && alive) router.replace('/connexion'); });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [router]);
  const check = async () => { setBusy(true); const a = await hasAccess(); setPaid(a); setBusy(false); return a; };
  useEffect(() => {
    if (!ok) return;
    let alive = true, n = 0, t;
    const loop = async () => {
      const a = await check();
      if (!alive || a) return;
      if (++n < 10) t = setTimeout(loop, 6000);
    };
    loop();
    return () => { alive = false; clearTimeout(t); };
  }, [ok]);
  useEffect(() => {
    if (!ok) return;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      const u = data.session && data.session.user;
      if (u && (u.user_metadata || {}).lang !== lang) sb.auth.updateUser({ data: { lang } }).catch(() => {});
    });
  }, [ok, lang]);
  if (!ok || paid === null) return <div style={{ minHeight: '100vh', background: '#090b12' }} aria-busy="true" />;
  if (!paid) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'linear-gradient(135deg,#1d2fb8,#6a4df0 60%,#ff9a7a)' }}>
        <div style={{ background: '#fff', borderRadius: 28, padding: '36px 30px', maxWidth: 440, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(10,14,60,.35)' }}>
          <h1 style={{ margin: '0 0 10px', fontSize: 26, color: '#14183a' }}>Ton accès n’est pas encore actif</h1>
          <p style={{ margin: '0 0 22px', color: '#4b5170', lineHeight: 1.55 }}>Choisis une offre pour ouvrir ton espace. Si tu viens de payer, patiente quelques secondes puis actualise : la confirmation du paiement peut mettre un instant à arriver.</p>
          <div style={{ display: 'grid', gap: 10 }}>
            <Link className="btn big" href="/onboarding">Choisir mon offre</Link>
            <button type="button" className="btn ghost" onClick={check} disabled={busy}>{busy ? 'Vérification…' : 'J’ai déjà payé : actualiser'}</button>
            <button type="button" onClick={async () => { await supabase().auth.signOut(); router.replace('/connexion'); }} style={{ background: 'none', border: 0, color: '#6b7090', cursor: 'pointer', font: 'inherit', textDecoration: 'underline' }}>Se déconnecter</button>
          </div>
          <p style={{ margin: '18px 0 0', fontSize: 13, color: '#8a8fa8' }}>Tu as payé avec un autre email que celui de ce compte ? Écris-nous : on rattache ton paiement.</p>
        </div>
      </div>
    );
  }
  return children;
}
