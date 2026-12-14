// Build a search or match key for Arabic text: a LOSSY copy for finding
// and grouping spelling variants. Never write the key back as display
// text. NFKC folds presentation forms to base letters [S10009].
// compact drops spaces (عبد الله and عبدالله). Usage:
// node search-key.mjs [--article] [--hamza] [--compact] word ...
const MARKS = /[ً-ٰٟـ]/gu;
const INVISIBLE = /[​-‏‪-‮⁦-⁩﻿]/gu;
const DIGITS = new Map();
for (let i = 0; i < 10; i++) {
  DIGITS.set(String.fromCharCode(0x0660 + i), String(i));
  DIGITS.set(String.fromCharCode(0x06F0 + i), String(i));
}

export function key(text, opts = {}) {
  const { article = false, hamza = false, compact = false } = opts;
  let s = text.normalize('NFKC').replace(INVISIBLE, '').replace(MARKS, '');
  s = s.replace(/[آأإٱ]/gu, 'ا')
    .replace(/ى/gu, 'ي').replace(/ة/gu, 'ه')
    .replace(/ک/gu, 'ك').replace(/ی/gu, 'ي');
  if (hamza) s = s.replace(/ؤ/gu, 'و').replace(/ئ/gu, 'ي');
  s = [...s].map((c) => DIGITS.get(c) ?? c).join('');
  s = s.toLowerCase().replace(/\s+/gu, ' ').trim();
  if (article) s = s.replace(/(^| )ال(?=\S)/gu, '$1');
  return compact ? s.replace(/ /gu, '') : s;
}

export function groups(words, opts) {
  const by = new Map();
  for (const w of words) {
    const k = key(w, opts);
    if (!by.has(k)) by.set(k, new Set());
    by.get(k).add(w.normalize('NFC'));
  }
  return [...by].filter(([, v]) => v.size > 1)
    .map(([k, v]) => ({ key: k, forms: [...v] }));
}

if (process.argv[1] && process.argv[1].endsWith('search-key.mjs')) {
  const args = process.argv.slice(2);
  const opts = { article: args.includes('--article'),
    hamza: args.includes('--hamza'), compact: args.includes('--compact') };
  const words = args.filter((a) => !a.startsWith('--'));
  for (const w of words) console.log(`${w}\t${key(w, opts)}`);
  for (const g of groups(words, opts)) {
    console.log(`SAME KEY ${g.key}: ${g.forms.join(' | ')}`);
  }
}
