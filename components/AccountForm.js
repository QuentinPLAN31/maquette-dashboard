'use client';
import GoogleG from '@/components/GoogleG';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, authError, googleLogin } from '@/lib/supabase';
import { useLang } from '@/components/LangProvider';

export default function AccountForm() {
  const router = useRouter();
  const { lang } = useLang();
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
    const { data, error } = await supabase().auth.signUp({ email: email.trim(), password: pw, options: { emailRedirectTo: window.location.origin + '/accueil', data: { first_name: first.trim(), lang } } });
    setBusy(false);
    if (error) { setErr(authError(error)); return; }
    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) { setErr('Un compte existe déjà avec cet email. Connecte-toi.'); return; }
    if (data && data.session) { router.replace('/accueil'); return; }
    setInfo('Compte créé. Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.');
  };

  const google = async () => { setErr(''); const m = await googleLogin(); if (m) setErr(m); };

  return (
    <form onSubmit={submit} style={{ textAlign: 'left', maxWidth: 380, margin: '22px auto 0' }}>
      <div className="auth-card" style={{ padding: 0, border: 0, boxShadow: 'none', background: 'none' }}>
        <button type="button" className="btn big full ghost" onClick={google} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <GoogleG />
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
