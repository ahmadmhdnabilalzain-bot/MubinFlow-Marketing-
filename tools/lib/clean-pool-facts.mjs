// What facts.json and times.json say, held against the cases.
import { says, section, tableRows } from './clean-pool-cites.mjs';

export const KINDS = ['loader', 'page', 'scene', 'hover', 'text', 'menu'];

/** The first "1.2 s" or "1 to 2 s" of a cell, as [low, high]. */
export function seconds(value) {
  const found = /(\d+(?:\.\d+)?)(?:\s*(?:to|-)\s*(\d+(?:\.\d+)?))?\s*s\b/
    .exec(value);
  if (!found) return null;
  return [Number(found[1]), Number(found[2] ?? found[1])];
}

export const speed = (text) => tableRows(section(text, 5)).slice(1);

/** Figures or times kept for a case that is gone, or under no kind. */
function strayProblems(data) {
  const out = [];
  for (const [file, list] of [['facts.json', data.facts.cases],
    ['times.json', data.times]]) {
    for (const slug of Object.keys(list).filter((s) => !data.cases[s])) {
      out.push(`${file}: ${slug}: no such case`);
    }
  }
  for (const [slug, picks] of Object.entries(data.times)) {
    for (const kind of Object.keys(picks).filter((k) => !KINDS.includes(k))) {
      out.push(`${slug}: unknown kind "${kind}" in times.json`);
    }
  }
  return out;
}

export function factProblems(data) {
  const out = strayProblems(data);
  for (const [slug, text] of Object.entries(data.cases)) {
    const fact = data.facts.cases[slug];
    if (!fact) { out.push(`${slug}: not in facts.json`); continue; }
    for (const key of ['load', 'first', 'head', 'body', 'one']) {
      if (fact[key] && !says(text.replace(/\s+/g, ' '), fact[key])) {
        out.push(`${slug}: "${fact[key]}" is not in the case`);
      }
    }
    for (const name of Object.values(data.times[slug] ?? {}).flat()) {
      const hits = speed(text).filter((r) => r[0].startsWith(name));
      if (hits.length !== 1) {
        out.push(`${slug}: speed row "${name}" found ${hits.length}`);
      } else if (['timed', 'study'].includes(hits[0].at(-1))
        && !seconds(hits[0][2])) {
        out.push(`${slug}: speed row "${name}" has no readable seconds`);
      }
    }
    const body = [4, 5, 6, 7, 8].map((i) => section(text, i)).join(' ');
    for (const word of data.facts.absent) {
      if (body.toLowerCase().includes(word)) out.push(`${slug}: has ${word}`);
    }
  }
  return out;
}
