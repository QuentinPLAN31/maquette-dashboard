'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, authError } from '@/lib/supabase';

export default function AccountForm() {
  const router = useRouter();
  const [first, setFirst] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem('lp-flow') || '{}');
      if (d.first) setFirst(d.first);
      if (d.email) setEmail(d.email);
    } catch (e) {}
    supabase().auth.getSession().then(({ data }) => { if (data.session) router.replace('/accueil'); });
  }, [router]);

  const submit = async e => {
    e.preventDefault();
    setErr(''); setInfo('');
    if (pw.length < 8) { setErr('Le mot de passe doit faire au moins 8 caractères.'); return; }
    setBusy(true);
    const { data, error } = await supabase().auth.signUp({ email: email.trim(), password: pw, options: { emailRedirectTo: window.location.origin + '/accueil', data: { first_name: first.trim() } } });
    setBusy(false);
    if (error) { setErr(authError(error)); return; }
    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) { setErr('Un compte existe déjà avec cet email. Connecte-toi.'); return; }
    if (data && data.session) { router.replace('/accueil'); return; }
    setInfo('Compte créé. Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.');
  };

  const google = async () => {
    setErr('');
    const { error } = await supabase().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/accueil' } });
    if (error) setErr('La connexion Google n’est pas encore activée. Utilise l’email et le mot de passe.');
  };

  return (
    <form onSubmit={submit} style={{ textAlign: 'left', maxWidth: 380, margin: '22px auto 0' }}>
      <div className="auth-card" style={{ padding: 0, border: 0, boxShadow: 'none', background: 'none' }}>
        <button type="button" className="btn big full ghost" onClick={google} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
          Continuer avec Google
        </button>
        <div className="auth-or"><span>ou</span></div>
        <label>Ton prénom<input value={first} onChange={e => setFirst(e.target.value)} autoComplete="given-name" required /></label>
        <label>Ton email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
        <label>Choisis un mot de passe<input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" minLength={8} placeholder="8 caractères minimum" required /></label>
        <button className="btn big full" type="submit" disabled={busy}>{busy ? 'Création…' : 'Créer mon accès'}</button>
        {err && <p className="auth-note" role="alert">{err}</p>}
        {info && <p className="auth-note" role="status">{info}</p>}
        <p style={{ marginTop: 14, fontSize: 14, textAlign: 'center' }}>Déjà un compte ? <Link href="/connexion" style={{ fontWeight: 700, color: 'var(--accent)' }}>Se connecter</Link></p>
      </div>
    </form>
  );
}
