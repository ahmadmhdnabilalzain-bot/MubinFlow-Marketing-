// Tracking markers: the picture is read as a tracker would read it.
// The blobs that stand out are found, then marked with a box, a circle
// and a label, and optionally joined by thin links.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import { findBlobs, type Blob } from './blobs';
import { GLYPH_H, glyphPixels, GLYPH_W, textWidth } from './font';
import {
  copy, fillRect, frame, hex, line, ring, svgOpen,
} from './kit';
import type { Rgb } from './kit';
import type { StyliseMark, StyliseResult } from './types';

export type MarkerKind = 'box' | 'circle' | 'label' | 'link';

export interface TrackingOptions {
  markers?: MarkerKind[];
  /** Names for the labels, in order; the rest read "ID 03". */
  labels?: string[];
  count?: number;
  cell?: number;
  threshold?: number;
  coverage?: number;
  minCells?: number;
  /** Line thickness in pixels. */
  stroke?: number;
  colour?: string;
  chip?: string;
  /** Text scale for the labels. */
  scale?: number;
  /** Darkens the picture so the marks read; 0 leaves it alone. */
  dim?: number;
}

const DEFAULTS = { markers: ['box', 'circle', 'label'] as MarkerKind[],
  labels: [] as string[], count: 6, cell: 8, coverage: 0.16, minCells: 6,
  stroke: 2, colour: '#d7ff3a', chip: '#d7ff3a', scale: 2, dim: 0.25 };

function drawText(out: MarketingRaster, s: string, x: number, y: number,
  scale: number, c: Rgb): void {
  [...s].forEach((ch, i) => {
    for (const [gx, gy] of glyphPixels(ch)) {
      const px0 = x + (i * (GLYPH_W + 1) + gx) * scale;
      fillRect(out, px0, y + gy * scale, px0 + scale, y + (gy + 1) * scale,
        c);
    }
  });
}

function labelOf(i: number, b: Blob, names: string[]): string {
  return names[i] ?? `ID ${String(i + 1).padStart(2, '0')} `
    + `${Math.round(b.score * 100)}%`;
}

function drawLabel(out: MarketingRaster, text: string, b: Blob,
  k: { scale: number; chip: string }): StyliseMark {
  const pad = k.scale * 2, h = GLYPH_H * k.scale + pad * 2;
  const w = textWidth(text, k.scale) + pad * 2;
  const y = b.y - h >= 0 ? b.y - h : b.y;
  const x = Math.min(Math.max(0, b.x), Math.max(0, out.width - w));
  fillRect(out, x, y, x + w, y + h, hex(k.chip));
  drawText(out, text, x + pad, y + pad, k.scale, [0.05, 0.07, 0.1]);
  return { kind: 'label', x, y, w, h, label: text };
}

function dimmed(src: MarketingRaster, dim: number): MarketingRaster {
  const out = copy(src);
  for (let i = 0; i < out.data.length; i += 4) {
    for (let c = 0; c < 3; c++) out.data[i + c] = (out.data[i + c] ?? 0)
      * (1 - dim);
  }
  return out;
}

function markBlob(out: MarketingRaster, b: Blob, i: number,
  prev: Blob | undefined,
  k: typeof DEFAULTS & TrackingOptions): StyliseMark[] {
  const col = hex(k.colour), marks: StyliseMark[] = [];
  const has = (m: MarkerKind): boolean => k.markers.includes(m);
  if (has('link') && prev) {
    line(out, prev.cx, prev.cy, b.cx, b.cy, col, Math.max(1, k.stroke / 2));
    marks.push({ kind: 'link', x: prev.cx, y: prev.cy, w: b.cx - prev.cx,
      h: b.cy - prev.cy });
  }
  if (has('box')) {
    frame(out, b.x, b.y, b.x + b.w, b.y + b.h, col, k.stroke);
    marks.push({ kind: 'box', x: b.x, y: b.y, w: b.w, h: b.h });
  }
  if (has('circle')) {
    const rad = Math.max(b.w, b.h) / 2 + k.stroke * 3;
    ring(out, b.cx, b.cy, rad, col, k.stroke);
    marks.push({ kind: 'circle', x: b.cx - rad, y: b.cy - rad, w: rad * 2,
      h: rad * 2 });
  }
  if (has('label')) marks.push(drawLabel(out, labelOf(i, b, k.labels), b, k));
  return marks;
}

export function trackingMarkers(src: MarketingRaster,
  o: TrackingOptions = {}): StyliseResult {
  const k = { ...DEFAULTS, ...o };
  const out = dimmed(src, k.dim);
  const blobs = findBlobs(src, { count: k.count, cell: k.cell,
    coverage: k.coverage, minCells: k.minCells,
    ...(k.threshold === undefined ? {} : { threshold: k.threshold }) });
  const marks = blobs.flatMap((b, i) => markBlob(out, b, i, blobs[i - 1], k));
  const parts = marks.map((m) => svgMark(m, k.colour, k.stroke));
  return { raster: out, svg: svgOpen(src.width, src.height, '#000')
    + parts.join('') + '</svg>', marks, info: { blobs: blobs.length,
    marks: marks.length } };
}

const xml = (s: string): string => s.replace(/&/g, '&amp;')
  .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function svgMark(m: StyliseMark, colour: string, stroke: number): string {
  const f = (n: number): string => n.toFixed(1);
  const ink = xml(colour);
  const base = `fill="none" stroke="${ink}" stroke-width="${stroke}"`;
  if (m.kind === 'circle') return `<ellipse cx="${f(m.x + m.w / 2)}" cy="${
    f(m.y + m.h / 2)}" rx="${f(m.w / 2)}" ry="${f(m.h / 2)}" ${base}/>`;
  if (m.kind === 'link') return `<line x1="${f(m.x)}" y1="${f(m.y)}" x2="${
    f(m.x + m.w)}" y2="${f(m.y + m.h)}" ${base}/>`;
  if (m.kind === 'label') return `<g><rect x="${f(m.x)}" y="${f(m.y)}" `
    + `width="${f(m.w)}" height="${f(m.h)}" fill="${ink}"/><text x="${
      f(m.x + 4)}" y="${f(m.y + m.h - 4)}" font-size="${f(m.h - 8)}" `
    + `font-family="monospace">${xml(m.label ?? '')}</text></g>`;
  return `<rect x="${f(m.x)}" y="${f(m.y)}" width="${f(m.w)}" height="${
    f(m.h)}" ${base}/>`;
}
