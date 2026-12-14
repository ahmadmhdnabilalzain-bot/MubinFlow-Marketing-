// Lists joining and direction marks per string, with positions.
// Usage: node joining-scan.mjs "<string>" ...   (or one per line, stdin)
import { readFileSync } from 'node:fs';

export const MARKS = {
  0x0640: 'TATWEEL', 0x200c: 'ZWNJ', 0x200d: 'ZWJ',
  0x200e: 'LRM', 0x200f: 'RLM', 0x061c: 'ALM',
};

const hex = (cp) => 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');

export function scanString(s) {
  const found = [];
  let pos = 0;
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (MARKS[cp]) found.push({ at: pos, cp: hex(cp), name: MARKS[cp] });
    pos += 1;
  }
  return { string: s, length: pos, found };
}

export function scanAll(strings) {
  return strings.map(scanString);
}

export function format(results) {
  return results.map((r) => {
    const body = r.found.length
      ? r.found.map((f) => `${f.name} ${f.cp} at ${f.at}`).join('; ')
      : 'none';
    return `${JSON.stringify(r.string)} (${r.length} chars): ${body}`;
  }).join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('joining-scan.mjs')) {
  const args = process.argv.slice(2);
  const strings = args.length ? args
    : readFileSync(0, 'utf8').split(/\r?\n/).filter(Boolean);
  console.log(format(scanAll(strings)));
}
