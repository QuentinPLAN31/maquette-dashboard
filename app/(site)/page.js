'use client';
import Link from 'next/link';
import Phone3D from '@/components/Phone3D';
import Sky from '@/components/Sky';
import { useLang } from '@/components/LangProvider';
import { RATING } from '@/lib/config';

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
              <span className="stars">{[0, 1, 2, 3, 4].map(i => <b key={i}><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2l3 7 7.500.6-5.700 4.900 1.800 7.300L12 17.800 5.400 21.800l1.800-7.300L1.500 9.600 9 9z" /></svg></b>)}</span>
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

      <section className="tools">
        <div className="s-in"><h2>{t.tools}</h2></div>
        <div className="marquee">
          <div className="track">
            {[...t.chans, ...t.chans].map((c, i) => <span key={i} className="pill"><i />{c}</span>)}
          </div>
        </div>
      </section>

      <section id="questions" className="block alt">
        <div className="s-in narrow">
          <h2>{t.faqT}</h2>
          {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </>
  );
}
