// Checks a set of bilingual lines before a copy review: length, claims
// that need proof, words that mirror under right-to-left layout,
// Arabic missing or left in English, and openers that repeat.
// Usage: node copy-lines.mjs lines.txt   (one "id | English | Arabic")
import fs from 'node:fs';

const PROOF = ['best', 'no.1', 'number one', '#1', 'ultimate', 'guaranteed',
  '100%', 'cheapest', 'أفضل', 'الأول', 'مضمون', 'الأرخص'];
const DIRECTION = ['above', 'below', 'on the right', 'on the left',
  'right-hand', 'left-hand', 'أعلاه', 'أدناه', 'على اليمين', 'على اليسار'];

const words = (s) => s.trim().split(/\s+/).filter(Boolean);
const hits = (s, list) => list.filter((w) => s.toLowerCase().includes(w));
const hasArabic = (s) => /[؀-ۿ]/.test(s);

export function checkLine(row, { maxWords = 7, band = [0.5, 1.5] } = {}) {
  const f = [];
  const en = words(row.en || '');
  const ar = words(row.ar || '');
  if (en.length > maxWords) f.push(`English has ${en.length} words`);
  if (!en.length && ar.length > maxWords) {
    f.push(`Arabic has ${ar.length} words`);
  }
  if (!ar.length) f.push('no Arabic line');
  else if (!hasArabic(row.ar)) f.push('Arabic line has no Arabic letters');
  else if (en.length && (ar.length / en.length < band[0]
      || ar.length / en.length > band[1])) {
    f.push(`Arabic/English word ratio ${(ar.length / en.length).toFixed(2)}`);
  }
  const proof = hits(`${row.en} ${row.ar}`, PROOF);
  if (proof.length) f.push(`claim needs proof or cut: ${proof.join(', ')}`);
  const dir = hits(`${row.en} ${row.ar}`, DIRECTION);
  if (dir.length) f.push(`direction word mirrors in RTL: ${dir.join(', ')}`);
  if ((row.en.match(/!/g) || []).length > 1) f.push('more than one "!"');
  return f;
}

export function checkSet(rows, opts) {
  const out = rows.map((r) => ({ id: r.id, findings: checkLine(r, opts) }));
  const first = {};
  for (const r of rows) {
    const w = words(r.en)[0]?.toLowerCase();
    if (w) first[w] = (first[w] || 0) + 1;
  }
  const repeats = Object.entries(first).filter(([, n]) => n >= 3);
  const ok = out.every((o) => o.findings.length === 0) && !repeats.length;
  return { ok, lines: out, repeatedOpeners: repeats.map(([w]) => w) };
}

export function parse(text) {
  return text.split('\n').filter((l) => l.includes('|')).map((l) => {
    const [id, en, ar] = l.split('|').map((x) => x.trim());
    return { id, en: en || '', ar: ar || '' };
  });
}

if (process.argv[1].endsWith('copy-lines.mjs') && process.argv[2]) {
  const r = checkSet(parse(fs.readFileSync(process.argv[2], 'utf8')));
  console.log(JSON.stringify(r, null, 2));
  process.exitCode = r.ok ? 0 : 1;
}
