'use client';
import { useState } from 'react';
import { useStore, resetStore } from '@/lib/useStore';

export default function Reglages() {
  const [p, setP, ready] = useStore('profile', { name: '', city: '', gmail: '' });
  const [msg, setMsg] = useState('');
  return (
    <>
      <h1>Réglages</h1>
      {msg && <div className="msg">{msg}</div>}
      <div className="card">
        <h2>Ton profil</h2>
        <div className="grid2">
          <div><label>Prénom</label><input value={p.name} onChange={e => setP({ ...p, name: e.target.value })} disabled={!ready} /></div>
          <div><label>Ville</label><input value={p.city} onChange={e => setP({ ...p, city: e.target.value })} disabled={!ready} /></div>
        </div>
      </div>
      <div className="card">
        <h2>Envoi des emails</h2>
        <p className="muted" style={{ marginTop: 0 }}>Tes messages partent depuis ta propre adresse Gmail (simulation dans cette maquette).</p>
        <div className="row">
          <div><label>Adresse Gmail</label><input type="email" value={p.gmail} onChange={e => setP({ ...p, gmail: e.target.value })} disabled={!ready} /></div>
          <div className="fit"><button className="btn" onClick={() => setMsg(p.gmail ? 'Connexion simulée : ' + p.gmail : 'Entre une adresse Gmail.')}>Connecter</button></div>
        </div>
      </div>
      <div className="card">
        <h2>Tutoriel</h2>
        <p className="muted" style={{ marginTop: 0 }}>Revois la visite guidée des principales fonctionnalités.</p>
        <button className="btn" onClick={() => window.dispatchEvent(new Event('lp-tour-start'))}>Revoir le tutoriel</button>
      </div>
      <div className="card">
        <h2>Maquette</h2>
        <button className="btn ghost" onClick={() => { resetStore(); window.location.reload(); }}>Réinitialiser les données de test</button>
      </div>
    </>
  );
}
