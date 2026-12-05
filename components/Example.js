'use client';
import { useRef, useState } from 'react';
import { useVideo } from '@/lib/videoDb';

// Cadre vertical (9:16) avec une vidéo d'exemple. Ordre : vidéo importée par toi, puis fichier du type
// de marque (ex. saas-hook.mp4), puis fichier générique (hook.mp4), sinon cadre vide.
export default function Example({ file, type, label }) {
  const prefix = type === 'E-com' ? 'ecom-' : 'saas-';
  const sources = [prefix + file, file];
  const [url, save, remove, err] = useVideo(`ex-${type}-${file}`);
  const [fails, setFails] = useState({ k: '', n: 0 });
  const input = useRef(null);
  const k = type + file;
  const n = fails.k === k ? fails.n : 0;
  const src = url || (n < sources.length ? '/examples/' + sources[n] : null);
  return (
    <div>
      <div className="phone">
        {src ? <video key={src} src={src} controls playsInline preload="metadata" onError={() => !url && setFails({ k, n: n + 1 })} />
          : <div className="phone-empty"><span style={{ fontSize: 30 }}>▶</span><b>{label}</b><small>Importe une vidéo d’exemple</small></div>}
      </div>
      <input ref={input} type="file" accept="video/*" hidden onChange={e => { save(e.target.files[0]); e.target.value = ''; }} />
      <div style={{ display: 'flex', gap: 6, marginTop: 8, justifyContent: 'center' }}>
        <button className="btn sm ghost" onClick={() => input.current.click()}>{url ? 'Remplacer' : 'Importer'}</button>
        {url && <button className="btn sm ghost" onClick={remove}>Retirer</button>}
      </div>
      {err && <div className="muted" style={{ fontSize: 12, color: 'var(--coral, #e5533d)', marginTop: 4, textAlign: 'center' }}>{err}</div>}
    </div>
  );
}
