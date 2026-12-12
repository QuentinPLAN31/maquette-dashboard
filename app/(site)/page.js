'use client';
import Link from 'next/link';
import Phone3D from '@/components/Phone3D';
import Sky from '@/components/Sky';
import { useLang } from '@/components/LangProvider';
import { RATING } from '@/lib/config';
import { DICT } from '@/lib/i18n';

const SEMOJI = ['💻', '💶', '⚡', '📣', '🎨', '💄', '🏃', '👗', '🏠', '🍎', '🎓'];
const STEP_ICONS = [
  <path key="a" d="M4 5h16v11H9l-5 4z" />,
  <g key="b"><path d="M8 6h12M8 12h12M8 18h12" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></g>,
  <g key="c"><rect x="3" y="6" width="13" height="12" rx="3" /><path d="M16 10.500l5-3v9l-5-3" /></g>,
  <path key="d" d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" />,
];
const TP_STAR = 'M12 2.200l2.900 6.500 7.100.7-5.300 4.800 1.500 7L12 17.500 5.800 21.200l1.500-7L2 9.400l7.100-.7z';

export default function Landing() {
  const { t } = useLang();
  return (
    <>
      <section className="hero2">
        <Sky />
        <div className="blob b1" /><div className="blob b2" />
        <div className="hero2-in">
          <span className="tagline">{t.tag}</span>
          <h1>{t.h1a} <em>{t.h1b}</em></h1>
          <p className="sub">{t.sub}</p>
          <Link href="/onboarding" className="btn big white">{t.main}</Link>
          {RATING ? (
            <div className="rating">
              <span className="stars">{[0, 1, 2, 3, 4].map(i => { const f = Math.max(0, Math.min(1, parseFloat(RATING.score) - i)); return <b key={i} style={{ background: `linear-gradient(90deg, #00b67a ${f * 100}%, #dcdce6 ${f * 100}%)` }}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d={TP_STAR} /></svg></b>; })}</span>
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
          <Phone3D />
        </div>
      </section>

      <section className="how">
        <div className="s-in">
          <h2>{(t.stepsT || DICT.fr.stepsT)}</h2>
          <p className="how-sub">{t.stepsSub || DICT.fr.stepsSub}</p>
          <div className="how-grid">
            {(t.steps || DICT.fr.steps).map(([h, p], i) => (
              <div className="how-card" key={h}>
                <span className="how-n">{i + 1}</span>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{STEP_ICONS[i]}</svg>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tools">
        <div className="s-in"><h2>{t.sectorsT || DICT.fr.sectorsT}</h2></div>
        <div className="marquee">
          <div className="track">
            {[...(t.sectors || DICT.fr.sectors), ...(t.sectors || DICT.fr.sectors)].map((c, i) => <span key={i} className="pill">{SEMOJI[i % SEMOJI.length]} {c}</span>)}
          </div>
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
    </>
  );
}
