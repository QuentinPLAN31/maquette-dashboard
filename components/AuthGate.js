'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useLang } from '@/components/LangProvider';

// Protège l'espace : sans session, on renvoie vers la page de connexion.
export default function AuthGate({ children }) {
  const router = useRouter();
  const { lang } = useLang();
  const [ok, setOk] = useState(false);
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
  useEffect(() => {
    if (!ok) return;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      const u = data.session && data.session.user;
      if (u && (u.user_metadata || {}).lang !== lang) sb.auth.updateUser({ data: { lang } }).catch(() => {});
    });
  }, [ok, lang]);
  if (!ok) return <div style={{ minHeight: '100vh', background: '#090b12' }} aria-busy="true" />;
  return children;
}
