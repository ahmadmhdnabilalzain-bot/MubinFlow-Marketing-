// Original generated pictures: shapes from a seed, in the theme's
// colours. They stand in for photographs in samples and previews.
type Props = { seed: number; label?: string; ratio?: "wide" | "square" };

const rnd = (seed: number) => {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 374761393) >>> 0;
    return (s % 1000) / 1000;
  };
};

export function MarketingArt({ seed, label, ratio = "wide" }: Props) {
  const r = rnd(seed + 7);
  const h = ratio === "wide" ? 180 : 320;
  const dots = Array.from({ length: 5 }, (_, i) => ({
    x: Math.round(r() * 320), y: Math.round(r() * h),
    s: 30 + Math.round(r() * 90), k: i % 3,
  }));
  return (
    <svg className="mf-art" viewBox={`0 0 320 ${h}`} preserveAspectRatio=
      "xMidYMid slice" {...(label ? { role: "img", "aria-label": label }
      : { "aria-hidden": true, focusable: false })}>
      <rect width="320" height={h} className="mf-art-bg" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.s}
          className={`mf-art-${d.k}`} />
      ))}
      <path d={`M0 ${h - 40}Q80 ${h - 90} 160 ${h - 50}T320 ${h - 60}`
        + `V${h}H0z`} className="mf-art-ground" />
    </svg>
  );
}
