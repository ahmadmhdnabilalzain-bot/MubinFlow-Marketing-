// The words a built site holds in its code and can put on the screen:
// what its scripts and on-click text spell out. The review reads them
// beside the page's own words. The runtime our builder wrote is engine
// code, known by its bytes (web-split.mjs): its lines are not the site's.
import fs from 'node:fs';
import path from 'node:path';
import { builtByUs, sri } from './web-split.mjs';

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

const inPage = (html) => [
  ...found(html, SCRIPT),
  ...[...found(html, HANDLER), ...found(html, JSURL)].map(decoded),
].flatMap((code) => found(code, STRING));

const READ = { '.html': inPage, '.htm': inPage, '.svg': inPage,
  '.js': (t) => found(t, STRING), '.mjs': (t) => found(t, STRING),
  '.css': (t) => found(t, CONTENT) };

const TAG = /<script src="(mf-[\w-]+\.js)" defer\s+integrity="([^"]+)"/g;

/** The builder's own tags whose runtime its record does not know: an older
 * builder's build, or a lost record. Its lines cannot be told from the
 * site's, so none is judged: it is to be built again. */
function unknownRuntime(dir, files) {
  const at = (f) => path.join(dir, f);
  return files.filter((f) => /\.html?$/i.test(f))
    .flatMap((f) => [...fs.readFileSync(at(f), 'utf8').matchAll(TAG)]
      .map(([, src, hash]) => [path.join(path.dirname(f), src), hash]))
    .filter(([file, hash]) => fs.existsSync(at(file))
      && sri(fs.readFileSync(at(file))) === hash
      && !builtByUs(fs.readFileSync(at(file))))
    .map(([file]) => file);
}

/** Each sentence the code of the built folder holds, once. */
export function codeWords(dir) {
  const ours = (f) => builtByUs(fs.readFileSync(path.join(dir, f)));
  const files = fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => READ[path.extname(f).toLowerCase()]
      && fs.statSync(path.join(dir, f)).isFile()).sort();
  const lost = unknownRuntime(dir, files);
  if (lost.length) {
    throw Object.assign(new Error('build it again: the builder has no record '
      + `of ${lost.join(', ')}`), { rebuild: true });
  }
  const said = files.filter((f) => !ours(f))
    .flatMap((f) => READ[path.extname(f).toLowerCase()](
    fs.readFileSync(path.join(dir, f), 'utf8')));
  return [...new Set(said.map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(spoken))];
}
