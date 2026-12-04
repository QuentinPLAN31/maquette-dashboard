'use client';
import { BRANDS, STAGES } from '@/lib/mock';
import { useStore } from '@/lib/useStore';

export default function Pipeline() {
  const [status, setStatus] = useStore('status', {});
  const st = id => status[id] || 'new';
  const move = (id, s) => setStatus(x => ({ ...x, [id]: s }));
  return (
    <>
      <h1>Pipeline</h1>
      <p className="muted">Suis chaque marque, de la première prise de contact au client.</p>
      <div className="board" style={{ marginTop: 16 }}>
        {STAGES.map(([k, l]) => {
          const items = BRANDS.filter(b => st(b.id) === k);
          return (
            <div className="col" key={k}>
              <h3><span>{l}</span><span>{items.length}</span></h3>
              {items.map(b => (
                <div className="item" key={b.id}>
                  <b>{b.name}</b>
                  <small>{b.type} · {b.handle}</small>
                  <select value={k} onChange={e => move(b.id, e.target.value)}>{STAGES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                </div>))}
              {!items.length && <p className="muted" style={{ fontSize: 13 }}>Aucune marque ici.</p>}
            </div>);
        })}
      </div>
    </>
  );
}
