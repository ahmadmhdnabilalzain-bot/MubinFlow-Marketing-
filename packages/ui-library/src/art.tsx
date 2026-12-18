// Original generated pictures: lit spheres, rings and a fine grid from
// a seed, in the brand's ink and mark colours on a dark ground, so a
// card or a hero has a picture with depth before a photograph exists.
import { useId } from "react";

type Props = { seed: number; label?: string; ratio?: "wide" | "square" };

const rnd = (seed: number) => {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 374761393) >>> 0;
    return (s % 1000) / 1000;
  };
};

const INK = "var(--mf-ink,#171b22)";
const INK2 = "var(--mf-ink-2,#2b303a)";
const MARK = "var(--mf-accent,#f2c230)";
const PAPER = "var(--mf-paper,#f4f6f8)";

export function MarketingArt({ seed, label, ratio = "wide" }: Props) {
  const r = rnd(seed + 7);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const h = ratio === "wide" ? 180 : 320;
  const big = { x: 60 + Math.round(r() * 200), y: Math.round(h * (0.3
    + r() * 0.3)), s: Math.round(h * (0.28 + r() * 0.12)) };
  const orbs = Array.from({ length: 3 }, () => ({
    x: Math.round(r() * 320), y: Math.round(r() * h),
    s: 18 + Math.round(r() * 42) }));
  const grid = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg className="mf-art" viewBox={`0 0 320 ${h}`} preserveAspectRatio=
      "xMidYMid slice" {...(label ? { role: "img", "aria-label": label }
      : { "aria-hidden": true, focusable: false })}>
      <defs>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" style={{ stopColor: INK2 }} />
          <stop offset="1" style={{ stopColor: INK }} />
        </linearGradient>
        <radialGradient id={`${uid}s`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" style={{ stopColor: PAPER, stopOpacity: 0.95 }} />
          <stop offset="0.22" style={{ stopColor: MARK }} />
          <stop offset="1" style={{ stopColor: MARK, stopOpacity: 0.55 }} />
        </radialGradient>
        <radialGradient id={`${uid}o`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" style={{ stopColor: PAPER, stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: PAPER, stopOpacity: 0.06 }} />
        </radialGradient>
        <radialGradient id={`${uid}h`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: MARK, stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: MARK, stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={`${uid}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: PAPER, stopOpacity: 0.16 }} />
          <stop offset="1" style={{ stopColor: PAPER, stopOpacity: 0 }} />
        </linearGradient>
        <filter id={`${uid}n`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9"
            numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 0"
          />
        </filter>
      </defs>
      <rect width="320" height={h} fill={`url(#${uid}g)`}
        className="mf-art-bg" />
      <g stroke={PAPER} strokeOpacity="0.07" strokeWidth="1">
        {grid.map((i) => <path key={`v${i}`} d={`M${i * 40} 0V${h}`} />)}
        {grid.slice(0, Math.ceil(h / 40) + 1).map((i) => (
          <path key={`h${i}`} d={`M0 ${i * 40}H320`} />))}
      </g>
      <circle cx={big.x} cy={big.y} r={big.s * 1.9}
        fill={`url(#${uid}h)`} />
      {orbs.map((o, i) => (
        <circle key={i} cx={o.x} cy={o.y} r={o.s} fill={`url(#${uid}o)`}
          stroke={PAPER} strokeOpacity="0.14" />
      ))}
      <circle cx={big.x} cy={big.y} r={big.s * 1.35} fill="none"
        stroke={MARK} strokeOpacity="0.35" strokeDasharray="2 5" />
      <circle cx={big.x} cy={big.y} r={big.s} fill={`url(#${uid}s)`}
        className="mf-art-0" />
      <path d={`M0 ${h - 34}Q90 ${h - 78} 170 ${h - 44}T320 ${h - 52}`
        + `V${h}H0z`} fill={`url(#${uid}f)`} className="mf-art-ground" />
      <rect width="320" height={h} filter={`url(#${uid}n)`} opacity="0.07"
      />
    </svg>
  );
}
