// Item 19: every on-screen string, compared as a string with the
// approved copy in docs/02-script.md and the title sheet (05).
import fs from 'node:fs';
const copy = JSON.parse(fs.readFileSync('src/copy.json', 'utf8'));
const docs = ['docs/02-script.md', 'docs/05-title-sheet.md']
  .map((f) => [f, fs.readFileSync(f, 'utf8')]);
const strings = [];
for (const [k, v] of Object.entries(copy)) {
  if (typeof v !== 'object' || !Array.isArray(v.en)) continue;
  if (v.ar) strings.push([k, v.ar]);
  if (v.en) strings.push([k, v.en.join(' ')]);
}
strings.push(['url', copy.url], ['lockup', copy.lockup.ar],
  ['lockup', copy.lockup.en], ['stamp', copy.stamp.dayAr]);
let bad = 0;
for (const [k, s] of strings) {
  const where = docs.filter(([, t]) => t.replace(/\s+/g, ' ')
    .includes(s)).map(([f]) => f.split('/').pop());
  if (!where.length) bad++;
  console.log(where.length ? 'ok  ' : 'MISS', k, JSON.stringify(s),
    where.join(','));
}
console.log(bad ? `${bad} string(s) not in the approved copy` : 'all match');
process.exit(bad ? 1 : 0);
