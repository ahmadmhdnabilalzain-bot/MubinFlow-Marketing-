#!/usr/bin/env node
// Writes lab/w-hx-c/README.md from org/horizonx-catalogue/c.json.
import fs from 'node:fs';

const rows = JSON.parse(fs.readFileSync('org/horizonx-catalogue/c.json'));
const flat = (x) => [].concat(x ?? '').join('');
const bump = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const byFamily = new Map();
for (const r of rows) {
  const e = byFamily.get(r.family) || { n: 0, held: 0, part: 0, gap: 0 };
  e.n += 1;
  if (r.ours && !r.gap) e.held += 1;
  else if (r.ours && r.gap) e.part += 1;
  else e.gap += 1;
  byFamily.set(r.family, e);
}
const seen = rows.filter((r) => r.family !== 'claim');
const notSeen = new Map();
for (const r of seen) {
  if (r.capture?.notSeen) bump(notSeen, flat(r.capture.notSeen.reason));
}
const lines = seen.filter((r) => r.capture?.notSeen).map((r) =>
  `${flat(r.capture.notSeen.reason)} | ${flat(r.url)}`).sort();
fs.writeFileSync('lab/w-hx-c/not-seen.txt', `${lines.join('\n')}\n`);
const units = new Map();
for (const r of rows) if (r.gap) bump(units, flat(r.gap.unit));
const kinds = new Map();
for (const r of rows.filter((x) => x.family === 'claim')) {
  bump(kinds, r.kind);
}
const probed = seen.filter((r) => r.controls?.length).length;
const moving = seen.filter((r) => r.capture?.video).length;

const table = [...byFamily].sort((a, b) => b[1].n - a[1].n)
  .map(([f, e]) => `| ${f} | ${e.n} | ${e.held} | ${e.part} | ${e.gap} |`);
const unitLines = [...units].sort((a, b) => b[1] - a[1])
  .map(([u, n]) => `| ${u} | ${n} |`);
const seenN = seen.length - [...notSeen.values()].reduce((a, b) => a + b, 0);

const out = `# w-hx-c: HorizonX study, part c (everything but /explore items)

Rows: ${rows.length} (${seen.length} pages and files, ${
  rows.length - seen.length} claims). Written by
\`lab/w-hx-c/build-rows.mjs\` into \`org/horizonx-catalogue/c.json\`.

## Counts per family

"Held" is a row where a file of ours does the same kind of thing and
nothing is missing; "partly" has a holder and a named gap; "gap" has no
holder yet. A gap names the unit that would close it.

| family | rows | held | partly | gap |
| --- | --- | --- | --- | --- |
${table.join('\n')}

## Captures

- Pages with a picture or recording: ${seenN} of ${seen.length}.
- Pages with a recording of movement: ${moving}.
- Editor pages whose controls, ranges and steps were read: ${probed}.
- Not seen, by reason:
${[...notSeen].map(([r, n]) => `  - ${n}: ${r}`).join('\n') || '  - none'}

Pictures and recordings are in the private references repository
(LEDGER 4nx); \`lab/w-hx-c/shots.sha256\` lists them by hash.

## Claims (family claim)

${[...kinds].map(([k, n]) => `- ${k}: ${n}`).join('\n')}

## Units named by the gaps

| unit | rows |
| --- | --- |
${unitLines.join('\n')}

${fs.existsSync('lab/w-hx-c/top10.md')
    ? fs.readFileSync('lab/w-hx-c/top10.md', 'utf8') : ''}`;
fs.writeFileSync('lab/w-hx-c/README.md', out);
console.log(`README: ${rows.length} rows`);
