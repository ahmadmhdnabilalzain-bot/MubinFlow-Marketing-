// What a page of the clean pool may not be: too long, too wide, or at
// odds with another page about one setting.
import fs from 'node:fs';
import path from 'node:path';

export const PAGE_LINES = 150;
export const WIDTH = 80;
/* `key: value` or `key=value` in backticks, and a CSS custom property
 * set for the whole page: in another rule it is one element's state */
const TICKED = /`(--[\w-]+|[A-Za-z][\w.-]*)\s*[:=]\s*([^`\n]+)`/g;
const ROOT_RULE = /:root\s*\{[^{}]*\}/g;
const CSS = /(--[\w-]+)\s*:\s*([^;{}`\n]+)[;}]/g;

const pagesOf = (files) => files.filter((f) => f.endsWith('.md'));
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const isCase = (rel) => rel.split('/').includes('cases');

export function sizeProblems(root, files) {
  return pagesOf(files).flatMap((rel) => {
    const lines = read(root, rel).replace(/\n$/, '').split('\n');
    const found = lines.flatMap((line, i) => (line.length > WIDTH
      ? [`${rel}:${i + 1}: line over ${WIDTH}`] : []));
    if (!isCase(rel) && lines.length > PAGE_LINES) {
      found.push(`${rel}: ${lines.length} lines, ${PAGE_LINES} at most`);
    }
    return found;
  });
}

/** One key, two values, in two different pages. Cases tell what one
 * site did, so their figures are not the pool's claims. */
export function claimProblems(root, files) {
  const claims = new Map();
  for (const rel of pagesOf(files).filter((f) => !isCase(f))) {
    const text = read(root, rel);
    const page = [...text.matchAll(ROOT_RULE)].join('\n');
    for (const found of [...text.matchAll(TICKED), ...page.matchAll(CSS)]) {
      const [, key, value] = found;
      if (value.includes(';')) continue; // a snippet, not one setting
      const at = claims.get(key) ?? new Map();
      at.set(rel, (at.get(rel) ?? new Set()).add(value.trim()));
      claims.set(key, at);
    }
  }
  return [...claims].flatMap(([key, at]) => clash(key, [...at]));
}

/** Pages that share no value for a key disagree about it. */
function clash(key, at) {
  for (const [i, [one, mine]] of at.entries()) {
    const other = at.slice(i + 1)
      .find(([, theirs]) => ![...theirs].some((v) => mine.has(v)));
    if (other) {
      return [`${key} has two values: ${[...mine][0]} (${one}), ${
        [...other[1]][0]} (${other[0]})`];
    }
  }
  return [];
}
