#!/usr/bin/env node
// Writes docs/verification/arabic-gate-queue.md (LEDGER 4me): every
// Arabic text waiting for the gate, grouped, with its English beside
// it, so one gate run per group clears them. It runs no gate.
//   node tools/arabic-queue.mjs          writes the document
//   node tools/arabic-queue.mjs --check  fails if it is out of date
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { arabicFiles } from './lib/arabic-scan.mjs';
import { ruleOf } from './lib/arabic-scope.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs/verification/arabic-gate-queue.md');
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const join = (v) => (Array.isArray(v) ? v.join('') : v);
const AR = /[\u0600-\u06FF]/;

export function wrap(text, indent, width = 78) {
  const out = []; let cur = '';
  for (const w of text.split(/\s+/)) {
    if (cur && indent.length + cur.length + 1 + w.length > width) {
      out.push(indent + cur); cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(indent + cur);
  return out.join('\n');
}
const pair = (id, en, ar) => [`- \`${id}\``,
  wrap(`EN: ${en ?? '(none beside it)'}`, '  '), wrap(`AR: ${ar}`, '  ')]
  .join('\n');

const leaves = (o, p = '') => (typeof o === 'string' ? [[p, o]]
  : Object.entries(o ?? {}).flatMap(([k, v]) => leaves(v, p ? `${p}.${k}`
    : k)));

/** The store: ar.json and en.json, with the group files of
 * org/client-arabic/groups/ (each holds `en` and `ar`) merged in. */
function storeFiles() {
  const [ar, en] = [J('org/client-arabic/ar.json'),
    J('org/client-arabic/en.json')];
  const dir = path.join(ROOT, 'org/client-arabic/groups');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
  for (const f of files.filter((n) => n.endsWith('.json'))) {
    const g = J(`org/client-arabic/groups/${f}`);
    ar[f.replace(/\.json$/, '')] = g.ar;
    en[f.replace(/\.json$/, '')] = g.en;
  }
  return [ar, en];
}

/** The groups of the store: the two flat files and the group files. */
function storeGroups() {
  const [ar, en] = [J('org/client-arabic/ar.json'),
    J('org/client-arabic/en.json')];
  const out = Object.keys(ar).map((g) => [g, ar[g], en[g]]);
  const dir = path.join(ROOT, 'org/client-arabic/groups');
  for (const n of fs.readdirSync(dir).sort()) {
    const f = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
    out.push([n.replace(/\.json$/, ''), f.ar, f.en]);
  }
  return out;
}

/** The `{ en, ar }` pairs of a data file, by path. */
function pairsOf(o, p = '') {
  if (Array.isArray(o)) return o.flatMap((x, i) => pairsOf(x, `${p}[${i}]`));
  if (!o || typeof o !== 'object') return [];
  if ('en' in o && 'ar' in o && typeof o.ar !== 'object') {
    return [[p, join(o.en), join(o.ar)]];
  }
  if (Array.isArray(o.ar) && Array.isArray(o.en)
    && o.ar.every((x) => typeof x === 'string')) {
    return [[p, o.en.join(' '), o.ar.join(' ')]];
  }
  return Object.entries(o).flatMap(([k, v]) => pairsOf(v, p ? `${p}.${k}`
    : k));
}

function storeSection() {
  const gated = J('org/client-arabic/gated.json').gated;
  const out = ['## A. In the gated store (org/client-arabic/)', '',
    'Run: `node tools/arabic-gate.mjs run client:<group> --job <job>`',
    'then add the group to `org/client-arabic/gated.json`.', ''];
  for (const [g, a, e] of storeGroups()) {
    const n = Object.keys(a).length;
    out.push(`### ${g} (${n} line${n === 1 ? '' : 's'}${gated.includes(g)
      ? ', gated' : ', waiting'})`, '');
    for (const k of Object.keys(a)) {
      out.push(pair(`${g}.${k}`, join(e[k]), join(a[k])));
    }
    out.push('');
  }
  out.push('## A2. Data files read through marketingGatePairs', '',
    'Run: `node tools/arabic-gate.mjs run data:<name>`; the group is',
    '`data-<name>` in gated.json. The Arabic stays in the file.', '');
  const files = [['data-service-chats', 'org/service-chats.json'],
    ['data-social-client-lines', 'org/social-client-lines.json'],
    ...fs.readdirSync(path.join(ROOT, 'org/intake')).sort().map((n) => [
      `data-intake-${n.replace(/\.json$/, '')}`, `org/intake/${n}`])];
  for (const [g, f] of files) {
    const rows = pairsOf(J(f));
    out.push(`### ${g} (${rows.length} lines, waiting)`, '',
      `Source: \`${f}\``, '');
    for (const [p, e, a] of rows) out.push(pair(`${g}${p ? `:${p}` : ''}`,
      e, a));
    out.push('');
  }
  return out;
}

const GATED = ['signup.checkout', 'signup.hosted', 'me.job',
  'signup.terms', 'me.help', 'me.assisted'];
const LISTED = ['me.jobProgress', 'me.figures.posts',
  'me.questions.groups', 'me.money.line', 'me.waiting.otherTitle',
  'titles', 'me.plan.yours', 'me.plan.perPackage', 'me.chat.agent',
  'me.chat.you', 'me.chat.attach', 'me.figures.heroPath'];

function appSection() {
  const dir = 'apps/web/src/messages/';
  const [ar, en] = [J(`${dir}ar.json`), J(`${dir}en.json`)];
  const rows = leaves(ar);
  const under = (p, k) => p === k || p.startsWith(`${k}.`);
  const open = rows.filter(([p]) => !GATED.some((g) => under(p, g)));
  const by = {};
  for (const [p] of open) {
    const k = p.split('.').slice(0, p.startsWith('me.') ? 2 : 1).join('.');
    by[k] = (by[k] ?? 0) + 1;
  }
  const at = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
  const out = ['## B. In the app messages (apps/web/src/messages/)', '',
    wrap(`${rows.length - open.length} lines sit in gated parts; `
      + `${open.length} lines sit in parts with no gate record at all `
      + 'and are served as they are. Lines per part:', ''), '',
    ...Object.entries(by).sort().map(([k, n]) => `- ${k}: ${n}`), '',
    '### B1. Named in apps/web/arabic-attest.md as awaiting the gate', ''];
  for (const [p, a] of open.filter(([p]) => LISTED.some((k) => under(p,
    k)))) out.push(pair(p, at(en, p), a));
  out.push('', '### B2. A gated part whose record is stale', '',
    'signup.checkout: the record (filed 2026-12-17) has 50 lines; the',
    'text now has 52. `signup.checkout.days` and `.start` (labels of',
    'the checkout form) were added after it. Run the gate on',
    '`messages:ar:signup.checkout` again; nothing else changed.', '');
  for (const k of ['days', 'start']) {
    out.push(pair(`signup.checkout.${k}`, en.signup.checkout[k],
      ar.signup.checkout[k]));
  }
  return [...out, ''];
}

const sampleOf = (file) => {
  const t = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const lit = [...t.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g)]
    .map((m) => ({ s: m[1] ?? m[2], at: m.index }));
  return lit.filter((l) => AR.test(l.s) && l.s.length > 3).map((l) => {
    const en = lit.filter((x) => x.at < l.at && l.at - x.at < 400
      && !AR.test(x.s) && /[A-Za-z]{3}.* /.test(x.s)).pop();
    return [l.s, en?.s];
  });
};

function codeSection() {
  const files = arabicFiles(ROOT).filter((f) => ruleOf(f)?.kind
    === 'queued');
  const groups = {};
  for (const f of files) (groups[ruleOf(f).group] ??= []).push(f);
  const out = ['## C. Still written in code', '',
    'Each group is moved into org/client-arabic/ and then gated.',
    'Queued by tools/lib/arabic-scope.mjs. The English is the nearest',
    'English text in the same file (a reading aid, not a guarantee).',
    'Large site sets are gated per site, not per string.', ''];
  for (const [g, fs_] of Object.entries(groups).sort()) {
    const all = fs_.map((f) => [f, sampleOf(f)]);
    const n = all.reduce((s, [, r]) => s + r.length, 0);
    out.push(`### ${g} (${n} strings in ${fs_.length} files)`, '');
    for (const [f, rows] of all) {
      out.push(`- \`${f}\`: ${rows.length} strings`);
      if (n <= 120) for (const [a, e] of rows) {
        out.push(wrap(`${e ?? '(none)'} | ${a}`, '    '));
      }
    }
    out.push('');
  }
  return out;
}

export function build() {
  return ['# Arabic gate queue', '',
    'Every client-facing Arabic text that has no passing gate record',
    '(LEDGER 4me), grouped, with the English beside it. Written by',
    '`node tools/arabic-queue.mjs`; the paid gate is NOT run here.', '',
    ...storeSection(), ...appSection(), ...codeSection()].join('\n')
    .replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = build();
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(OUT, 'utf8') !== text) {
      console.error('the queue document is out of date');
      process.exit(1);
    }
  } else { fs.writeFileSync(OUT, text); console.log(`wrote ${OUT}`); }
}
