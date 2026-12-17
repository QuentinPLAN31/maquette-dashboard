'use client';
import { useRef, useState } from 'react';
import Prompter from '@/components/Prompter';
import { useVideo } from '@/lib/videoDb';

// Import de la vidéo filmée pour un clip. Sur téléphone, le bouton ouvre directement la caméra frontale.
export default function ClipVideo({ id, text, title, onImported, onRemoved }) {
  const [pr, setPr] = useState(false);
  const [url, save, remove, err] = useVideo('clip-' + id);
  const input = useRef(null);
  const cam = useRef(null);
  const pick = async f => { if (f) { await save(f); onImported && onImported(); } };
  return (
    <div style={{ marginTop: 8 }}>
      <input ref={input} type="file" accept="video/*" hidden onChange={e => { pick(e.target.files[0]); e.target.value = ''; }} />
      <input ref={cam} type="file" accept="video/*" capture="user" hidden onChange={e => { pick(e.target.files[0]); e.target.value = ''; }} />
      {url ? (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <video src={url} controls playsInline preload="metadata" style={{ width: 90, aspectRatio: '9 / 16', borderRadius: 10, background: '#0b1124', objectFit: 'cover' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="tag">✓ vidéo importée</span>
            <button className="btn sm ghost" onClick={() => input.current.click()}>Remplacer</button>
            <button className="btn sm ghost" onClick={async () => { await remove(); onRemoved && onRemoved(); }}>Retirer</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {text && <button className="btn sm" onClick={() => setPr(true)}>● Filmer avec le prompteur</button>}
          <button className="btn sm ghost" onClick={() => input.current.click()}>Importer ma vidéo</button>
          <button className="btn sm ghost" onClick={() => cam.current.click()}>Caméra du téléphone</button>
        </div>
      )}
      {pr && <Prompter text={text} title={title} onRecorded={f => pick(f)} onClose={() => setPr(false)} />}
      {err && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{err}</div>}
    </div>
  );
}
