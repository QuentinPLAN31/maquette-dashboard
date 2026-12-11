'use client';
import { useEffect, useRef } from 'react';

// Fond animé : étoiles qui montent doucement et scintillent, sur un dégradé bleu qui s'éclaircit vers le bas.
export default function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, stars = [], raf = 0, last = 0;
    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 9000);
      stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.5, v: 0.01 + Math.random() * 0.05, p: Math.random() * 6.28, s: 0.4 + Math.random() * 1.6 }));
    };
    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const fade = Math.max(0, 1 - s.y / (h * 0.82));
        const a = fade * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 700 * s.s + s.p)));
        if (a > 0.02) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill(); }
        if (!reduce) { s.y -= s.v * ((t - last) / 16); if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; } }
      }
      last = t;
    };
    const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
    init(); draw(0);
    if (!reduce) raf = requestAnimationFrame(loop);
    const onResize = () => init();
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) raf = requestAnimationFrame(loop); };
    window.addEventListener('resize', onResize); document.addEventListener('visibilitychange', onVis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
