// Runs inside the page. seek(frame) draws exactly that frame from
// the prepared data; nothing here reads a clock.
import { sceneAt, type Prepared } from './scene';
import { SVG_TAGS, type StudioNode, type StyleValue } from './node';
import type { BoxEffect } from './box';
import { whenStudioReady } from './ready';

declare global {
  interface Window {
    __DATA: Prepared;
    __studio: {
      seek: (frame: number) => Promise<void>;
      ready: () => Promise<void>;
      ink: () => InkBox[];
      hideInk: (hidden: boolean) => void;
      census: () => Record<string, number>;
      ratio: (en: string, ar: string, weight: number) => Ratio;
    };
  }
}

/** Ink heights at 1000 px: Latin x-height, Arabic joined body. */
export interface Ratio {
  latin: number;
  arabic: number;
  scale: number;
}

export interface InkBox {
  clip: string;
  key: string;
  text: string;
  /** Computed text colour, as css rgb(). */
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight',
  'flex', 'order']);
const SVG = 'http://www.w3.org/2000/svg';
let ctx2d: CanvasRenderingContext2D | null = null;

function measure(text: string, family: string, weight: number, px: number) {
  ctx2d ??= document.createElement('canvas').getContext('2d');
  if (!ctx2d) return 0;
  ctx2d.font = `${weight} ${px}px ${family}`;
  return ctx2d.measureText(text).width;
}

function setStyle(
  el: ElementCSSInlineStyle, style: Record<string, StyleValue>,
) {
  for (const [k, v] of Object.entries(style)) {
    const name = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    const val = typeof v === 'number' && !UNITLESS.has(k) ? `${v}px` : `${v}`;
    el.style.setProperty(name, val);
  }
}

function gradeFilter(id: string, g: NonNullable<StudioNode['grade']>) {
  const f = document.createElementNS(SVG, 'filter');
  f.setAttribute('id', id);
  f.setAttribute('color-interpolation-filters', 'sRGB');
  const t = document.createElementNS(SVG, 'feComponentTransfer');
  for (const ch of ['R', 'G', 'B']) {
    const fn = document.createElementNS(SVG, `feFunc${ch}`);
    fn.setAttribute('type', 'gamma');
    fn.setAttribute('amplitude', String(g.gain));
    fn.setAttribute('exponent', String(1 / g.gamma));
    fn.setAttribute('offset', String(g.lift));
    t.appendChild(fn);
  }
  const m = document.createElementNS(SVG, 'feColorMatrix');
  m.setAttribute('type', 'saturate');
  m.setAttribute('values', String(g.saturation));
  f.append(t, m);
  return f;
}

/** One SVG filter from the box effect's primitives, chained in order. */
function boxFilter(id: string, list: NonNullable<BoxEffect['filters']>) {
  const f = document.createElementNS(SVG, 'filter');
  f.setAttribute('id', id);
  f.setAttribute('color-interpolation-filters', 'sRGB');
  for (const prim of list) {
    const e = document.createElementNS(SVG, prim.name);
    for (const [k, v] of Object.entries(prim.attrs)) {
      e.setAttribute(k, `${v}`);
    }
    f.appendChild(e);
  }
  return f;
}

function applyBox(
  el: HTMLElement, box: BoxEffect, id: string, defs: SVGDefsElement,
) {
  if (box.style) setStyle(el, box.style);
  if (!box.filters?.length) return;
  const fid = `b-${id}`.replace(/[^a-z0-9-]/gi, '_');
  defs.appendChild(boxFilter(fid, box.filters));
  const have = el.style.filter;
  el.style.filter = `${have ? `${have} ` : ''}url(#${fid})`;
}

const isSvg = (t: string): boolean => (SVG_TAGS as readonly string[])
  .includes(t);

function build(n: StudioNode, path: string, defs: SVGDefsElement): Element {
  if (isSvg(n.tag)) return buildSvg(n, path, defs);
  const el = document.createElement(n.tag as 'div' | 'canvas');
  el.dataset.key = n.key;
  if (n.ink) el.dataset.ink = '1';
  if (n.lang) el.lang = n.lang;
  if (n.dir) el.dir = n.dir;
  if (n.src) (el as HTMLImageElement).src = n.src;
  if (n.tag === 'canvas' && n.size) {
    (el as HTMLCanvasElement).width = n.size.w;
    (el as HTMLCanvasElement).height = n.size.h;
  }
  if (n.text !== undefined) el.textContent = n.text;
  if (n.style) setStyle(el, n.style);
  if (n.grade) {
    const id = `g-${path}-${n.key}`.replace(/[^a-z0-9-]/gi, '_');
    defs.appendChild(gradeFilter(id, n.grade));
    el.style.filter = `url(#${id})`;
  }
  for (const c of n.children ?? []) el.appendChild(build(c, path, defs));
  if (n.draw && n.tag === 'canvas') n.draw(el as HTMLCanvasElement);
  return el;
}

function buildSvg(n: StudioNode, path: string, defs: SVGDefsElement) {
  const el = document.createElementNS(SVG, n.tag);
  el.setAttribute('data-key', n.key);
  for (const [k, v] of Object.entries(n.attrs ?? {})) {
    el.setAttribute(k, `${v}`);
  }
  if (n.style) setStyle(el as SVGElement, n.style);
  if (n.text !== undefined) el.textContent = n.text;
  for (const c of n.children ?? []) el.appendChild(build(c, path, defs));
  return el;
}

async function settle(root: HTMLElement) {
  await document.fonts.ready;
  const imgs = [...root.querySelectorAll('img')];
  await Promise.all(imgs.map((i) => i.decode().catch(() => undefined)));
  const bad = imgs.filter((i) => !i.complete || i.naturalWidth === 0);
  if (bad.length > 0) {
    throw new Error(`image not loaded: ${bad.map((i) => i.src).join(', ')}`);
  }
  await new Promise((r) => requestAnimationFrame(() => r(null)));
}

async function seek(frame: number) {
  const root = document.getElementById('root') as HTMLElement;
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  const defs = document.createElementNS(SVG, 'defs');
  svg.appendChild(defs);
  root.replaceChildren(svg);
  for (const layer of sceneAt(window.__DATA, frame, measure)) {
    const box = document.createElement('div');
    box.dataset.clip = layer.clipId;
    setStyle(box, { position: 'absolute', left: 0, top: 0,
      width: window.__DATA.composition.canvas.width,
      height: window.__DATA.composition.canvas.height,
      zIndex: layer.layer });
    if (layer.box) applyBox(box, layer.box, layer.clipId, defs);
    for (const n of layer.nodes) box.appendChild(build(n, layer.clipId, defs));
    root.appendChild(box);
  }
  await settle(root);
}

async function ready() {
  await whenStudioReady();
  const faces = window.__DATA.composition.fonts;
  await Promise.all(faces.map((f) =>
    document.fonts.load(`${f.weight} 40px "studio-${f.id}"`, 'Aa مرحبا')));
  await document.fonts.ready;
}

/** The box of the text itself: the union of its text runs, not of the
 * block that holds them (a block spans the whole safe width, so a
 * camera push would move it out of the safe zone however small the
 * letters). */
function textBox(el: HTMLElement): DOMRect {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let box: DOMRect | null = null;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!(n.textContent ?? '').trim()) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    for (const b of Array.from(r.getClientRects())) {
      if (b.width === 0 || b.height === 0) continue;
      if (!box) { box = DOMRect.fromRect(b); continue; }
      const x = Math.min(box.x, b.x);
      const y = Math.min(box.y, b.y);
      box = new DOMRect(x, y, Math.max(box.right, b.right) - x,
        Math.max(box.bottom, b.bottom) - y);
    }
  }
  if (box) return box;
  const r = document.createRange();
  r.selectNodeContents(el);
  return r.getBoundingClientRect();
}

function ink(): InkBox[] {
  const out: InkBox[] = [];
  document.querySelectorAll<HTMLElement>('[data-ink]').forEach((el) => {
    const b = textBox(el);
    const clip = el.closest<HTMLElement>('[data-clip]')?.dataset.clip ?? '';
    out.push({ clip, key: el.dataset.key ?? '', text: el.textContent ?? '',
      color: getComputedStyle(el).color, x: b.x, y: b.y, w: b.width,
      h: b.height });
  });
  return out;
}

/** Scale that makes an Arabic joined body match the Latin x-height. */
function ratio(en: string, ar: string, weight: number): Ratio {
  const c = document.createElement('canvas').getContext('2d');
  if (!c) throw new Error('no canvas');
  c.font = `${weight} 1000px "studio-${en}"`;
  const x = c.measureText('xxxx');
  c.font = `${weight} 1000px "studio-${ar}"`;
  const b = c.measureText('ٮٮٮٮ');
  const latin = x.actualBoundingBoxAscent;
  const arabic = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent;
  return { latin, arabic, scale: latin / arabic };
}

function hideInk(hidden: boolean) {
  document.querySelectorAll<HTMLElement>('[data-ink]').forEach((el) => {
    el.style.visibility = hidden ? 'hidden' : 'visible';
  });
}

/** Elements drawn for each clip in the current frame. */
function census(): Record<string, number> {
  const out: Record<string, number> = {};
  document.querySelectorAll<HTMLElement>('[data-clip]').forEach((el) => {
    out[el.dataset.clip ?? ''] = el.querySelectorAll('*').length;
  });
  return out;
}

window.__studio = { seek, ready, ink, ratio, hideInk, census };
