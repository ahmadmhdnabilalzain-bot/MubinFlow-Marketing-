import { optimize } from "svgo";

/** Clean an SVG: keep the viewBox, drop metadata, round to 2 places. */
export function cleanSvg(svg: string, precision = 2): string {
  const out = optimize(svg, {
    multipass: true,
    plugins: [
      { name: "preset-default",
        params: { floatPrecision: precision } },
    ],
  });
  return out.data;
}

export type Wordmark = { d: string; width: number; height: number;
  baseline: number };

/** Wrap an outlined run in a tight SVG with its ink colour. */
export function wordmarkSvg(w: Wordmark, ink = "#111111",
  paper?: string, pad = 0): string {
  const W = w.width + pad * 2, H = w.height + pad * 2;
  const bg = paper ? `<rect width="${W}" height="${H}" fill="${paper}"/>` : "";
  const g = `<path fill="${ink}" transform="translate(${pad} ` +
    `${pad + w.baseline})" d="${w.d}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ` +
    `${W.toFixed(2)} ${H.toFixed(2)}">${bg}${g}</svg>`;
}
