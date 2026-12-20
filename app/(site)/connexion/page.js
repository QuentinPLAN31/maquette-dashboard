'use client';
import GoogleG from '@/components/GoogleG';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLang } from '@/components/LangProvider';
import { supabase, authError, googleLogin } from '@/lib/supabase';

export default function Connexion() {
  const { t } = useLang();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [mode, setMode] = useState('login');
  const [wait, setWait] = useState(0);
  useEffect(() => { if (wait <= 0) return; const id = setTimeout(() => setWait(w => w - 1), 1000); return () => clearTimeout(id); }, [wait]);

  useEffect(() => { supabase().auth.getSession().then(({ data }) => { if (data.session) router.replace('/accueil'); }); }, [router]);

  const submit = async e => {
    e.preventDefault();
    setErr(''); setInfo(''); setBusy(true);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) { setErr(authError(error)); return; }
    router.replace('/accueil');
  };
  const forgot = async e => {
    e.preventDefault();
    if (busy || wait > 0) return;
    setErr(''); setInfo('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr('Entre une adresse email valide.'); return; }
    setBusy(true);
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + '/reinitialiser' });
    setBusy(false);
    if (error) { setErr(authError(error)); if (/only request this after/i.test(String(error.message))) setWait(60); return; }
    setInfo('Si un compte existe avec cet email, tu vas recevoir un lien pour choisir un nouveau mot de passe. Pense à regarder les spams.');
    setWait(60);
  };
  const toLogin = () => { setMode('login'); setErr(''); setInfo(''); };

  const google = async () => { setErr(''); const m = await googleLogin(); if (m) setErr(m); };

  if (mode === 'forgot') {
    return (
      <main className="auth-wrap">
        <div className="auth-card">
          <h1>Mot de passe oublié</h1>
          <p className="auth-sub">Entre ton adresse email : on t’envoie un lien pour en choisir un nouveau.</p>
          <form onSubmit={forgot}>
            <label>{t.email}<input type="email" autoComplete="email" required autoFocus value={email} onChange={e => setEmail(e.target.value)} /></label>
            <button className="btn big full" type="submit" disabled={busy || wait > 0}>{busy ? 'Envoi…' : wait > 0 ? `Renvoyer dans ${wait} s` : info ? 'Renvoyer le lien' : 'Envoyer le lien'}</button>
          </form>
          {err && <p className="auth-note" role="alert">{err}</p>}
          {info && <p className="auth-note" role="status">{info}</p>}
          <p style={{ margin: '14px 0 0', fontSize: 14 }}><button type="button" onClick={toLogin} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer' }}>← Retour à la connexion</button></p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>{t.lt}</h1>
        <p className="auth-sub">{t.ls}</p>
        <button type="button" className="btn big full ghost" onClick={google} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><GoogleG />Continuer avec Google</button>
        <div className="auth-or"><span>ou</span></div>
        <form onSubmit={submit}>
          <label>{t.email}<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>{t.pw}<input type="password" autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} /></label>
          <button className="btn big full" type="submit" disabled={busy}>{busy ? 'Connexion…' : t.login}</button>
        </form>
        <p style={{ margin: '12px 0 0', fontSize: 14 }}><button type="button" onClick={() => { setMode('forgot'); setErr(''); setInfo(''); }} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>Mot de passe oublié ?</button></p>
        {err && <p className="auth-note" role="alert">{err}</p>}
        <div className="auth-no">
          <span>Tu as déjà payé ?</span> <Link href="/creer-compte">Crée ton mot de passe →</Link>
          <div style={{ marginTop: 10 }}><span>Pas encore de plan ?</span> <Link href="/onboarding">{t.mk} →</Link></div>
        </div>
      </div>
    </main>
  );
}
