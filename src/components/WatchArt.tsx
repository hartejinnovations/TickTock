import type { Product } from '../types';

/** Renders a crisp, scalable illustration of a watch from the product's style attributes. */
export default function WatchArt({ p, size = 260 }: { p: Pick<Product, 'dial' | 'strap' | 'shape' | 'category' | 'id'>; size?: number }) {
  const light = isLight(p.dial);
  const ink = light ? '#1a1a1a' : '#f5f0e6';
  const gold = '#c9a96e';
  const smart = p.category === 'Smart Watches' && p.shape === 'square';
  const gid = `g-${p.id}`;
  return (
    <svg viewBox="0 0 200 260" width={size} height={size * 1.3} role="img" aria-label="Watch illustration" className="watch-art">
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={shade(p.dial, 40)} />
          <stop offset="100%" stopColor={p.dial} />
        </radialGradient>
        <linearGradient id={`${gid}-case`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f3f3" />
          <stop offset="50%" stopColor="#a9a9a9" />
          <stop offset="100%" stopColor="#e6e6e6" />
        </linearGradient>
      </defs>
      <rect x="70" y="0" width="60" height="80" rx="10" fill={p.strap} />
      <rect x="70" y="180" width="60" height="80" rx="10" fill={p.strap} />
      {[18, 36, 54].map((y) => <line key={y} x1="74" x2="126" y1={y} y2={y} stroke="rgba(255,255,255,.08)" />)}
      <rect x="160" y="122" width="12" height="16" rx="3" fill={`url(#${gid}-case)`} />
      {p.shape === 'round' ? (
        <>
          <circle cx="100" cy="130" r="68" fill={`url(#${gid}-case)`} />
          <circle cx="100" cy="130" r="60" fill={`url(#${gid})`} stroke={gold} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <rect x="36" y="66" width="128" height="128" rx="26" fill={`url(#${gid}-case)`} />
          <rect x="44" y="74" width="112" height="112" rx="20" fill={`url(#${gid})`} stroke={smart ? '#222' : gold} strokeWidth="1.5" />
        </>
      )}
      {smart ? (
        <g fill={ink} fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="100" y="124" fontSize="30" fontWeight="300">10:08</text>
          <text x="100" y="142" fontSize="9" fill={gold} letterSpacing="2">THU 18 DEC</text>
          <circle cx="78" cy="162" r="9" fill="none" stroke="#e05b5b" strokeWidth="2.5" />
          <circle cx="100" cy="162" r="9" fill="none" stroke={gold} strokeWidth="2.5" />
          <circle cx="122" cy="162" r="9" fill="none" stroke="#5bb0e0" strokeWidth="2.5" />
        </g>
      ) : (
        <g>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI) / 6;
            const r1 = 50, r2 = i % 3 === 0 ? 40 : 45;
            return <line key={i} x1={100 + r1 * Math.sin(a)} y1={130 - r1 * Math.cos(a)} x2={100 + r2 * Math.sin(a)} y2={130 - r2 * Math.cos(a)} stroke={gold} strokeWidth={i % 3 === 0 ? 3 : 1.5} strokeLinecap="round" />;
          })}
          <text x="100" y="106" textAnchor="middle" fontSize="7" letterSpacing="3" fill={ink} fontFamily="Inter, sans-serif">TICKTOCK</text>
          <line x1="100" y1="130" x2="82" y2="112" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="100" y1="130" x2="128" y2="104" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="100" y1="138" x2="100" y2="88" stroke={gold} strokeWidth="1" />
          <circle cx="100" cy="130" r="3.5" fill={gold} />
        </g>
      )}
    </svg>
  );
}

function isLight(hex: string) {
  const [r, g, b] = rgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}
function rgb(hex: string) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex: string, amt: number) {
  const [r, g, b] = rgb(hex).map((v) => Math.max(0, Math.min(255, v + amt)));
  return `rgb(${r},${g},${b})`;
}
