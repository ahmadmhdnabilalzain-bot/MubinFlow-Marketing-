#!/usr/bin/env node
// Reads a CSS file and flags type, spacing and tap-target values that
// are off the design-foundations scale (see type/type-scales.md,
// space/spacing-scale.md, phone/thumb-zones-and-targets.md).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const TYPE = [12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72];
export const SPACE = [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96,
  128];
export const TARGET = { fail: 24, warn: 44 };
const SPACE_PROP = new RegExp('^(margin|padding)(-(block|inline))?'
  + '(-(top|right|bottom|left|start|end))?$|^(gap|row-gap|column-gap)$');
const TARGET_SEL = new RegExp('(^|[\\s>+~,])(button|select|input|summary)\\b'
  + '|\\.(btn|button|chip|icon-button|tap)\\b'
  + '|\\[role=["\']?button["\']?\\]');
const TARGET_SIZE = /^(min-)?(height|width|block-size|inline-size)$/;
const ARABIC_SEL = /\[lang=["']?ar|:lang\(ar/;
const PHYSICAL = /^(margin|padding)-(left|right)$|^(left|right)$/;
const NUM = /(-?\d*\.?\d+)(px|rem)\b/g;

// Splits CSS into rules {selector, decls:[{prop,value,line}]}.
export function parseCss(text) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  const src = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  const rules = [];
  const stack = [];
  let buf = '';
  let line = 1;
  let start = 1;
  for (const ch of src) {
    if (ch === '\n') line += 1;
    if (ch === '{') {
      stack.push({ pre: buf.trim(), line: start, decls: [] });
      buf = '';
    } else if (ch === '}') {
      const top = stack.pop();
      if (top) {
        top.decls = declsOf(buf, top.line);
        if (!top.pre.startsWith('@')) rules.push(top);
      }
      buf = '';
    } else {
      if (buf.trim() === '' && ch.trim() !== '') start = line;
      buf += ch;
    }
  }
  return rules.map((r) => ({ selector: r.pre, decls: r.decls }));
}

function declsOf(body, firstLine) {
  const out = [];
  let line = firstLine;
  for (const part of body.split(';')) {
    const lead = part.match(/^\s*/)[0].split('\n').length - 1;
    line += lead;
    const i = part.indexOf(':');
    if (i > 0 && part.trim()) {
      const prop = part.slice(0, i).trim().toLowerCase();
      out.push({ prop, value: part.slice(i + 1).trim(), line });
    }
    line += part.trim().split('\n').length - 1;
  }
  return out;
}

const toPx = (n, unit) => (unit === 'rem' ? n * 16 : n);
const isIn = (list, v) => list.some((x) => Math.abs(x - v) < 0.06);

// Values to test in a declaration: skips var(), calc(), % and keywords.
function lengths(value, firstAndLast) {
  if (/var\(|calc\(|env\(/.test(value) && !/^clamp\(/.test(value)) return [];
  let target = value;
  if (/^clamp\(/.test(value) && firstAndLast) {
    const args = value.slice(6, -1).split(',');
    target = [args[0], args[args.length - 1]].join(' ');
  } else if (/^(clamp|min|max)\(/.test(value)) return [];
  return [...target.matchAll(NUM)].map((m) => toPx(+m[1], m[2]));
}

function typeFindings(rule, d, out) {
  if (d.prop !== 'font-size') return;
  for (const px of lengths(d.value, true)) {
    if (px < 12) out.push(f(d, 'error', 'type-too-small', `${px}px under 12`));
    else if (!isIn(TYPE, px)) {
      out.push(f(d, 'warn', 'type-off-scale', `${px}px not in ${TYPE}`));
    }
    const isInput = /(^|[\s,])(input|select|textarea)\b/.test(rule.selector);
    if (isInput && px < 16) {
      out.push(f(d, 'error', 'input-zoom', `${px}px input zooms iOS`));
    }
  }
}

function spaceFindings(d, out) {
  if (!SPACE_PROP.test(d.prop)) return;
  for (const px of lengths(d.value, false)) {
    if (!isIn(SPACE, Math.abs(px))) {
      out.push(f(d, 'warn', 'space-off-scale', `${px}px not in ${SPACE}`));
    }
  }
}

function targetFindings(rule, d, out) {
  if (!TARGET_SEL.test(rule.selector) || !TARGET_SIZE.test(d.prop)) return;
  if (/^(max-)/.test(d.prop)) return;
  for (const px of lengths(d.value, false)) {
    if (px < TARGET.fail) {
      out.push(f(d, 'error', 'target-fail', `${px}px under 24 (WCAG 2.5.8)`));
    } else if (px < TARGET.warn) {
      out.push(f(d, 'warn', 'target-small', `${px}px under 44 target`));
    }
  }
}

function otherFindings(rule, d, out, ctx) {
  const arabic = ARABIC_SEL.test(rule.selector);
  const zero = /^(0|0\w*|normal)$/.test(d.value);
  if (d.prop === 'letter-spacing' && arabic && !zero) {
    out.push(f(d, 'error', 'arabic-tracking', 'Arabic letter-spacing is 0'));
  }
  if (d.prop === 'line-height' && /^[\d.]+$/.test(d.value)) {
    const v = +d.value;
    if (v < 1 || v > 2.2) out.push(f(d, 'warn', 'leading', `${v} odd`));
  }
  if (/^outline(-style)?$/.test(d.prop) && /^(none|0)\b/.test(d.value)) {
    if (!ctx.focusVisible) {
      out.push(f(d, 'error', 'focus-removed', 'outline removed, no ring'));
    }
  }
  if (/^(min-)?(height)$/.test(d.prop) && /\b100vh\b/.test(d.value)) {
    out.push(f(d, 'warn', 'vh-height', 'use svh or dvh on phones'));
  }
  if (PHYSICAL.test(d.prop) || (d.prop === 'text-align'
    && /^(left|right)$/.test(d.value))) {
    out.push(f(d, 'info', 'physical', `${d.prop} flips badly in RTL`));
  }
}

const f = (d, severity, rule, message) => ({
  line: d.line, severity, rule, prop: d.prop, value: d.value, message,
});

export function checkCss(text) {
  const rules = parseCss(text);
  const focusVisible = rules.some((r) => /:focus-visible/.test(r.selector)
    && r.decls.some((d) => /^(outline|box-shadow)/.test(d.prop)
      && !/^none/.test(d.value)));
  const out = [];
  for (const r of rules) {
    for (const d of r.decls) {
      const mine = [];
      typeFindings(r, d, mine);
      spaceFindings(d, mine);
      targetFindings(r, d, mine);
      otherFindings(r, d, mine, { focusVisible });
      out.push(...mine.map((x) => ({ ...x, selector: r.selector })));
    }
  }
  return out.sort((a, b) => a.line - b.line);
}

export function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: check-scale.mjs <file.css> [--json]');
    return 2;
  }
  const found = checkCss(fs.readFileSync(file, 'utf8'));
  if (argv.includes('--json')) console.log(JSON.stringify(found, null, 2));
  else {
    for (const x of found) {
      console.log(`${file}:${x.line} ${x.severity} ${x.rule} ${x.message}`);
    }
    const n = (s) => found.filter((x) => x.severity === s).length;
    console.log(`${n('error')} errors, ${n('warn')} warnings, `
      + `${n('info')} info`);
  }
  return found.some((x) => x.severity === 'error') ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
