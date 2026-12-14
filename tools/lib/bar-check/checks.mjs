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
