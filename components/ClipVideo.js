'use client';
import { useRef, useState } from 'react';
import Prompter from '@/components/Prompter';
import { useVideo } from '@/lib/videoDb';

// Un clip se filme avec le prompteur, ou s'importe s'il est déjà filmé.
export default function ClipVideo({ id, text, title, onImported, onRemoved }) {
  const [pr, setPr] = useState(false);
  const [url, save, remove, err] = useVideo('clip-' + id);
  const input = useRef(null);
  const pick = async f => { if (f) { await save(f); onImported && onImported(); } };
  return (
    <div style={{ marginTop: 8 }}>
      <input ref={input} type="file" accept="video/*" hidden onChange={e => { pick(e.target.files[0]); e.target.value = ''; }} />
      {url ? (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <video src={url} controls playsInline preload="metadata" style={{ width: 90, aspectRatio: '9 / 16', borderRadius: 10, background: '#0b1124', objectFit: 'cover' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="ok-tag">✓ Vidéo enregistrée</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {text && <button className="btn sm ghost" onClick={() => setPr(true)}>Refaire</button>}
              <button className="btn sm ghost" onClick={() => input.current.click()}>Remplacer par un fichier</button>
              <button className="btn sm danger" onClick={async () => { await remove(); onRemoved && onRemoved(); }}>Retirer</button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {text && <button className="btn sm" onClick={() => setPr(true)}>● Filmer avec le prompteur</button>}
          <button className="btn sm ghost" onClick={() => input.current.click()}>J’ai déjà filmé : importer le fichier</button>
        </div>
      )}
      {pr && <Prompter text={text} title={title} onRecorded={f => pick(f)} onClose={() => setPr(false)} />}
      {err && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{err}</div>}
    </div>
  );
}
