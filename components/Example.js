'use client';
import { useState } from 'react';

// Cadre vertical (9:16) avec une vidéo d'exemple. On essaie d'abord la vidéo propre au type de marque
// (ex. saas-hook.mp4), puis la vidéo générique (hook.mp4). Sinon, un cadre vide indique quel fichier déposer.
export default function Example({ file, type, label }) {
  const prefix = type === 'E-com' ? 'ecom-' : 'saas-';
  const sources = [prefix + file, file];
  const [fails, setFails] = useState({ k: '', n: 0 });
  const k = type + file;
  const n = fails.k === k ? fails.n : 0;
  return (
    <div className="phone">
      {n >= sources.length ? (
        <div className="phone-empty">
          <span style={{ fontSize: 30 }}>▶</span>
          <b>{label}</b>
          <small>Ajoute <code>public/examples/{sources[0]}</code></small>
        </div>
      ) : (
        <video key={sources[n]} src={'/examples/' + sources[n]} controls playsInline preload="metadata" onError={() => setFails({ k, n: n + 1 })} />
      )}
    </div>
  );
}
