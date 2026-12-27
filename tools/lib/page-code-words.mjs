// The words a built site holds in its code and can put on the screen:
// what its scripts and on-click text spell out. The review reads them
// beside the page's own words. A line the engine's own source holds is
// not the site's (engine-words.mjs), whatever file carries it.
import fs from 'node:fs';
import path from 'node:path';
import { treeOf } from './talk-guard.mjs';
import { engineSays } from './engine-words.mjs';

// one quoted string of a script, in any of the three quotes
const STRING = new RegExp(['"((?:\\\\.|[^"\\\\\\n])*)"',
  "'((?:\\\\.|[^'\\\\\\n])*)'", '`((?:\\\\.|[^`\\\\])*)`'].join('|'), 'g');
const SCRIPT = /<script\b(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/gi;
const HANDLER = /\son[a-z]+\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const JSURL = new RegExp('\\s(?:href|action)=(?:"javascript:([^"]*)"|'
  + "'javascript:([^']*)')", 'gi');
const CONTENT = /\bcontent\s*:\s*(?:"([^"]*)"|'([^']*)')/g;
const ENTITY = { '&quot;': '"', '&#34;': '"', '&#39;': "'", '&apos;': "'",
  '&amp;': '&' };

const decoded = (s) => s.replace(/&(?:quot|apos|amp|#34|#39);/g,
  (e) => ENTITY[e]);
const found = (text, re) => [...text.matchAll(re)]
  .map((m) => m.slice(1).find((g) => g !== undefined) ?? '');
// a sentence a person reads has two words; a selector or a path has not
const spoken = (s) => (s.match(/\p{L}{3,}/gu) ?? []).length > 1
  && /\s/.test(s) && !/[{};<>]|=>/.test(s);

/** Each string a script spells out; by pattern where it will not parse. */
function strings(code) {
  const out = [];
  const walk = (n) => {
    if (n.type === 'StringLiteral') out.push(n.value);
    if (n.type === 'TemplateElement') out.push(n.value.cooked ?? '');
    for (const c of Object.values(n).flat()) {
      if (typeof c?.type === 'string') walk(c);
    }
  };
  try { walk(treeOf(code)); } catch { return found(code, STRING); }
  return out;
}

const inPage = (html) => [
  ...found(html, SCRIPT),
  ...[...found(html, HANDLER), ...found(html, JSURL)].map(decoded),
].flatMap(strings);

const READ = { '.html': inPage, '.htm': inPage, '.svg': inPage,
  '.js': strings, '.mjs': strings,
  '.css': (t) => found(t, CONTENT) };

/** Each sentence the code of the built folder holds, once. */
export function codeWords(dir) {
  const files = fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => READ[path.extname(f).toLowerCase()]
      && fs.statSync(path.join(dir, f)).isFile()).sort();
  const said = files.flatMap((f) => READ[path.extname(f).toLowerCase()](
    fs.readFileSync(path.join(dir, f), 'utf8')));
  return [...new Set(said.map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => spoken(s) && !engineSays(s)))];
}
