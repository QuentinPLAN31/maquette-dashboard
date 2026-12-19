'use client';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/useStore';
import { loadFace, makeRenderer } from '@/lib/faceFx';

// Prompteur + caméra : le texte défile par-dessus l'image de la caméra, on enregistre directement la vidéo.
export default function Prompter({ text, title, onClose, onRecorded }) {
  const box = useRef(null);
  const vid = useRef(null);
  const stream = useRef(null);
  const rec = useRef(null);
  const chunks = useRef([]);
  const [speed, setSpeed] = useState(0.6);
  const [size, setSize] = useState(34);
  const [scroll, setScroll] = useState(false);
  const [state, setState] = useState('init');
  const [count, setCount] = useState(0);
  const [err, setErr] = useState('');
  const [secs, setSecs] = useState(0);
  const cvs = useRef(null);
  const lmk = useRef(null);
  const [mode, setMode] = useStore('faceMode', 'none');
  const [fxState, setFxState] = useState('');

  // Mode discret : on dessine la caméra sur un canvas en remplaçant le visage.
  useEffect(() => {
    if (mode === 'none' || state === 'init' || state === 'error') { setFxState(''); return; }
    let dead = false, raf = 0;
    setFxState('load');
    loadFace().then(l => {
      if (dead) return;
      lmk.current = l; setFxState('ok');
      const draw = makeRenderer(cvs.current);
      let errs = 0, shown = false;
      const loop = () => {
        if (dead) return;
        if (vid.current && vid.current.readyState >= 2) {
          try { draw(vid.current, mode, lmk.current); if (!shown) { shown = true; setFxState('live'); } }
          catch (e) { if (++errs > 5) { setFxState('fail'); return; } }
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
    }).catch(() => { if (!dead) setFxState('fail'); });
    return () => { dead = true; cancelAnimationFrame(raf); };
  }, [mode, state === 'init' || state === 'error']); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true });
        if (dead) { s.getTracks().forEach(t => t.stop()); return; }
        stream.current = s;
        if (vid.current) { vid.current.srcObject = s; vid.current.play().catch(() => {}); }
        setState('ready');
      } catch (e) {
        setErr(e && e.message === 'nocam' ? 'Ce navigateur ne permet pas d’accéder à la caméra (ou la page n’est pas en https).' : 'Accès à la caméra ou au micro refusé. Autorise-les dans le navigateur, puis réessaie.');
        setState('error');
      }
    })();
    return () => { dead = true; if (stream.current) stream.current.getTracks().forEach(t => t.stop()); };
  }, []);

  useEffect(() => {
    if (!scroll) return;
    let raf, last = 0, pos = box.current ? box.current.scrollTop : 0;
    const loop = ts => {
      if (!last) last = ts;
      const dt = Math.min(64, ts - last); last = ts;
      const el = box.current;
      if (el) { pos += speed * 55 * dt / 1000; el.scrollTop = pos; if (el.scrollTop < pos - 2) pos = el.scrollTop; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [scroll, speed]);

  useEffect(() => {
    if (state !== 'rec') return;
    const t = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  const startRec = () => {
    const types = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    const mime = (window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported(t))) || '';
    try {
      chunks.current = [];
      let src = stream.current;
      if (mode !== 'none' && fxState === 'live' && cvs.current) {
        src = cvs.current.captureStream(30);
        stream.current.getAudioTracks().forEach(t => src.addTrack(t));
      }
      rec.current = new MediaRecorder(src, mime ? { mimeType: mime } : undefined);
      rec.current.ondataavailable = e => { if (e.data && e.data.size) chunks.current.push(e.data); };
      rec.current.onstop = () => {
        const type = (rec.current && rec.current.mimeType) || mime || 'video/webm';
        const blob = new Blob(chunks.current, { type });
        if (onRecorded) onRecorded(new File([blob], 'clip.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type }));
        setState('done');
      };
      rec.current.start(500);
      setSecs(0); setState('rec'); setScroll(true);
    } catch (e) { setErr('L’enregistrement n’est pas disponible sur ce navigateur. Importe plutôt une vidéo déjà filmée.'); setState('error'); }
  };
  const go = () => {
    if (box.current) box.current.scrollTop = 0;
    setState('count'); setCount(3);
    let n = 3;
    const t = setInterval(() => { n -= 1; setCount(n); if (n <= 0) { clearInterval(t); startRec(); } }, 1000);
  };
  const stop = () => { setScroll(false); if (rec.current && rec.current.state !== 'inactive') rec.current.stop(); };
  const close = () => { if (rec.current && rec.current.state === 'recording') { rec.current.onstop = null; rec.current.stop(); } onClose(); };
  const mm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');

  return (
    <div className="overlay cam">
      <video ref={vid} muted playsInline autoPlay className="cam-v" onLoadedMetadata={e => e.currentTarget.play().catch(() => {})} />
      <canvas ref={cvs} className="cam-v" style={{ display: mode !== 'none' && fxState === 'live' ? 'block' : 'none' }} />
      <div className="cam-txt" ref={box} style={{ fontSize: size }}><span>{text}</span></div>
      {state === 'count' && <div className="cam-count">{count || ''}</div>}
      <div className="cam-bottom">
      <div className="bar2 cam-ctl">
        <b style={{ flex: 1 }}>{title}</b>
        {state === 'rec' && <span className="cam-rec">● {mm(secs)}</span>}
        <label style={{ margin: 0, color: '#dbe3ff', display: 'flex', gap: 8, alignItems: 'center' }}>Visage
          <select value={mode} disabled={state === 'rec' || state === 'count'} onChange={e => setMode(e.target.value)} style={{ width: 150, padding: '5px 8px', background: 'rgba(0,0,0,.5)', color: '#fff', border: '1px solid rgba(255,255,255,.35)' }}>
            <option value="none">Normal</option><option value="mask">Avatar</option><option value="blur">Visage flouté</option><option value="pixel">Visage pixélisé</option>
          </select></label>
        <label style={{ margin: 0, color: '#dbe3ff', display: 'flex', gap: 8, alignItems: 'center' }}>Vitesse <input type="range" min="0.2" max="3" step="0.1" value={speed} onChange={e => setSpeed(+e.target.value)} style={{ width: 90, padding: 0 }} /></label>
        <label style={{ margin: 0, color: '#dbe3ff', display: 'flex', gap: 8, alignItems: 'center' }}>Taille <input type="range" min="22" max="56" step="2" value={size} onChange={e => setSize(+e.target.value)} style={{ width: 80, padding: 0 }} /></label>
        <button className="btn sm" style={{ background: 'rgba(0,0,0,.55)', color: '#fff', border: '1px solid rgba(255,255,255,.4)', boxShadow: 'none' }} onClick={close}>Fermer</button>
      </div>
      <div className="cam-foot">
        {state === 'init' && <span>Autorise la caméra et le micro…</span>}
        {state === 'error' && <span className="cam-err">{err}</span>}
        {mode !== 'none' && fxState === 'load' && <span>Chargement du mode discret…</span>}
        {mode !== 'none' && fxState === 'fail' && <span className="cam-err">Le mode discret n’a pas pu se charger (connexion ?). Repasse en « Normal » ou réessaie.</span>}
        {state === 'ready' && (mode === 'none' || fxState === 'live') && <button className="btn big coral" onClick={go}>● Lancer l’enregistrement</button>}
        {state === 'rec' && <button className="btn big" onClick={stop}>■ Terminer</button>}
        {state === 'done' && <><span>✓ Vidéo enregistrée dans ce clip.</span><button className="btn" onClick={onClose}>Terminé</button></>}
      </div>
      </div>
    </div>
  );
}