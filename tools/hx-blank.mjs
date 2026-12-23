#!/usr/bin/env node
// Finds HorizonX tool captures whose stage is blank or a spinner
// (rule: tools/lib/stage-blank.mjs). Reads the private references
// clone (MF_REFERENCES_DIR), part folders lab/w-hx-d*/shots.
//   node tools/hx-blank.mjs scan [--json out.json] [--md out.md]
//   node tools/hx-blank.mjs one <png>
import fs from 'node:fs';
import path from 'node:path';
import { refsDir } from './lib/references.mjs';
import { judgeFile, BLANK_SHARE, SPINNER_PX, TOLERANCE }
  from './lib/stage-blank.mjs';
import { pathToFileURL } from 'node:url';

const PARTS = ['d', 'd2', 'd3'];
const KINDS = ['desktop', 'phone'];

/** Every {part, family, slug, kind, file} under the clone. */
export function listCaptures(dir) {
  const out = [];
  for (const part of PARTS) {
    const root = path.join(dir, 'lab', `w-hx-${part}`, 'shots');
    if (!fs.existsSync(root)) continue;
    for (const family of fs.readdirSync(root)) {
      const fdir = path.join(root, family);
      if (!fs.statSync(fdir).isDirectory()) continue;
      for (const slug of fs.readdirSync(fdir)) {
        for (const kind of KINDS) {
          const file = path.join(fdir, slug, `${kind}.png`);
          if (fs.existsSync(file)) {
            out.push({ part, family, slug, kind, file });
          }
        }
      }
    }
  }
  return out;
}

export function scan(dir) {
  return listCaptures(dir).map((c) => {
    const j = judgeFile(c.file);
    return { part: c.part, family: c.family, slug: c.slug,
      kind: c.kind, verdict: j.verdict, near: +j.near.toFixed(4) };
  });
}

export const isBad = (r) => r.verdict !== 'drawn';

const pct = (a, b) => `${a} of ${b}`;

/** Markdown: the rule, then counts per part and kind, then the list. */
export function report(rows, title = 'Blank or spinner stages') {
  const bad = rows.filter(isBad);
  const L = [`# ${title}`, '', 'Rule (tools/lib/stage-blank.mjs), on the '
    + 'stage of the page: middle column of the desktop picture '
    + '(1100x700 or 1280x800), band under the top bar of the 390x844 '
    + 'phone picture.', '',
  '- spinner: all that is not the stage\'s main colour (its median, '
    + `within ${TOLERANCE}/255 per channel) sits in one box of at most `
    + `${SPINNER_PX} px each way.`,
  `- blank: ${BLANK_SHARE * 100}% or more is one colour, not a spinner.`,
  '- drawn: anything else.', '', '## Counts per catalogue part', '',
  '| part | kind | pages | blank | spinner | blank or spinner |',
  '|---|---|---|---|---|---|'];
  for (const part of PARTS) {
    for (const kind of KINDS) {
      const r = rows.filter((x) => x.part === part && x.kind === kind);
      if (!r.length) continue;
      const b = r.filter((x) => x.verdict === 'blank').length;
      const s = r.filter((x) => x.verdict === 'spinner').length;
      L.push(`| ${part} | ${kind} | ${r.length} | ${b} | ${s} | `
        + `${pct(b + s, r.length)} |`);
    }
  }
  L.push('', `Total: ${pct(bad.length, rows.length)} pictures.`, '',
    '## List (part family/slug kind verdict)', '');
  for (const r of bad) {
    L.push(`- ${r.part} ${r.family}/${r.slug} ${r.kind} ${r.verdict}`);
  }
  return `${L.join('\n')}\n`;
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1]
    : null);
  if (cmd === 'one' && rest[0]) {
    console.log(JSON.stringify(judgeFile(rest[0])));
    return 0;
  }
  if (cmd === 'scan') {
    const rows = scan(refsDir());
    if (flag('--json')) fs.writeFileSync(flag('--json'),
      `${JSON.stringify(rows)}\n`);
    const md = report(rows);
    if (flag('--md')) fs.writeFileSync(flag('--md'), md);
    else process.stdout.write(md);
    return 0;
  }
  console.error('usage: hx-blank.mjs scan [--json f] [--md f] | one <png>');
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main(process.argv.slice(2));
}
