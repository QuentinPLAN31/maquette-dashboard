'use client';
import Link from 'next/link';
import { useBrands } from '@/lib/useBrands';
import { useStore } from '@/lib/useStore';
import { JOURNEY, JOURNEY_STEPS } from '@/lib/journey';

export default function Home() {
  const [all] = useBrands();
  const [status] = useStore('status', {});
  const [filmed] = useStore('filmed', {});
  const [mine] = useStore('myThemes', null);
  const [tpl] = useStore('dmTemplate', null);
  const [seen] = useStore('seen', []);
  const [saved] = useStore('saved', []);
  const [info] = useStore('studio', {});
  const [msgsS] = useStore('msgs', {});
  const [profile] = useStore('profile', null);
  const st = id => status[id] || 'new';
  const count = (...k) => all.filter(b => k.includes(st(b.id))).length;
  const contacted = all.filter(b => st(b.id) !== 'new' && st(b.id) !== 'todo').length;
  const replied = count('replied', 'test', 'client');
  const clips = Object.values(filmed).filter(Boolean).length;
  const S = {
    themes: mine !== null, tplEdited: tpl !== null || Object.keys(msgsS).length > 0, seen: seen.length, saved: saved.length, contacted,
    followed: count('followup'), replied, test: count('test'), clients: count('client'),
    briefed: Object.values(info).some(x => x && x.clips && Object.values(x.clips).some(a => a.length)), clips,
  };
  const flags = JOURNEY_STEPS.map(s => !!s.done(S));
  const total = flags.length, doneN = flags.filter(Boolean).length;
  const nextIdx = flags.findIndex(f => !f);
  const next = nextIdx >= 0 ? JOURNEY_STEPS[nextIdx] : null;
  const name = profile && (profile.name || profile.first);
  let k = 0;

  return (
    <>
      <div className="welcome" data-tour="welcome">
        <div>
          <p className="welcome-k">Ton espace</p>
          <h1>{name ? `Bienvenue, ${name}` : 'Bienvenue'}</h1>
          <p>{next ? <>Prochaine étape : <b style={{ color: '#fff' }}>{next.t}</b>.</> : 'Tu as terminé toutes les étapes. Continue sur ta lancée.'}</p>
          {next && <Link href={next.href} className="btn coral" style={{ marginTop: 16 }}>{next.cta} →</Link>}
        </div>
        <div className="welcome-prog">
          <b>{doneN}<small>/{total}</small></b>
          <span>étapes faites</span>
          <div className="bar"><i style={{ width: (doneN / total) * 100 + '%' }} /></div>
        </div>
      </div>

      <div className="stats" data-tour="stats">
        <div className="stat"><b>{contacted}</b>Marques contactées</div>
        <div className="stat"><b>{replied}</b>Réponses</div>
        <div className="stat"><b>{clips}</b>Clips filmés</div>
        <div className="stat"><b>{contacted ? Math.round((replied / contacted) * 100) : 0} %</b>Taux de réponse</div>
      </div>

      <div className="card" data-tour="steps">
        <h2>Ton parcours, étape par étape</h2>
        {JOURNEY.map((ch, ci) => {
          const idxs = ch.steps.map(() => k++);
          const chDone = idxs.filter(i => flags[i]).length;
          return (
            <section className="chap" key={ch.id}>
              <header><span className="chap-n">{ci + 1}</span><h3>{ch.title}</h3><em>{chDone}/{ch.steps.length}</em></header>
              {ch.steps.map((s, j) => {
                const i = idxs[j], ok = flags[i], cur = i === nextIdx;
                return (
                  <div className={'chap-step' + (ok ? ' ok' : '') + (cur ? ' cur' : '')} key={s.t}>
                    <span className={'stepn' + (ok ? ' ok' : '')}>{ok ? '✓' : ''}</span>
                    <div style={{ flex: 1 }}><b className={ok ? 'done' : ''}>{s.t}</b><p>{s.d}</p></div>
                    {!ok && <Link href={s.href} className={'btn sm' + (cur ? '' : ' ghost')}>{s.cta}</Link>}
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
