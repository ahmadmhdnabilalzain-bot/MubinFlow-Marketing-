import type { CSSProperties } from "react";
import { useMarketing } from "../../context";
import type { Datum } from "./bars";
import { Frame, num } from "./frame";
import { pct, polar, slicePath, sliceAngles } from "./scale";

const css = (v: Record<string, string | number>) => v as CSSProperties;

/** A ring of shares, the total said in the middle and each share in a
 * key beside it, so no meaning rests on colour. */
export function ElDonut(p: { title: string; unit: string; total: string;
  data: Datum[] }) {
  const { lang } = useMarketing();
  const sum = p.data.reduce((a, d) => a + d.value, 0);
  const cuts = sliceAngles(p.data.map((d) => d.value));
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-donut"
      rows={p.data.map((d) => [d.label, d.value])}>
      <div className="mfc-ring">
        <svg className="mfc-svg" viewBox="0 0 100 100">
          {cuts.map(([a, b], i) => <path key={i} className="mfc-slice"
            style={css({ "--n": i })} d={slicePath(50, 50, 30, 46, a,
              Math.min(b, a + 359.9) - (cuts.length > 1 ? 1.2 : 0))} />)}
        </svg>
        <p className="mfc-mid"><output>{num(sum, lang)}</output>
          <span>{p.total}</span></p>
      </div>
      <ul className="mfc-key">{p.data.map((d, i) => (
        <li key={d.label} style={css({ "--n": i })}><i />
          <span>{d.label}</span>
          <output>{num(pct(d.value, sum), lang)}%</output></li>))}</ul>
    </Frame>
  );
}

/** A half ring for one measure against its top, the figure inside. */
export function ElGauge(p: { title: string; unit: string; value: number;
  top: number; low: string; high: string }) {
  const { lang } = useMarketing();
  const share = Math.min(1, p.value / p.top);
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-gauge"
      rows={[[p.title, p.value], [p.high, p.top]]}>
      <div className="mfc-half">
        <svg className="mfc-svg" viewBox="0 0 100 56">
          <path className="mfc-back" d={arc(1)} />
          <path className="mfc-front" d={arc(share)} pathLength={1} />
        </svg>
        <p className="mfc-mid"><output>{num(p.value, lang)}</output>
          <span>{p.unit}</span></p>
      </div>
      <p className="mfc-ends"><span>{p.low}</span>
        <span>{p.high} {num(p.top, lang)}</span></p>
    </Frame>
  );
}

/** A half-circle path along the top, 0 to 1 of the way round. */
function arc(share: number): string {
  const [x0, y0] = polar(50, 50, 38, -90);
  const [x1, y1] = polar(50, 50, 38, -90 + Math.max(0.001, share) * 180);
  return `M${x0} ${y0} A38 38 0 0 1 ${x1} ${y1}`;
}
