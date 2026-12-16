'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLang } from '@/components/LangProvider';
import { supabase, authError } from '@/lib/supabase';

export default function Connexion() {
  const { t } = useLang();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => { supabase().auth.getSession().then(({ data }) => { if (data.session) router.replace('/accueil'); }); }, [router]);

  const submit = async e => {
    e.preventDefault();
    setErr(''); setInfo(''); setBusy(true);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) { setErr(authError(error)); return; }
    router.replace('/accueil');
  };
  const forgot = async () => {
    setErr(''); setInfo('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr('Entre d’abord ton adresse email ci-dessus.'); return; }
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + '/reinitialiser' });
    if (error) setErr(authError(error)); else setInfo('Si un compte existe avec cet email, tu vas recevoir un lien pour choisir un nouveau mot de passe.');
  };

  const google = async () => {
    setErr('');
    const { error } = await supabase().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/accueil' } });
    if (error) setErr('La connexion Google n’est pas encore activée. Utilise l’email et le mot de passe.');
  };

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>{t.lt}</h1>
        <p className="auth-sub">{t.ls}</p>
        <button type="button" className="btn big full ghost" onClick={google}>Continuer avec Google</button>
        <div className="auth-or"><span>ou</span></div>
        <form onSubmit={submit}>
          <label>{t.email}<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>{t.pw}<input type="password" autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} /></label>
          <button className="btn big full" type="submit" disabled={busy}>{busy ? 'Connexion…' : t.login}</button>
        </form>
        <p style={{ margin: '12px 0 0', fontSize: 14 }}><button type="button" onClick={forgot} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>Mot de passe oublié ?</button></p>
        {err && <p className="auth-note" role="alert">{err}</p>}
        {info && <p className="auth-note" role="status">{info}</p>}
        <div className="auth-no">
          <span>Tu as déjà payé ?</span> <Link href="/creer-compte">Crée ton mot de passe →</Link>
          <div style={{ marginTop: 10 }}><span>Pas encore de plan ?</span> <Link href="/onboarding">{t.mk} →</Link></div>
        </div>
      </div>
    </main>
  );
}
