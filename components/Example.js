'use client';
import { useState } from 'react';

// Cadre vertical (9:16) avec une vidéo d'exemple. Si le fichier n'existe pas encore, un cadre vide indique lequel déposer.
export default function Example({ file, label }) {
  const [missing, setMissing] = useState(false);
  return (
    <div className="phone">
      {missing ? (
        <div className="phone-empty">
          <span style={{ fontSize: 30 }}>▶</span>
          <b>{label}</b>
          <small>Ajoute <code>public/examples/{file}</code></small>
        </div>
      ) : (
        <video src={'/examples/' + file} controls playsInline preload="metadata" onError={() => setMissing(true)} />
      )}
    </div>
  );
}
