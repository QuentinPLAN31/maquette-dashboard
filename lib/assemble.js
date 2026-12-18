// Assemble plusieurs clips en une seule vidéo, directement dans le navigateur (rien n'est envoyé sur un serveur).
// La vidéo est relue puis réenregistrée : le montage dure donc aussi longtemps que la vidéo finale.
const wrap = (ctx, text, max) => {
  const words = text.split(/\s+/); const lines = []; let cur = '';
  words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur);
  return lines;
};

export function pickType() {
  const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  return (window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported(t))) || '';
}

export async function assemble({ parts, captions, onProgress }) {
  if (!window.MediaRecorder) throw new Error('Ce navigateur ne sait pas assembler les vidéos. Utilise Chrome ou Safari récent.');
  const AC = window.AudioContext || window.webkitAudioContext;
  const actx = new AC(); if (actx.state === 'suspended') await actx.resume();
  const dest = actx.createMediaStreamDestination();
  const urls = parts.map(p => URL.createObjectURL(p.blob));
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  const els = urls.map(u => { const v = document.createElement('video'); v.src = u; v.playsInline = true; v.preload = 'auto'; return v; });
  try {
    await Promise.all(els.map(v => new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('Un des clips n’a pas pu être lu.')); })));
    const W = els[0].videoWidth || 720, H = els[0].videoHeight || 1280;
    canvas.width = W; canvas.height = H;
    const mime = pickType();
    const stream = canvas.captureStream(30);
    dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(res => { rec.onstop = res; });
    const total = els.reduce((s, v) => s + (v.duration || 0), 0) || 1;
    let before = 0;
    rec.start(500);
    for (let i = 0; i < els.length; i++) {
      const v = els[i], text = parts[i].text || '';
      actx.createMediaElementSource(v).connect(dest);
      let raf = 0;
      const draw = () => {
        const vw = v.videoWidth || W, vh = v.videoHeight || H;
        const k = Math.max(W / vw, H / vh);
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
        c.drawImage(v, (W - vw * k) / 2, (H - vh * k) / 2, vw * k, vh * k);
        if (captions && text) {
          const fs = Math.round(W * 0.055);
          c.font = '800 ' + fs + 'px system-ui, -apple-system, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          const lines = wrap(c, text, W * 0.86).slice(0, 4);
          const top = H * 0.72 - (lines.length * fs * 1.25) / 2;
          lines.forEach((l, j) => {
            const y = top + j * fs * 1.25;
            c.lineWidth = fs * 0.22; c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineJoin = 'round'; c.strokeText(l, W / 2, y);
            c.fillStyle = '#ffe14d'; c.fillText(l, W / 2, y);
          });
        }
        onProgress && onProgress(Math.min(1, (before + v.currentTime) / total));
        raf = requestAnimationFrame(draw);
      };
      await new Promise((res, rej) => { v.onended = res; v.onerror = () => rej(new Error('Lecture interrompue.')); v.play().then(draw).catch(rej); });
      cancelAnimationFrame(raf);
      before += v.duration || 0;
    }
    rec.stop(); await done;
    const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
    return new Blob(chunks, { type });
  } finally {
    urls.forEach(u => URL.revokeObjectURL(u));
    try { actx.close(); } catch (e) {}
  }
}

export function download(blob, name) {
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.' + ext;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
