// Motion audit: flags what a senior checks first in motion code.
// Usage: node motion-audit.mjs file.css file.js ...
import fs from 'node:fs';

const LAYOUT = /^(width|height|top|left|right|bottom|margin|padding|inset)/;
const NO_PREF = /prefers-reduced-motion:\s*no-preference/;

export function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

// Parse CSS into declarations with their at-rule and selector context.
export function parseCss(src) {
  const text = stripComments(src);
  const stack = [];
  const decls = [];
  let buf = '';
  let line = 1;
  let start = 1;
  for (const ch of text) {
    if (ch === '\n') line++;
    if (ch === '{') {
      stack.push(buf.trim());
      buf = '';
    } else if (ch === '}' || ch === ';') {
      const i = buf.indexOf(':');
      if (i > 0 && stack.length) {
        decls.push({ prop: buf.slice(0, i).trim().toLowerCase(),
          value: buf.slice(i + 1).trim(), stack: [...stack], line: start });
      }
      buf = '';
      if (ch === '}') stack.pop();
    } else {
      if (!buf.trim()) start = line;
      buf += ch;
    }
  }
  return decls;
}

const inMedia = (d, re) =>
  d.stack.some((h) => h.startsWith('@media') && re.test(h));
const sel = (d) => d.stack.filter((h) => !h.startsWith('@')).join(' ');
const ms = (v) => {
  const m = /(\d*\.?\d+)(ms|s)\b/.exec(v);
  return m ? Number(m[1]) * (m[2] === 's' ? 1000 : 1) : 0;
};

function cssRules(file, decls, out) {
  const add = (rule, d, note) => out.push({ rule, file, line: d.line, note });
  const timed = new Set(decls.filter((d) => d.prop === 'animation-timeline')
    .map((d) => d.stack.join('|')));
  for (const d of decls) {
    const inKf = d.stack.some((h) => h.startsWith('@keyframes'));
    if (d.prop === 'transition' || d.prop === 'transition-property') {
      if (/\ball\b/.test(d.value)) {
        add('transition-all', d, 'name the properties');
      }
      d.value.split(',').forEach((part) => {
        const p = part.trim().split(/\s+/)[0];
        if (LAYOUT.test(p)) add('layout-property', d, `transition on ${p}`);
        if (/\bease-in(?![\w-])/.test(part)) {
          add('ease-in-ui', d, 'use ease-out');
        }
      });
    }
    if (inKf && LAYOUT.test(d.prop)) {
      add('layout-property', d, `keyframe ${d.prop}`);
    }
    if (['transition', 'animation', 'animation-duration'].includes(d.prop)
      && ms(d.value) > 1000 && !timed.has(d.stack.join('|'))) {
      add('long-duration', d, `${ms(d.value)} ms: scroll stories only`);
    }
    if (d.prop === 'letter-spacing' && !/^0(px|em)?$/.test(d.value)
      && /:lang\(ar|\[dir=["']?rtl/.test(sel(d))) {
      add('arabic-letter-spacing', d, 'breaks Arabic joins');
    }
    const hides = d.prop === 'opacity' && /^0$/.test(d.value) && !inKf;
    if (hides && /reveal|\[data-(reveal|animate)/.test(sel(d))
      && !inMedia(d, NO_PREF)
      && !d.stack.some((h) => h.startsWith('@supports'))) {
      add('hidden-by-default', d, 'content hidden if the animation never runs');
    }
  }
}

function hasGuard(text) {
  return /@media[^{]*prefers-reduced-motion/.test(stripComments(text));
}

function cssMotion(decls) {
  return decls.some((d) => d.stack.some((h) => h.startsWith('@keyframes'))
    || /^(animation|animation-name|animation-timeline)$/.test(d.prop));
}

function jsRules(file, text, out) {
  const src = stripComments(text);
  const lines = src.split('\n');
  const rtl = /rtl|dir\b|lang/.test(src);
  lines.forEach((l, i) => {
    if (/type\s*:\s*['"][^'"]*chars/.test(l) && !rtl) {
      out.push({ rule: 'arabic-chars-split', file, line: i + 1,
        note: 'chars split with no rtl or lang branch' });
    }
  });
  const engines = ['gsap', 'Lenis', 'startViewTransition', 'animate('];
  const uses = engines.some((e) => src.includes(e));
  if (uses && !/prefers-reduced-motion/.test(src)) {
    out.push({ rule: 'no-reduced-motion', file, line: 1,
      note: 'motion code with no prefers-reduced-motion check' });
  }
}

export function auditMotion(files) {
  const out = [];
  let cssSeen = false;
  let cssGuard = false;
  let cssAnim = false;
  for (const f of files) {
    if (f.name.endsWith('.css')) {
      const decls = parseCss(f.text);
      cssRules(f.name, decls, out);
      cssSeen = true;
      cssAnim = cssAnim || cssMotion(decls);
      cssGuard = cssGuard || hasGuard(f.text);
    } else jsRules(f.name, f.text, out);
  }
  if (cssSeen && cssAnim && !cssGuard) {
    out.push({ rule: 'no-reduced-motion', file: '(css)', line: 1,
      note: 'animations with no prefers-reduced-motion rule' });
  }
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('motion-audit.mjs')) {
  const names = process.argv.slice(2);
  const files = names.map((n) => (
    { name: n, text: fs.readFileSync(n, 'utf8') }));
  const res = auditMotion(files);
  res.forEach((r) => console.log(`${r.file}:${r.line} ${r.rule}: ${r.note}`));
  console.log(res.length ? `${res.length} finding(s)` : 'clean');
  process.exitCode = res.length ? 1 : 0;
}
