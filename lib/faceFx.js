// Mode discret : le visage est remplacé par un effet, calculé sur l'appareil de l'utilisateur (aucun coût serveur).
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const INNER_LIPS = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const OUTER_LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];

let lm = null;
export async function loadFace() {
  if (lm) return lm;
  const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
  const fs = await FilesetResolver.forVisionTasks(WASM);
  const make = delegate => FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: '/models/face_landmarker.task', delegate }, runningMode: 'VIDEO', numFaces: 1 });
  try { lm = await make('GPU'); } catch (e) { lm = await make('CPU'); }
  return lm;
}

const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const small = document.createElement('canvas');
  const sctx = small.getContext('2d');
  const coarse = (video, W, H, div, smooth) => {
    small.width = Math.max(4, Math.round(W / div)); small.height = Math.max(4, Math.round(H / div));
    sctx.drawImage(video, 0, 0, small.width, small.height);
    ctx.imageSmoothingEnabled = smooth;
    ctx.drawImage(small, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
  };
  let lastTs = -1;
  return (video, mode, landmarker) => {
    const W = video.videoWidth, H = video.videoHeight;
    if (!W || !H) return;
    if (canvas.width !== W) { canvas.width = W; canvas.height = H; }
    let face = null;
    if (landmarker) {
      const ts = performance.now();
      if (ts > lastTs) { lastTs = ts; try { const r = landmarker.detectForVideo(video, ts); face = r.faceLandmarks && r.faceLandmarks[0]; } catch (e) {} }
    }
    // Pas de visage détecté : on floute toute l'image, le visage ne doit jamais apparaître.
    if (!face) { coarse(video, W, H, 22, true); return; }
    ctx.drawImage(video, 0, 0, W, H);
    const P = i => [face[i].x * W, face[i].y * H];
    const oval = OVAL.map(P);
    if (mode === 'blur' || mode === 'pixel') {
      ctx.save(); poly(ctx, oval); ctx.clip();
      coarse(video, W, H, mode === 'blur' ? 18 : 26, mode === 'blur');
      ctx.restore();
      return;
    }
    // Avatar : un visage de dessin animé qui suit les expressions.
    const g = ctx.createLinearGradient(0, oval[0][1], W, oval[18][1]);
    g.addColorStop(0, '#6d8bff'); g.addColorStop(.55, '#a78bfa'); g.addColorStop(1, '#ff9a7a');
    ctx.save();
    poly(ctx, oval); ctx.fillStyle = g; ctx.fill();
    const eA = mid(P(33), P(133)), eB = mid(P(362), P(263));
    const d = Math.hypot(eA[0] - eB[0], eA[1] - eB[1]);
    const blink = (Math.abs(face[159].y - face[145].y) + Math.abs(face[386].y - face[374].y)) / 2 * H;
    const open = Math.min(1, blink / (d * 0.12));
    [eA, eB].forEach(e => {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(e[0], e[1], d * 0.2, d * 0.2 * Math.max(0.12, open), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a1850'; ctx.beginPath(); ctx.ellipse(e[0], e[1], d * 0.09, d * 0.09 * Math.max(0.12, open), 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = 'rgba(42,24,80,.85)'; ctx.lineWidth = Math.max(3, d * 0.05); ctx.lineCap = 'round';
    [[P(70), P(105), P(107)], [P(300), P(334), P(336)]].forEach(b => { ctx.beginPath(); ctx.moveTo(...b[0]); ctx.quadraticCurveTo(b[1][0], b[1][1] - d * 0.05, b[2][0], b[2][1]); ctx.stroke(); });
    poly(ctx, OUTER_LIPS.map(P)); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
    poly(ctx, INNER_LIPS.map(P)); ctx.fillStyle = '#2a1850'; ctx.fill();
    ctx.restore();
  };
}
