#!/usr/bin/env node
// Flags phrases in a review reply that adopt the reviewer's own account.
// Run: node reply-lint.mjs "<draft reply>"   (English and Arabic)
import { pathToFileURL } from 'node:url';

export const PHRASES = {
  en: ['your visit', 'your experience', 'your time with us',
    'the wait you had', 'the wait was longer', 'sorry for the wait',
    'your treatment', 'your appointment', 'when you came'],
  ar: ['زيارتكم', 'زيارتك', 'تجربتكم', 'تجربتك', 'وقتكم معنا',
    'وقتك معنا', 'انتظاركم', 'انتظارك', 'نأسف لطول الانتظار',
    'علاجكم', 'موعدكم'],
};

function norm(text) {
  return String(text).toLowerCase().replace(/[ً-ْـ]/g, '')
    .replace(/\s+/g, ' ');
}

export function lintReply(text) {
  const t = norm(text);
  const hits = [];
  for (const lang of Object.keys(PHRASES)) {
    for (const p of PHRASES[lang]) {
      if (t.includes(norm(p))) hits.push({ lang, phrase: p });
    }
  }
  return hits;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const hits = lintReply(process.argv.slice(2).join(' '));
  if (hits.length === 0) console.log('clean');
  else {
    for (const h of hits) console.log(`strike (${h.lang}): ${h.phrase}`);
    process.exit(1);
  }
}
