#!/usr/bin/env node
// Spoken words against the :30 and :15 budgets, and the contact route.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const BUDGET = {
  en: { 30: { aim: 65, max: 75 }, 15: { aim: 33, max: 37 } },
  ar: { 30: { aim: 52, max: 52 }, 15: { aim: 26, max: 26 } },
};

export function spokenText(script) {
  return script.split('\n')
    .filter((l) => !/^\s*(SFX|MUSIC|TAG NOTE|NOTE)\s*:/i.test(l))
    .join(' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\b[A-Z][A-Z ]{2,}:/g, ' ')
    .replace(/(^|\s)[؀-ۿ]{2,8}:/g, ' ');
}

export function wordCount(script) {
  return spokenText(script).split(/\s+/).filter((w) => /\S/.test(w)).length;
}

export function routeCount(script, route) {
  const t = spokenText(script).toLowerCase();
  return t.split(route.toLowerCase()).length - 1;
}

export function otherRoutes(script, route) {
  const t = spokenText(script).replace(new RegExp(route, 'gi'), ' ');
  return t.match(/\b\d[\d -]{5,}\d\b|www\.\S+|\S+\.(com|ae)\b/gi) ?? [];
}

export function check({ script, route, length, lang = 'en' }) {
  const b = BUDGET[lang][length];
  const words = wordCount(script);
  const times = routeCount(script, route);
  const others = otherRoutes(script, route);
  return { words, aim: b.aim, max: b.max, overMax: words > b.max,
    overAim: words > b.aim, route: times, saidTwice: times >= 2,
    otherRoutes: others };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, route, length, lang] = process.argv.slice(2);
  const r = check({ script: fs.readFileSync(file, 'utf8'), route,
    length: Number(length), lang });
  console.log(JSON.stringify(r, null, 2));
}
