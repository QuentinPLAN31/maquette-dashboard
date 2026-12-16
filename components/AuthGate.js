'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

// Protège l'espace : sans session, on renvoie vers la page de connexion.
export default function AuthGate({ children }) {
  const router = useRouter();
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
  if (!ok) return <div style={{ minHeight: '100vh', background: '#090b12' }} aria-busy="true" />;
  return children;
}
