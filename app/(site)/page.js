'use client';
import Link from 'next/link';
import Phone3D from '@/components/Phone3D';
import Sky from '@/components/Sky';
import { useLang } from '@/components/LangProvider';
import { RATING } from '@/lib/config';
import { DICT } from '@/lib/i18n';
import { TESTIMONIALS } from '@/lib/testimonials';
import { USERS_COUNT } from '@/lib/config';
import { LOGOS } from '@/lib/logos';
import { useEffect, useRef, useState } from 'react';

const SEMOJI = ['💻', '💶', '⚡', '📣', '🎨', '💄', '🏃', '👗', '🏠', '🍎', '🎓'];
const STEP_ICONS = [
  <path key="a" d="M4 5h16v11H9l-5 4z" />,
  <g key="b"><path d="M8 6h12M8 12h12M8 18h12" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></g>,
  <g key="c"><rect x="3" y="6" width="13" height="12" rx="3" /><path d="M16 10.500l5-3v9l-5-3" /></g>,
  <path key="d" d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" />,
];
const TP_BODY = 'M12 2.100L14.880 8.640 21.990 9.350 16.660 14.100 12 17.500 7.340 14.100 2.010 9.350 9.120 8.640z';
const TP_ARM = 'M16.660 14.100L18.190 21.100 12 17.500z';

function MobileFit({ children }) {
  const ref = useRef(null);
  const [sc, setSc] = useState(null);
  useEffect(() => {
    const fit = () => {
      if (!ref.current) return;
      if (window.innerWidth >= 860) { setSc(null); return; }
      const top = ref.current.getBoundingClientRect().top + window.scrollY;
      setSc(window.innerWidth <= 700 ? 0.7 : 0.8);
    };
    fit();
    window.addEventListener('resize', fit);
    const id = setTimeout(fit, 350);
    return () => { window.removeEventListener('resize', fit); clearTimeout(id); };
  }, []);
  if (sc === null) return <div ref={ref}>{children}</div>;
  return <div ref={ref} className="mfit" style={{ height: 640 * sc }}><div style={{ transform: `scale(${sc})`, transformOrigin: 'top center' }}>{children}</div></div>;
}

function FitPhone() {
  const ref = useRef(null);
  const [sc, setSc] = useState(1);
  useEffect(() => {
    const fit = () => {
      if (!ref.current) return;
      if (window.innerWidth < 860) { setSc(1); return; }
      const top = ref.current.getBoundingClientRect().top + window.scrollY;
      setSc(Math.max(0.46, Math.min(1, (window.innerHeight - top - 8) / 640)));
    };
    fit();
    window.addEventListener('resize', fit);
    const id = setTimeout(fit, 300);
    return () => { window.removeEventListener('resize', fit); clearTimeout(id); };
  }, []);
  return <div ref={ref} className="p3-fit" style={{ height: 640 * sc }}><div style={{ transform: `scale(${sc})`, transformOrigin: 'top center' }}><Phone3D /></div></div>;
}

const MIN_CONTRACTS = 10;
const AVG_T = {
  fr: ['paiement moyen par vidéo', n => `Calculé sur ${n} contrats « par vidéo » enregistrés par les créateurs LookPay. Moyenne indicative, pas une garantie de revenus.`, 'fr-FR'],
  en: ['average payment per video', n => `Based on ${n} per-video contracts recorded by LookPay creators. Indicative average, not an income guarantee.`, 'en-GB'],
  de: ['durchschnittliche Zahlung pro Video', n => `Berechnet aus ${n} Verträgen „pro Video“, die LookPay-Creator erfasst haben. Richtwert, keine Einkommensgarantie.`, 'de-DE'],
  es: ['pago medio por vídeo', n => `Calculado sobre ${n} contratos «por vídeo» registrados por creadores de LookPay. Media orientativa, no una garantía de ingresos.`, 'es-ES'],
  it: ['pagamento medio per video', n => `Calcolato su ${n} contratti «per video» registrati dai creator LookPay. Media indicativa, non una garanzia di guadagno.`, 'it-IT'],
};
function AvgPerVideo() {
  const { lang } = useLang();
  const L = AVG_T[lang] || AVG_T.fr;
  const [d, setD] = useState(null);
  useEffect(() => { fetch('/api/stats/public').then(r => r.json()).then(setD).catch(() => {}); }, []);
  if (!d || d.n < MIN_CONTRACTS) return null;
  return (
    <div className="avgv">
      <b>{d.avg.toLocaleString(L[2])} €</b>
      <span>{L[0]}</span>
      <small>{L[1](d.n.toLocaleString(L[2]))}</small>
    </div>
  );
}

export default function Landing() {
  const { t, lang } = useLang();
  return (
    <>
      <section className="hero2">
        <Sky />
        <div className="blob b1" /><div className="blob b2" />
        <div className="hero2-in hero-split">
          <div className="hero-text">
          <span className="tagline">{t.tag}</span>
          <h1>{t.h1a}<br /><em>{t.h1b}</em></h1>
          <p className="sub">{t.sub}</p>
          <div className="cta-row">
            <Link href="/onboarding" className="btn big white">{t.main}</Link>
          </div>
          {RATING ? (
            <div className="rating">
              <span className="tpimg"><img src="/trustpilot-stars.png" alt="" className="tpfull" /></span>
              <span className="score">{RATING.score}/5</span>
              {(RATING.count || RATING.source) && <em className="sep dark" />}
              {(RATING.count || RATING.source) && (
                <span className="rlab">
                  {RATING.verified && <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 1.800l2.500 1.700 3-.1 1.200 2.800 2.600 1.600-.6 3 1.100 2.800-2.100 2.200-.5 3-3 .8-2.100 2.200L12 20.500l-2.700 1.300-2.100-2.200-3-.8-.5-3-2.100-2.200 1.100-2.800-.6-3 2.600-1.600L6.500 3.400l3 .1z" /><path d="M8 12.200l2.800 2.800 5.200-5.600" fill="none" stroke="#2a48dc" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  {RATING.verified ? t.verified.replace('{s}', RATING.source) : t.reviews.replace('{n}', RATING.count).replace('{s}', RATING.source)}
                </span>
              )}
            </div>
          ) : (
          <div className="trust">
            {t.trust.map((x, i) => (
              <span key={x}>{i > 0 && <em className="sep" />}<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2.5l2.4 1.6 2.9-.1 1.2 2.6 2.4 1.6-.5 2.9 1 2.7-1.9 2.2-.5 2.9-2.8.8-2 2.1-2.6-1.3-2.6 1.3-2-2.1-2.8-.8-.5-2.9L2.700 12.700l1-2.700-.5-2.900 2.400-1.600L6.800 3.500l2.900.1z" transform="translate(0 .5) scale(.96)"/><path d="M8.300 12.200l2.600 2.600 4.900-5"/></svg>{x}</span>
            ))}
          </div>
          )}
          </div>
          <div className="hero-ph"><MobileFit><Phone3D /></MobileFit></div>
        </div>
      </section>

      <section className="refs">
        <div className="s-in">
          <h2>{t.refsT || DICT.fr.refsT}</h2>
          <AvgPerVideo />
          <div className="marquee"><div className="marquee-track">{[0, 1, 2, 3].map(k => LOGOS.brands.map(l => <span key={k + l.title} className="refs-item" aria-hidden={k > 0}>{l.img ? <span className="refs-img" role="img" aria-label={l.title} style={{ WebkitMaskImage: `url(${l.img})`, maskImage: `url(${l.img})`, width: Math.round(30 * l.ratio) }} /> : <><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d={l.path} fill="currentColor" /></svg>{l.title}</>}</span>))}</div></div>
        </div>
      </section>

      <section className="how sec-sep">
        <div className="s-in">
          <h2>{(t.stepsT || DICT.fr.stepsT)}</h2>
          <p className="how-sub">{t.stepsSub || DICT.fr.stepsSub}</p>
          <ol className="how-line">
            {(t.steps || DICT.fr.steps).map(([h, p], i) => (
              <li key={h}>
                <span className="how-dot">{i + 1}</span>
                <div><h3>{h}</h3><p>{p}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="questions" className="block alt">
        <div className="s-in faq-grid">
          <div className="faq-side">
            <span className="faq-k">FAQ</span>
            <h2>{t.faqT}</h2>
            <p>{t.faqSub || DICT.fr.faqSub}</p>
            <Link href="/onboarding" className="btn big">{t.main}</Link>
          </div>
          <div className="faq-list">
            {t.faq.filter((_, i) => i !== 3).map(([q, a], i) => <details key={q}><summary><em>{i + 1}</em>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      {TESTIMONIALS.length > 0 && (
        <section className="testi sec-sep">
          <div className="s-in">
            {(USERS_COUNT || TESTIMONIALS.some(x => !x.example)) && (
              <div className="proof proof-lt">
                {TESTIMONIALS.some(x => !x.example) && <span className="proof-av">{TESTIMONIALS.filter(x => !x.example).slice(0, 5).map(x => x.photo ? <img key={x.name} src={x.photo} alt="" /> : <b key={x.name}>{x.name[0]}</b>)}</span>}
                {USERS_COUNT && <span className="proof-t">{(t.proof || DICT.fr.proof).replace('{n}', USERS_COUNT)}</span>}
              </div>
            )}
            <h2>{t.testiT || DICT.fr.testiT}</h2>
            <div className="testi-grid">
              {TESTIMONIALS.map(x => (
                <figure key={x.name} className="testi-card">
                  {x.photo ? <img src={x.photo} alt="" /> : <b>{x.name[0]}</b>}
                  <blockquote>{lang === 'fr' || !lang ? '« ' : '“'}{(x.tr && x.tr[lang]) || x.text}{lang === 'fr' || !lang ? ' »' : '”'}</blockquote>
                  <figcaption>{x.name}{x.example && process.env.NODE_ENV === 'production' && <em className="ex-tag">Exemple</em>} <span className="tpmini"><img src="/trustpilot-stars.png" alt="" style={{ clipPath: `inset(0 ${100 - ((x.stars || 5) / 5) * 100}% 0 0)` }} /></span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
