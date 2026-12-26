// The code of a built folder as it matters: comments, white space and the
// order of attributes taken out. Two builds of the same code are
// unchanged; where the code differs, these are the lines shown to whoever
// refused the page (page-review-code.mjs).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
// files a computer leaves behind, which no visitor is given
const JUNK = /(^|\/)(\.DS_Store|Thumbs\.db)$/;
const ATTR = /[^\s=/>"']+(\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
// a value in quotes, or bare
const VALUE = '(?:"[^"]*"|\'[^\']*\'|[^\\s>]+)';
const TAG = new RegExp('<([a-zA-Z][\\w:-]*)((?:\\s+[^\\s=/>"\']+(?:\\s*=\\s*'
  + `${VALUE})?)*)\\s*\\/?>`, 'g');

const tidy = {
  html: (s) => s.replace(/<!--[\s\S]*?-->/g, '')
    .replace(TAG, (_m, tag, attrs) => `<${[tag, ...(attrs.match(ATTR) ?? [])
      .sort()].join(' ')}>`)
    .replace(/\s+/g, ' ').replace(/> </g, '><').trim()
    .replace(/></g, '>\n<'),
  css: (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')
    .replace(/ ?([{};:,]) ?/g, '$1').trim().replace(/([{}])/g, '$1\n'),
  js: (s) => s.replace(/^\s*\/\/.*$/gm, '').replace(/^\s*\/\*[\s\S]*?\*\//gm,
    '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n'),
};
const KIND = { '.html': 'html', '.htm': 'html', '.css': 'css', '.js': 'js',
  '.mjs': 'js', '.json': 'js', '.svg': 'html' };

/** { print, text: { file: its code tidied, or its bytes' print } } */
export function codeOf(dir) {
  const files = fs.readdirSync(dir, { recursive: true })
    .map((f) => String(f).split(path.sep).join('/'))
    .filter((f) => !JUNK.test(f)
      && fs.statSync(path.join(dir, f)).isFile()).sort();
  const text = Object.fromEntries(files.map((f) => {
    const kind = KIND[path.extname(f).toLowerCase()];
    const bytes = fs.readFileSync(path.join(dir, f));
    return [f, kind ? tidy[kind](bytes.toString('utf8')) : sha(bytes)];
  }));
  return { print: sha(JSON.stringify(text)), text };
}

const MOST = 60;

/** The lines one build has and the other has not, file by file. */
export function codeLines(was, now) {
  const out = [];
  for (const f of new Set([...Object.keys(was), ...Object.keys(now)])) {
    if (was[f] === now[f]) continue;
    const [a, b] = [was, now].map((x) => (x[f] ?? '').split('\n'));
    const [had, has] = [new Set(a), new Set(b)];
    out.push(`--- ${f}`, ...a.filter((l) => !has.has(l)).map((l) => `- ${l}`),
      ...b.filter((l) => !had.has(l)).map((l) => `+ ${l}`));
  }
  return out.slice(0, MOST).map((l) => l.slice(0, 300)).join('\n');
}
