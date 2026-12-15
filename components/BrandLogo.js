import { LOGO } from '@/lib/logoPaths';

export default function BrandLogo({ height = 30, title = 'LookPay' }) {
  const { w, h, ty, look, pay, pill } = LOGO;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} height={height} width={(height * w) / h} role="img" aria-label={title} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="lp-g" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#6d8bff" />
          <stop offset=".55" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#ff9a7a" />
        </linearGradient>
      </defs>
      <g transform={`translate(0,${ty})`}>
        <path d={look} fill="currentColor" />
        <rect className="lp-pill" x={pill.x} y={-ty} width={pill.w} height={pill.h} rx={pill.r} fill="url(#lp-g)" />
        <path d={pay} fill="#0b0d14" />
      </g>
    </svg>
  );
}
