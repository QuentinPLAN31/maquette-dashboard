'use client';
import Link from 'next/link';
import { BRANDS, ACTIVITY } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

export default function Home() {
  const [status] = useStore('status', {});
  const [filmed] = useStore('filmed', {});
  const [onboarded] = useStore('onboarded', false);
  const st = id => status[id] || 'new';
  const contacted = BRANDS.filter(b => st(b.id) !== 'new').length;
  const replied = BRANDS.filter(b => ['replied', 'test', 'client'].includes(st(b.id))).length;
  const clips = Object.values(filmed).filter(Boolean).length;
  const steps = [
    ['Compléter ton profil (questionnaire)', '/onboarding', onboarded],
    ['Contacter tes premières marques', '/marques', contacted > 0],
    ['Tourner tes premiers clips', '/studio', clips > 0],
  ];
  return (
    <>
      <div className="welcome" data-tour="welcome">
        <div>
          <p className="welcome-k">Ton espace</p>
          <h1>Bienvenue</h1>
          <p>Trouve des marques, contacte-les, tourne une fois et laisse l’outil monter toutes les variantes.</p>
        </div>
        <div className="welcome-prog">
          <b>{steps.filter(x => x[2]).length}<small>/{steps.length}</small></b>
          <span>étapes faites</span>
          <div className="bar"><i style={{ width: (steps.filter(x => x[2]).length / steps.length) * 100 + '%' }} /></div>
        </div>
      </div>

      <div className="card" data-tour="steps">
        <h2>Premiers pas</h2>
        {steps.map(([l, h, ok], i) => (
          <div className="check" key={l}>
            <span className={'stepn' + (ok ? ' ok' : '')}>{ok ? '✓' : i + 1}</span>
            <span className={ok ? 'done' : ''} style={{ flex: 1 }}>{l}</span>
            {!ok && <Link href={h} className="btn sm">Commencer</Link>}
          </div>
        ))}
      </div>

      <div className="stats" data-tour="stats">
        <div className="stat"><b>{contacted}</b>Marques contactées</div>
        <div className="stat"><b>{replied}</b>Réponses</div>
        <div className="stat"><b>{clips}</b>Clips filmés</div>
        <div className="stat"><b>{contacted ? Math.round((replied / contacted) * 100) : 0} %</b>Taux de réponse</div>
      </div>

      <div className="card">
        <h2>Activité récente <span className="tag">exemple</span></h2>
        {ACTIVITY.map(([t, m]) => <div className="check" key={m}><span className="muted" style={{ width: 90, flex: 'none', fontSize: 13 }}>{t}</span><span>{m}</span></div>)}
      </div>
    </>
  );
}
