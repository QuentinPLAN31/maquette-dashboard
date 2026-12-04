'use client';
import { useEffect, useRef, useState } from 'react';

// Prompteur plein écran : le texte défile tout seul, à la vitesse choisie.
export default function Prompter({ text, title, onClose }) {
  const ref = useRef(null);
  const [speed, setSpeed] = useState(2);
  const [run, setRun] = useState(true);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => { if (ref.current) ref.current.scrollTop += speed; }, 30);
    return () => clearInterval(t);
  }, [run, speed]);
  return (
    <div className="overlay">
      <div className="bar2">
        <b style={{ flex: 1 }}>{title}</b>
        <label style={{ margin: 0, color: '#9fb0e0', display: 'flex', gap: 8, alignItems: 'center' }}>Vitesse <input type="range" min="0.5" max="6" step="0.5" value={speed} onChange={e => setSpeed(+e.target.value)} style={{ width: 120, padding: 0 }} /></label>
        <button className="btn sm" onClick={() => setRun(!run)}>{run ? 'Pause' : 'Reprendre'}</button>
        <button className="btn sm coral" onClick={() => { if (ref.current) ref.current.scrollTop = 0; }}>Début</button>
        <button className="btn sm ghost" style={{ color: '#fff', borderColor: '#2b3a6e' }} onClick={onClose}>Fermer</button>
      </div>
      <div className="prompter" ref={ref}>{text}</div>
    </div>
  );
}
