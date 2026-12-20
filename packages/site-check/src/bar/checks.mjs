// Turn raw measurements into PASS / FAIL / INFO results.
import {
  MAX_EMPTY, MAX_SIZES, MIN_TYPE_RATIO, MAX_FIRST_COVER, significantSizes,
  dominantSize, typeRatio, percent,
} from './measure.mjs';
import { findPlaceholders } from './rules.mjs';

const r = (id, status, evidence) => ({ id, status, evidence });
const ok = (pass) => (pass ? 'PASS' : 'FAIL');

export function voidsResult(tours) {
  const worst = { fraction: -1 };
  for (const [vp, t] of Object.entries(tours)) {
    for (const s of t.steps) {
      if (s.void && s.void.fraction > worst.fraction) {
        Object.assign(worst, { fraction: s.void.fraction, vp, step: s });
      }
    }
  }
  const where = `${worst.vp}px, scroll y=${worst.step.y}`;
  const detail = `largest empty ${percent(worst.fraction)} at ${where}`;
  return r('voids', ok(worst.fraction <= MAX_EMPTY),
    `${detail} (limit ${percent(MAX_EMPTY)})`);
}

export function sizesResult(tours) {
  const lines = [];
  let pass = true;
  for (const [vp, t] of Object.entries(tours)) {
    const { sizes, minor } = significantSizes(t.text.entries);
    pass = pass && sizes.length <= MAX_SIZES;
    const rest = minor ? `, ${minor} minor ignored` : '';
    lines.push(`${vp}px: ${sizes.length} sizes [${sizes.join(', ')}]${rest}`);
  }
  return r('font sizes', ok(pass), `${lines.join('; ')}; max ${MAX_SIZES}`);
}

export function ratioResult(tours) {
  const lines = [];
  let pass = true;
  for (const [vp, t] of Object.entries(tours)) {
    const body = dominantSize(t.text.entries);
    const ratio = typeRatio(t.text.display, body);
    pass = pass && ratio !== null && ratio >= MIN_TYPE_RATIO;
    lines.push(`${vp}px: display ${t.text.display} / body ${body}`
      + ` = ${ratio}`);
  }
  const note = pass ? 'meets' : 'below';
  const tail = `${note} the ${MIN_TYPE_RATIO}:1 guide (info only)`;
  return r('type ratio', 'INFO', `${lines.join('; ')}; ${tail}`);
}

export function firstFrameResult(frames) {
  const lines = [];
  let pass = true;
  for (const [vp, f] of Object.entries(frames)) {
    pass = pass && f.cover <= MAX_FIRST_COVER;
    const by = f.by ? ` by ${f.by}` : '';
    lines.push(`${vp}px: ${percent(f.cover)}${by}`);
  }
  return r('first frame', ok(pass),
    `panel cover ${lines.join('; ')}; limit ${percent(MAX_FIRST_COVER)}`);
}

export function overflowResult(tours) {
  const bad = [];
  for (const [vp, t] of Object.entries(tours)) {
    for (const s of t.steps) {
      if (s.overflow) bad.push(`${vp}px y=${s.y} (${s.sw}>${s.iw})`);
    }
  }
  const steps = Object.values(tours).reduce((n, t) => n + t.steps.length, 0);
  const shown = bad.slice(0, 4).join('; ');
  return r('overflow', ok(bad.length === 0),
    bad.length ? `${bad.length} of ${steps} stops: ${shown}`
      : `no sideways scroll in ${steps} stops`);
}

export function coveredResult(tours) {
  const bad = [];
  let seen = 0;
  for (const t of Object.values(tours)) {
    for (const c of t.covered.values()) {
      seen += 1;
      if (c.hidden === c.seen) bad.push(`"${c.label}" under ${c.by}`);
    }
  }
  const sample = bad.slice(0, 4).join('; ');
  return r('covered controls', ok(bad.length === 0),
    bad.length ? `${bad.length} of ${seen} covered: ${sample}`
      : `${seen} controls reachable at their centre point`);
}

export function statesResult(st) {
  const bad = st.fails;
  const sample = bad.slice(0, 5).map((f) => {
    const why = [f.hover ? '' : 'no hover', f.focus ? '' : 'no focus']
      .filter(Boolean).join('+');
    return `"${f.label}" (${why})`;
  }).join('; ');
  const head = `${st.tested} tested of ${st.total}`;
  return r('states', ok(bad.length === 0),
    bad.length ? `${bad.length} fail of ${head}: ${sample}`
      : `all ${head} change on hover and focus`);
}

export function placeholderResult(tours) {
  const hits = new Set();
  for (const t of Object.values(tours)) {
    findPlaceholders(t.text.text).forEach((h) => hits.add(h));
  }
  const list = [...hits].slice(0, 4).map((h) => `"${h}"`).join('; ');
  return r('placeholders', ok(hits.size === 0),
    hits.size ? `${hits.size} line(s): ${list}` : 'no placeholder text');
}

export function timingResult(timing) {
  const lcp = timing.lcp === null ? 'n/a' : `${Math.round(timing.lcp)} ms`;
  const slow = timing.lcp > 2500 ? ' (over 2500 ms)' : '';
  return r('timing', 'INFO',
    `LCP ${lcp}${slow}; CLS ${Math.round(timing.cls * 1000) / 1000}`);
}

export function arabicResult(font, bidi, rtl) {
  if (!rtl) {
    const why = 'page is not right to left; pass the Arabic URL';
    return r('arabic', 'FAIL', why);
  }
  const fonts = font.bad.map((b) => `"${b.sample}" in [${b.used}]`);
  const bidiMsg = bidi.count ? `${bidi.count} reordered: ${bidi.bad}` : 'ok';
  const pass = font.bad.length === 0 && bidi.count === 0;
  const f = font.bad.length ? fonts.slice(0, 3).join('; ') : 'real faces';
  const head = `${font.groups} font group(s): ${f}`;
  return r('arabic', ok(pass),
    `${head}; ${bidi.runs} Latin run(s): ${bidiMsg}`);
}

// ---- Design gates: canvas (4in), static fallback (4gv), pure black or
// white, preloader and cursor (4jg). The scans run inside the page.

/** Page init script: remember WebGL canvases, clear colours, draws. */
export const GL_INIT = () => {
  const w = window;
  w.__gl = new WeakSet(); w.__clear = []; w.__draws = 0;
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function ctx(type, ...rest) {
    const c = getContext.call(this, type, ...rest);
    if (c && /webgl/.test(String(type))) w.__gl.add(this);
    return c;
  };
  for (const K of [w.WebGLRenderingContext, w.WebGL2RenderingContext]) {
    if (!K) continue;
    const clear = K.prototype.clearColor;
    K.prototype.clearColor = function cc(r, g, b, a) {
      w.__clear.push([r, g, b, a]);
      return clear.call(this, r, g, b, a);
    };
    for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced',
      'drawElementsInstanced']) {
      const f = K.prototype[n];
      if (!f) continue;
      K.prototype[n] = function d(...a) {
        w.__draws += 1;
        return f.apply(this, a);
      };
    }
  }
};

export function shown(el) {
  const s = getComputedStyle(el);
  const b = el.getBoundingClientRect();
  return s.display !== 'none' && s.visibility !== 'hidden'
    && Number(s.opacity) > 0.05 && b.width > 0 && b.height > 0;
}

export function rgbaOf(c) {
  const m = String(c).match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  return [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1];
}

export const SCAN_HELPERS = [shown, rgbaOf];

// Large visible canvases, whether WebGL drew them, and large stills.
export function scanCanvas() {
  const big = (e) => {
    const b = e.getBoundingClientRect();
    return shown(e) && b.width >= 200 && b.height >= 150;
  };
  const canvases = [...document.querySelectorAll('canvas')].filter(big)
    .map((c) => ({ w: Math.round(c.getBoundingClientRect().width),
      gl: window.__gl ? window.__gl.has(c) : false }));
  const stills = [...document.querySelectorAll(
    'img,picture,svg,video[poster]')].filter(big).length;
  const running = document.getAnimations().filter((a) => a.playState
    === 'running' && a.effect && a.effect.getComputedTiming().iterations
    === Infinity).length;
  return { canvases, stills, running, draws: window.__draws || 0 };
}

// Opaque pure black or white in CSS, and in WebGL clear colours.
export function scanColours() {
  const hits = [];
  const pure = (c) => {
    const v = rgbaOf(c);
    if (!v || v[3] < 0.99) return '';
    if (v[0] + v[1] + v[2] <= 2) return 'black';
    return v[0] + v[1] + v[2] >= 763 ? 'white' : '';
  };
  const els = [...document.querySelectorAll('body *')].slice(0, 3000);
  for (const el of [document.documentElement, document.body, ...els]) {
    if (!shown(el) && el !== document.body) continue;
    const s = getComputedStyle(el);
    const text = [...el.childNodes].some((n) => n.nodeType === 3
      && n.textContent.trim());
    const found = [[text ? s.color : '', 'text'], [s.backgroundColor, 'fill'],
      [parseFloat(s.borderTopWidth) > 0 ? s.borderTopColor : '', 'border']];
    for (const [c, what] of found) {
      const p = c && pure(c);
      if (p) hits.push(`${p} ${what} on ${el.tagName.toLowerCase()}`);
    }
  }
  for (const [r, g, b, a] of window.__clear || []) {
    const sum = r + g + b;
    if ((a === undefined || a >= 0.99) && (sum <= 0.006 || sum >= 2.994)) {
      hits.push('pure clear colour in WebGL');
    }
  }
  return [...new Set(hits)];
}

// A preloader-like cover still over the page; run at the 1 s budget.
export function scanCover() {
  const name = /pre-?load|loader|loading|splash|curtain|intro-screen/i;
  const area = innerWidth * innerHeight;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const tag = `${el.id} ${String(el.className)}`;
    if (!name.test(tag) || !shown(el)) continue;
    const s = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    const cover = Math.min(b.width, innerWidth) * Math.min(b.height,
      innerHeight);
    if (s.position !== 'fixed' && s.position !== 'absolute') continue;
    if (cover >= 0.8 * area) out.push(tag.trim().slice(0, 60));
  }
  return out;
}

// A custom cursor that hides the native one, or its follower element.
export function scanCursor() {
  const els = [document.documentElement, document.body,
    ...[...document.querySelectorAll('body *')].slice(0, 3000)];
  const hidden = els.filter((e) => getComputedStyle(e).cursor === 'none');
  const dot = els.filter((e) => {
    const s = getComputedStyle(e);
    const b = e.getBoundingClientRect();
    return /cursor/i.test(`${e.id} ${String(e.className)}`) && shown(e)
      && s.position === 'fixed' && b.width <= 120 && b.height <= 120;
  });
  return { hidden: hidden.length, followers: dot.length };
}

const list = (a, n = 3) => a.slice(0, n).join('; ');

/** 4in: a brand page needs a large canvas that WebGL draws on. */
export function canvasResult(scan, brand = true) {
  const gl = scan.canvases.filter((c) => c.gl);
  const ev = `${scan.canvases.length} large canvas(es), ${gl.length} WebGL`;
  if (!brand) return r('canvas', 'INFO', `${ev}; not a brand page`);
  return r('canvas', ok(gl.length > 0), gl.length ? ev
    : `${ev}; a brand page needs a WebGL scene (4in)`);
}

/** 4gv: under reduced motion the scene stops and a still stays. */
export function staticFallbackResult(normal, calm) {
  const moving = calm.canvases.length > 0 && calm.draws > 3;
  const still = calm.stills > 0 || calm.canvases.length > 0;
  const bad = [moving ? `canvas still drawing (${calm.draws} draws)` : '',
    calm.running ? `${calm.running} endless animation(s) still run` : '',
    normal.canvases.length && !still ? 'no still image replaces the scene'
      : ''].filter(Boolean);
  return r('static fallback', ok(bad.length === 0),
    bad.length ? list(bad) : 'reduced motion stops the scene; a still shows');
}

/** 4jg: no opaque pure black or white, in CSS or WebGL. */
export function pureColourResult(hits) {
  return r('pure black or white', ok(hits.length === 0),
    hits.length ? `${hits.length} kind(s): ${list(hits)}`
      : 'no opaque pure black or white');
}

/** 4sh item 117: no preloader curtain over the page at the 1 s bar. */
export function preloaderResult(covers, at = 1000) {
  return r('preloader', ok(covers.length === 0),
    covers.length ? `a curtain still covers at ${at} ms: ${list(covers)}`
      : `no curtain over the page at ${at} ms`);
}

/** 4jg: a custom cursor never replaces the native one on touch or
 *  under reduced motion. `seen` maps a context name to a cursor scan. */
export function cursorResult(seen) {
  const bad = Object.entries(seen).filter(([, c]) => c.hidden || c.followers)
    .map(([k, c]) => `${k}: ${c.hidden} hide the pointer, ${c.followers}`
      + ' follower(s)');
  return r('cursor', ok(bad.length === 0),
    bad.length ? list(bad) : 'native pointer kept on touch and reduced motion');
}
