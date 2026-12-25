// Counts listed translated-Arabic tells per 100 words, line by line.
// Usage: node translated-tells.mjs <file>   (or pipe text on stdin)
import { readFileSync } from 'node:fs';

export const TELLS = [
  ['qam-bi', /قم(?:وا)?\s+ب/u, 'قم بـ for a plain verb (tell 5)'],
  ['we-offer', /نحن\s+نقدم/u, '"we offer you" opener (tell 6)'],
  ['min-khilal', /من\s+خلال/u, 'من خلال for "by" (connector)'],
  ['bi-shakl', /بشكل\s+\S+/u, 'بشكل + adjective for an adverb'],
  ['yutabar', /(?:^|\s)[تي]عتبر/u, 'تعتبر / يعتبر as plain "is"'],
  ['yatimm', /(?:^|\s)يتم\s/u, 'يتم passive'],
  ['relative', /(?:^|\s)و?(?:الذي|التي)\s/u, 'والذي / والتي chain'],
  ['intensifier', /(?:متحمس|سعيد|سعداء|فخور|متشوق)\S*\s+جد[اً]/u,
    'adjective + جداً copied from "very" (tell 14)'],
  ['purpose', /من\s+أجل\s+جعل/u, 'من أجل جعل copied from "make X Y" (15)'],
];

export function scan(text) {
  const lines = text.split(/\r?\n/);
  const words = text.split(/\s+/).filter(Boolean).length;
  const hits = [];
  lines.forEach((line, i) => {
    for (const [id, re, note] of TELLS) {
      if (re.test(line)) hits.push({ id, note, lineNo: i + 1, line });
    }
  });
  const per100 = words ? +((hits.length * 100) / words).toFixed(1) : 0;
  return { words, count: hits.length, per100, hits };
}

export function format(r) {
  const out = [`words ${r.words}; tells ${r.count}; per 100 words ${r.per100}`];
  for (const h of r.hits) {
    out.push(`line ${h.lineNo} [${h.id}] ${h.note}: ${h.line}`);
  }
  return out.join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('translated-tells.mjs')) {
  const src = process.argv[2] ? readFileSync(process.argv[2], 'utf8')
    : readFileSync(0, 'utf8');
  console.log(format(scan(src)));
}
