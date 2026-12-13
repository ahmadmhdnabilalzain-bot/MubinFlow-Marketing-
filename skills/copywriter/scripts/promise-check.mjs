#!/usr/bin/env node
// Lists absolute promises in English and Arabic page text, by line.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const EN_WORDS = ['all[- ]inclusive', 'all included', 'everything included',
  'no (hidden |extra )?(surprises|fees|charges|extras|catch)',
  'guaranteed?', 'always', 'never', '100 ?%', 'risk[- ]free',
  'free of charge'];
const AR_WORDS = ['كل شيء مشمول', 'شامل كل', 'بدون (رسوم|تكاليف) (خفية|إضافية)',
  'بلا مفاجآت', 'بدون مفاجآت', 'مضمون', 'دائم[اً]', 'أبداً', 'أبدا',
  'بدون أي رسوم', 'مجاناً'];
const EN = new RegExp(`\\b(${EN_WORDS.join('|')})\\b`, 'i');
const AR = new RegExp(`(${AR_WORDS.join('|')})`);

export function scanPromises(text) {
  const found = [];
  text.split('\n').forEach((line, i) => {
    const m = line.match(EN) || line.match(AR);
    if (m) found.push({ line: i + 1, match: m[0], text: line.trim() });
  });
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const file of process.argv.slice(2)) {
    for (const f of scanPromises(fs.readFileSync(file, 'utf8'))) {
      console.log(`${file}:${f.line}: "${f.match}" in: ${f.text}`);
    }
  }
}
