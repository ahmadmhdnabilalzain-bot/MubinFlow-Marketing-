#!/usr/bin/env node
// A claim stands on a page that was opened. A source whose entry says
// "nothing confirmed", or rests on a search summary or excerpt, may be
// cited only where the same paragraph or list item says [unverified].
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORDS = new RegExp('search[- ](result )?(summar|excerpt|snippet'
  + '|listing|results only)|page not opened|supports: nothing|nothing confirmed'
  + '|excerpts? only|excerpts? read\\)|\\(excerpt\\)', 'i');

export function isUnopened(entry) {
  return WORDS.test(entry.replace(/\s+/g, ' '));
}

export function unopenedIds(sourcesText) {
  return new Set(sourcesText.split(/^## /m).slice(1)
    .filter(isUnopened).map((e) => e.split('\n')[0].trim()));
}

// Paragraphs, table rows and list items: the reach of one [unverified].
export function blocks(text) {
  return text.split(/\n\s*\n|\n(?=\s*(?:[-*|]|\d+\.)\s)|\n(?=#)/);
}

function pages(dir) {
  return fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.md') && path.basename(f) !== 'sources.md');
}

export function check(root = ROOT) {
  const found = new Set();
  const skills = path.join(root, 'skills');
  for (const pack of fs.readdirSync(skills)) {
    const sources = path.join(skills, pack, 'sources.md');
    if (!fs.existsSync(sources)) continue;
    const bad = unopenedIds(fs.readFileSync(sources, 'utf8'));
    for (const page of pages(path.join(skills, pack))) {
      const text = fs.readFileSync(path.join(skills, pack, page), 'utf8');
      for (const block of blocks(text)) {
        if (block.includes('[unverified')) continue;
        for (const [, id] of block.matchAll(/\b(S\d+)\b(?=[\],])/g)) {
          if (bad.has(id)) found.add(`skills/${pack}/${page}: ${id}`);
        }
      }
    }
  }
  return [...found].sort();
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = check();
  for (const line of found) console.log(line);
  console.log(found.length ? `${found.length} claims on unopened sources`
    : 'sources opened: ok');
  process.exit(found.length ? 1 : 0);
}
