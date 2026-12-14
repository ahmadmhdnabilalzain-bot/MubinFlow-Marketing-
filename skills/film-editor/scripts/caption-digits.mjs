#!/usr/bin/env node
// Lists every digit, separator and cue of a caption file, per file.
// Exits 1 when one file mixes digit families or Latin and Arabic signs.
import fs from 'node:fs';

const AR_DIGIT = /[٠-٩۰-۹]/g;
const WEST_DIGIT = /[0-9]/g;
const PAIRS = [
  ['comma', ',', '،'],
  ['semicolon', ';', '؛'],
  ['question', '?', '؟'],
  ['percent', '%', '٪'],
];

const count = (s, re) => (s.match(re) || []).length;

export function cueTexts(raw) {
  const blocks = raw.replace(/\r/g, '').split(/\n\s*\n/);
  return blocks.map((b) => b.split('\n').filter((l, i, a) => {
    if (/-->/.test(l)) return false;
    return !(i === 0 && /^\d+$/.test(l.trim()) && /-->/.test(a[1] || ''));
  }).join('\n').trim()).filter(Boolean);
}

// Decimal and thousands signs count only between digits.
function between(text, ch) {
  const d = '[0-9٠-٩۰-۹]';
  return count(text, new RegExp(`${d}${ch}${d}`, 'g'));
}

export function analyse(raw) {
  const cues = cueTexts(raw);
  const all = cues.join('\n');
  const digits = { arabicIndic: count(all, AR_DIGIT),
    western: count(all, WEST_DIGIT) };
  const signs = PAIRS.map(([name, latin, arabic]) => ({ name,
    latin: count(all, new RegExp(`\\${latin}`, 'g')),
    arabic: count(all, new RegExp(arabic, 'g')) }));
  signs.push({ name: 'decimal', latin: between(all, '\\.'),
    arabic: between(all, '٫') });
  signs.push({ name: 'thousands', latin: between(all, ','),
    arabic: between(all, '٬') });
  const problems = [];
  if (digits.arabicIndic && digits.western) {
    problems.push('mixes Arabic-Indic and Western digits');
  }
  for (const s of signs) {
    if (s.latin && s.arabic) {
      problems.push(`mixes Latin and Arabic ${s.name} signs`);
    }
  }
  return { cues, digits, signs, problems };
}

export function report(file, raw) {
  const r = analyse(raw);
  const out = [`${file}: ${r.cues.length} cues`,
    `  digits: arabic-indic ${r.digits.arabicIndic}, ` +
      `western ${r.digits.western}`];
  for (const s of r.signs) {
    out.push(`  ${s.name}: latin ${s.latin}, arabic ${s.arabic}`);
  }
  r.cues.forEach((c, i) => {
    out.push(`  cue ${i + 1}: ${c.replace(/\n/g, ' / ')}`);
  });
  out.push(r.problems.length ? r.problems.map((p) => `  FAIL ${p}`).join('\n')
    : '  PASS one digit family, one set of signs');
  return { text: out.join('\n'), ok: !r.problems.length };
}

const isMain = process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error('usage: caption-digits.mjs <file> [file...]');
    process.exit(2);
  }
  let bad = false;
  for (const f of files) {
    const r = report(f, fs.readFileSync(f, 'utf8'));
    console.log(r.text);
    if (!r.ok) bad = true;
  }
  process.exit(bad ? 1 : 0);
}
