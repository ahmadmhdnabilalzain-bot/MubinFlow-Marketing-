// The code of a built folder as it matters: comments, white space and the
// order of attributes taken out. Two builds of the same code are
// unchanged; where the code differs, these are the lines shown to whoever
// refused the page (page-review-talk.mjs).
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
  text: (s) => s.split('\n').map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean).join('\n'),
};
const KIND = { '.html': 'html', '.htm': 'html', '.css': 'css', '.js': 'js',
  '.mjs': 'js', '.json': 'js', '.svg': 'html', '.xml': 'html',
  '.txt': 'text', '.md': 'text' };
// files a search engine or an assistant reads as they are
const TEXTS = /\.(txt|xml|md)$/i;
// the day of the build, as site-layer-files.mjs writes it in these two
const DATED = /(^|\/)llms(-full)?\.txt$/;
const DAY_LINE = /^Last updated: \d{4}-\d{2}-\d{2}\r?$/m;

/** { print, text: { file: its code tidied, or its bytes' print } } */
export function codeOf(dir) {
  const files = fs.readdirSync(dir, { recursive: true })
    .map((f) => String(f).split(path.sep).join('/'))
    .filter((f) => !JUNK.test(f)
      && fs.statSync(path.join(dir, f)).isFile()).sort();
  const text = Object.fromEntries(files.map((f) => {
    const kind = KIND[path.extname(f).toLowerCase()];
    const bytes = fs.readFileSync(path.join(dir, f));
    if (!kind) return [f, sha(bytes)];
    const read = bytes.toString('utf8');
    return [f, tidy[kind](DATED.test(f) ? read.replace(DAY_LINE, '') : read)];
  }));
  return { print: sha(JSON.stringify(text)), text };
}

// what a person or a search engine reads, shown or not
const LABEL = '\\s(?:alt|title|aria-[\\w-]+|placeholder)=';
const QUOTED = '(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))';
const ATTRS = new RegExp(LABEL + QUOTED, 'g');
const META = new RegExp('<meta\\b[^>]*(?:name|property)=["\']?'
  + '(?:description|keywords|og:|twitter:)[^>]*>', 'gi');
const LD = /<script\b[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
const plain = (s) => s.replace(/\p{Cf}/gu, '').replace(/\s+/g, ' ').trim();
const pages = (text) => Object.keys(text).filter((f) => /\.html?$/i.test(f))
  .sort();

/** Every page's text, labels, description and structured data, and each
 * text file whole. */
export function readOf(text) {
  const files = Object.keys(text).filter((f) => TEXTS.test(f)).sort()
    .map((f) => [f, plain(text[f])]);
  return JSON.stringify([files, ...pages(text).map((f) => {
    const html = text[f];
    const words = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]*>/g, ' ');
    return [f, plain(words), [...html.matchAll(ATTRS)]
      .map((m) => plain(m[1] ?? m[2] ?? m[3])),
    html.match(META) ?? [], [...html.matchAll(LD)].map((m) => plain(m[1]))];
  })]);
}

// code a browser runs or lays out; every other file it shows
const CODE = /\.(html?|css|m?js|json|txt|xml|webmanifest|map|md)$/i;
const VAL = '("[^"]*"|\'[^\']*\'|[^\\s>]+)';
const SHOWN = new RegExp('<(?:img|video|audio|source|image|use|input)\\b[^>]*?'
  + '\\s(?:src|srcset|poster|href|xlink:href)=' + VAL, 'gi');
const URLS = /url\(\s*([^)]*?)\s*\)|<img\b[^>]*\ssrcset=("[^"]*"|'[^']*')/gi;
const ref = (s) => String(s).replace(/^["']|["']$/g, '').replace(/^\.\//, '');

/** Each picture, film, font and drawing by its bytes, and what the pages
 * and styles name to show. */
export function assetsOf(text) {
  const files = Object.keys(text).filter((f) => !CODE.test(f)).sort()
    .map((f) => [f, text[f]]);
  const named = Object.keys(text).filter((f) => CODE.test(f)).sort()
    .flatMap((f) => [...text[f].matchAll(SHOWN), ...text[f].matchAll(URLS)]
      .map((m) => ref(m[1] ?? m[2])));
  return JSON.stringify([files, named]);
}

/** True where what is read or shown differs, whatever the pictures say. */
export const otherwise = (was, now) => readOf(was) !== readOf(now)
  || assetsOf(was) !== assetsOf(now);

// lines shown, characters of one, and how large a file is still compared
const MOST = 60;
const WIDE = 300;
const CELLS = 4e6;

/** The lines only one of `a` and `b` has, in order, or null past CELLS. */
function hunks(a, b) {
  let head = 0;
  while (head < a.length && a[head] === b[head]) head += 1;
  let tail = 0;
  while (tail < Math.min(a.length, b.length) - head
    && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail += 1;
  const [x, y] = [a, b].map((l) => l.slice(head, l.length - tail));
  if (x.length * y.length > CELLS) return null;
  const kept = Array.from({ length: x.length + 1 },
    () => new Uint32Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i -= 1) {
    for (let j = y.length - 1; j >= 0; j -= 1) {
      kept[i][j] = x[i] === y[j] ? kept[i + 1][j + 1] + 1
        : Math.max(kept[i + 1][j], kept[i][j + 1]);
    }
  }
  const out = [];
  let [i, j, gone, came] = [0, 0, [], []];
  const close = () => {
    if (gone.length || came.length) out.push({ gone, came });
    [gone, came] = [[], []];
  };
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) {
      close();
      i += 1;
      j += 1;
    } else if (j >= y.length
      || (i < x.length && kept[i + 1][j] >= kept[i][j + 1])) {
      gone.push(x[i]);
      i += 1;
    } else {
      came.push(y[j]);
      j += 1;
    }
  }
  close();
  return out;
}

/** `line` cut to the room around where it differs from `other`; `whole`
 * false where the difference itself does not fit. */
function around(line, other) {
  if (line.length <= WIDE) return { shown: line, whole: true };
  if (other === undefined) return { shown: line.slice(0, WIDE), whole: false };
  let p = 0;
  while (p < line.length && line[p] === other[p]) p += 1;
  let q = 0;
  while (q < Math.min(line.length, other.length) - p
    && line[line.length - 1 - q] === other[other.length - 1 - q]) q += 1;
  const from = Math.max(0, p - 80);
  return { shown: `…${line.slice(from, from + WIDE)}…`,
    whole: line.length - q <= from + WIDE };
}

/** { text, complete }: the lines that differ, file by file; `complete`
 * false where anything of them is left out. */
export function codeLines(was, now) {
  const out = [];
  let complete = true;
  for (const f of new Set([...Object.keys(was), ...Object.keys(now)])) {
    if (was[f] === now[f]) continue;
    const got = hunks(...[was, now].map((x) => (x[f] ?? '').split('\n')));
    if (!got) {
      complete = false;
      continue;
    }
    out.push(`--- ${f}`);
    for (const { gone, came } of got) {
      for (const [mark, lines, others] of [['-', gone, came],
        ['+', came, gone]]) {
        lines.forEach((l, i) => {
          const cut = around(l, others[i]);
          complete &&= cut.whole;
          out.push(`${mark} ${cut.shown}`);
        });
      }
    }
  }
  return { text: out.slice(0, MOST).join('\n'),
    complete: complete && out.length <= MOST };
}

// what is read in one asking, and how many askings at most
const PART = 60;
const PARTS = 5;

/** `line` whole, in pieces that each fit the room. */
const pieces = (line) => Array.from(
  { length: Math.ceil(line.length / WIDE) || 1 },
  (_, i) => line.slice(i * WIDE, (i + 1) * WIDE));

/** Every differing line of the text files, none cut: { parts, files,
 * tooLong } where `tooLong` says five parts do not hold them. */
export function textParts(was, now) {
  const files = [...new Set([...Object.keys(was), ...Object.keys(now)])]
    .filter((f) => TEXTS.test(f) && was[f] !== now[f]).sort();
  const lines = [];
  let whole = true;
  for (const f of files) {
    const got = hunks(...[was, now].map((x) => (x[f] ?? '').split('\n')));
    if (!got) {
      whole = false;
      continue;
    }
    lines.push(`--- ${f}`);
    for (const { gone, came } of got) {
      for (let i = 0; i < Math.max(gone.length, came.length); i += 1) {
        for (const [mark, l] of [['-', gone[i]], ['+', came[i]]]) {
          if (l === undefined) continue;
          lines.push(...pieces(l).map((x) => `${mark} ${x}`));
        }
      }
    }
  }
  const parts = Array.from({ length: Math.ceil(lines.length / PART) },
    (_, i) => lines.slice(i * PART, (i + 1) * PART).join('\n'));
  return { parts, files, tooLong: !whole || parts.length > PARTS };
}
