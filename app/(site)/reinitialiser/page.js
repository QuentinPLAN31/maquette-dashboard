'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, authError } from '@/lib/supabase';

export default function Reinitialiser() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    const { data: sub } = sb.auth.onAuthStateChange((ev, session) => { if (session) setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async e => {
    e.preventDefault();
    if (pw.length < 8) { setErr('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    setBusy(true); setErr('');
    const { error } = await supabase().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) { setErr(authError(error)); return; }
    router.replace('/accueil');
  };

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>Nouveau mot de passe</h1>
        {!ready ? <p className="auth-sub">Ouvre le lien reçu par email pour choisir un nouveau mot de passe.</p> : (
          <form onSubmit={submit}>
            <label>Nouveau mot de passe<input type="password" autoComplete="new-password" minLength={8} required value={pw} onChange={e => setPw(e.target.value)} /></label>
            <button className="btn big full" type="submit" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
          </form>
        )}
        {err && <p className="auth-note" role="alert">{err}</p>}
      </div>
    </main>
  );
}
