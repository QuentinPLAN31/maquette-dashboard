'use client';
import { useEffect, useRef } from 'react';

const T = 30;
const slices = Array.from({ length: T }, (_, i) => i);
const N = [
  { s: 0.8, bc: '#34c759', bi: '✓', nm: 'Glowbar', su: 'Proposition acceptée', bo: 'Ils sont partants pour une vidéo test.', add: 0, v: 0, d: 0 },
  { s: 3.5, bc: '#af52de', bi: '✎', nm: 'Klaro', su: 'Nouveau contrat', bo: '30 € par vidéo, 20 vidéos au programme.', add: 0, v: 120000, d: 1 },
  { s: 6.2, bc: '#34c759', bi: '€', nm: 'Nomad Shoes', su: 'Paiement reçu', bo: 'Vous a payé 1 250 €.', add: 1250, v: 210000, d: 1 },
  { s: 8.9, bc: '#34c759', bi: '€', nm: 'Taskwave', su: 'Paiement reçu', bo: 'Vous a payé 2 800 €.', add: 2800, v: 480000, d: 2 },
  { s: 11.6, bc: '#af52de', bi: '✎', nm: 'Fitnook', su: 'Nouveau contrat', bo: '600 € par mois, 6 mois renouvelables.', add: 0, v: 640000, d: 3 },
  { s: 14.3, bc: '#34c759', bi: '€', nm: 'Carafe', su: 'Paiement reçu', bo: 'Vous a payé 3 400 €.', add: 3400, v: 1100000, d: 3 },
  { s: 17.0, bc: '#34c759', bi: '✓', nm: 'Mintly', su: 'Proposition acceptée', bo: 'Ils veulent 5 vidéos pour commencer.', add: 0, v: 1100000, d: 3 },
  { s: 19.7, bc: '#34c759', bi: '€', nm: 'Pixelio', su: 'Paiement reçu', bo: 'Vous a payé 1 900 €.', add: 1900, v: 1450000, d: 4 },
  { s: 22.4, bc: '#af52de', bi: '✎', nm: 'Orbito', su: 'Nouveau contrat', bo: 'Bonus selon les vues, sans plafond.', add: 0, v: 1700000, d: 5 },
  { s: 25.1, bc: '#34c759', bi: '€', nm: 'Brevio', su: 'Paiement reçu', bo: 'Vous a payé 4 200 €.', add: 4200, v: 2300000, d: 5 },
  { s: 27.8, bc: '#34c759', bi: '€', nm: 'Vestra', su: 'Paiement reçu', bo: 'Vous a payé 2 300 €.', add: 2300, v: 2900000, d: 6 },
  { s: 30.5, bc: '#34c759', bi: '€', nm: 'Kodo', su: 'Paiement reçu', bo: 'Vous a payé 3 100 €.', add: 3100, v: 3600000, d: 6 },
];
const LOOP = 38;
const ease = x => 1 - Math.pow(1 - x, 3);
const cl = x => Math.max(0, Math.min(1, x));
const fmt = x => Math.round(x).toLocaleString('fr-FR').replace(/[  ]/g, ' ');

function Button({ side, top, h }) {
  return (
    <div className="p3-bt" style={{ top, height: h, [side]: -5 }}>
      {Array.from({ length: 9 }, (_, i) => <b key={i} style={{ transform: `translateZ(${-4 + i}px)` }} />)}
    </div>
  );
}

export default function Phone3D() {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const notifs = [...el.querySelectorAll('.ls-n')];
    const heights = notifs.map(n => n.offsetHeight);
    const tot = el.querySelector('.ls-tot'), views = el.querySelector('.ls-views'), deals = el.querySelector('.ls-deals');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = t => {
      let total = 0, v = 0, d = 0;
      N.forEach((n, k) => {
        const p = ease(cl((t - n.s) / .55));
        let sh = 0, cnt = 0;
        for (let j = k + 1; j < N.length; j++) { const q = ease(cl((t - N[j].s) / .55)); sh += (heights[j] + 8) * q; cnt += q; }
        const e = notifs[k];
        e.style.transform = `translateY(${330 + sh - (1 - p) * 50}px) scale(${.95 + .05 * p})`;
        e.style.opacity = p * (cnt > 3.2 ? cl(4.2 - cnt) : 1);
        const q = ease(cl((t - n.s - .5) / 2.4));
        total += n.add * q; v += (n.v - (k ? N[k - 1].v : 0)) * q; d += (n.d - (k ? N[k - 1].d : 0)) * q;
      });
      tot.textContent = fmt(total) + ' €';
      views.textContent = v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' M' : fmt(Math.round(v / 1000) * 1000);
      deals.textContent = Math.round(d);
    };
    if (reduce) { draw(30); return; }
    let raf = 0, start = performance.now();
    const loop = now => { draw(((now - start) / 1000) % LOOP); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="p3-scene">
      <div className="p3-float">
        <div className="p3-shadow" />
        <div className="p3-body">
          {slices.map(i => {
            const l = 66 + (1 - Math.abs(i - T / 2) / (T / 2)) * 16;
            return <div key={i} className="p3-slice" style={{ transform: `translateZ(${-T / 2 + i}px)`, background: `hsl(220 7% ${l}%)` }} />;
          })}
          <Button side="right" top={150} h={86} />
          <Button side="right" top={290} h={46} />
          <Button side="left" top={118} h={26} />
          <Button side="left" top={170} h={52} />
          <Button side="left" top={236} h={52} />
          <div className="p3-front" style={{ transform: `translateZ(${T / 2 + 0.5}px)` }}>
            <div className="ls" ref={root}>
              <div className="ls-bg" />
              <div className="ls-date">Ven. 11 déc.</div>
              <div className="ls-clock">09:41</div>
              {N.map((n, i) => (
                <div className="ls-n" key={i}>
                  <div className="ls-ic">
                    <svg viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#2f55ff" /><path d="M43.5 24A14 14 0 1 0 43.5 40" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><circle cx="47.5" cy="32" r="4.5" fill="#ff6a4d" /></svg>
                    <div className="ls-bd" style={{ background: n.bc }}>{n.bi}</div>
                  </div>
                  <div className="ls-t">
                    <div className="ls-row"><span className="ls-nm">{n.nm}</span><span className="ls-tm">maintenant</span></div>
                    <div className="ls-su">{n.su}</div>
                    <div className="ls-bo">{n.bo}</div>
                  </div>
                </div>
              ))}
              <div className="ls-w">
                <small>Ce mois-ci</small>
                <div className="ls-big ls-tot">0 €</div>
                <div className="ls-st"><span><b className="ls-views">0</b>vues</span><span><b className="ls-deals">0</b>contrats</span></div>
              </div>
              <div className="ls-cap">Exemples de notifications</div>
              <div className="ls-bar" />
            </div>
            <div className="p3-island" />
            <div className="p3-glass" />
          </div>
        </div>
      </div>
    </div>
  );
}
