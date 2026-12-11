const T = 30;
const slices = Array.from({ length: T }, (_, i) => i);

export default function Phone3D() {
  return (
    <div className="p3-scene" aria-hidden="false">
      <div className="p3-float">
        <div className="p3-shadow" />
        <div className="p3-body">
          {slices.map(i => {
            const z = -T / 2 + i;
            const l = 38 + Math.abs(i - T / 2) * 0.9;
            return <div key={i} className="p3-slice" style={{ transform: `translateZ(${z}px)`, background: `hsl(215 6% ${Math.min(l, 58)}%)` }} />;
          })}
          <i className="p3-btn b1" /><i className="p3-btn b2" /><i className="p3-btn b3" /><i className="p3-btn b4" />
          <div className="p3-front" style={{ transform: `translateZ(${T / 2 + 0.5}px)` }}>
            <video className="p3-video" src="/notifs.mp4" poster="/notifs.jpg" autoPlay muted loop playsInline preload="auto" />
            <div className="p3-glass" />
          </div>
        </div>
      </div>
    </div>
  );
}
