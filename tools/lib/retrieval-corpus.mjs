// Every section of every knowledge pack, with its id, free metadata
// and label (W-RETRIEVAL): the corpus the retrieval score and the step
// record read. It is cut from the same generated index the runner
// reads (knowledge-index/), so the ids are those of the real search.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf, indexHash } from './knowledge-search.mjs';
import { INDEX_DIR } from './knowledge-index.mjs';
import { headingPaths, labelOf, metaOf } from './knowledge-meta.mjs';
import { packServices, resolve } from './pool-packs.mjs';
import { flatten, loadPool } from './knowledge-pool.mjs';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// The services of a file: its pack's, narrowed by the file rows of 4on.
function fileServices(root, pack, rel, base) {
  const f = path.join(root, 'org/pack-file-services.json');
  const rows = fs.existsSync(f) ? read(f).packs?.[pack] ?? [] : [];
  const row = rows.find((r) => r.files.includes(rel));
  if (!row) return base;
  const only = resolve(row.services);
  return base.filter((s) => only.includes(s));
}

/** The segment of every pool source, by path from the root. */
function segments(root) {
  const out = new Map();
  for (const f of flatten(loadPool(root).tree)) out.set(f.path, f.segment);
  return out;
}

/** One section's id: its file and its heading path. Two sections with
 * one heading path in a file get "~2", "~3"... */
export function sectionId(file, headPath, seen) {
  const base = `${file}#${headPath.join(' > ')}`;
  const n = (seen.get(base) ?? 0) + 1;
  seen.set(base, n);
  return n === 1 ? base : `${base}~${n}`;
}

function fileDocs(ctx, pack, dir, f) {
  const rel = dir === '' ? f.file : `${dir}/${f.file}`;
  const file = `${pack}/${rel}`;
  const text = fs.readFileSync(path.join(ctx.root, 'skills', pack, rel),
    'utf8');
  if (indexHash(text) !== f.hash) {
    throw new Error(`the knowledge index is out of date for ${file}; `
      + 'run npm run gen');
  }
  const lines = text.split('\n');
  if (lines.at(-1) === '') lines.pop();
  const file0 = fileContext(text);
  const rows = f.sections[0]?.[0] === 1 ? f.sections
    : [[1, 0, ''], ...f.sections];
  const paths = headingPaths(rows);
  const seen = new Map();
  const base = ctx.services[pack.split('/').at(-1)] ?? [];
  const services = fileServices(ctx.root, pack.split('/').at(-1), rel, base);
  const segment = ctx.segment.get(`skills/${file}`) ?? '';
  return rows.map(([start, level], i) => {
    const end = (rows[i + 1]?.[0] ?? lines.length + 1) - 1;
    const body = lines.slice(start - 1, end).join('\n');
    const headPath = paths[i];
    const meta = metaOf({ pack, rel, headPath, services, segment,
      agents: ctx.owners[pack] ?? [] });
    const d = { id: sectionId(file, headPath, seen), path: file, pack, rel,
      heading: level === 0 ? '' : headPath.at(-1) ?? '', headPath,
      tags: f.tags, text: body, start, end, meta,
      label: labelOf(meta, headPath) };
    d.ctx = contextOf(meta, file0, headPath);
    d.esha = hashOf(embedText(d));
    return d;
  }).filter((d) => d.text.trim() !== '');
}

/** The text a section is embedded and reranked as: its own context
 * (pack, file title, heading path, service and segment, the file's first
 * summary line), then its body. Made from the files and the maps alone,
 * no model. The model reads the first 128 to 256 tokens, so 900
 * characters is enough. */
export const embedText = (d) => `${d.ctx}\n${d.text}`.slice(0, 900);

/** The file's title (its first heading) and its first summary line. */
export function fileContext(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const body = lines[0] === '---' ? lines.slice(lines.indexOf('---', 1) + 1)
    : lines;
  const title = (body.find((l) => /^#\s/.test(l)) ?? '').replace(/^#+\s*/, '');
  const prose = body.find((l) => !/^[#>|`\-=*!<\d[]/.test(l)
    && !/^Verified:/.test(l) && l.length > 12) ?? '';
  return { title: title.slice(0, 90), summary: prose.slice(0, 160) };
}

/** The context line of one section. */
export function contextOf(meta, file, headPath) {
  return [meta.pack, file.title, headPath.join(' > '),
    meta.services.length <= 3 ? meta.services.join(' ') : 'all services',
    meta.segment, file.summary].filter(Boolean).join(' | ');
}

const CACHE = new Map();

/** All sections of all packs: [{ id, path, pack, heading, tags, text,
 * start, end, meta, label }]. Cached for the process. */
export function loadCorpus(root = REPO) {
  if (CACHE.has(root)) return CACHE.get(root);
  const ctx = { root, services: packServices(root),
    segment: segments(root), owners: loadPool(root).owners ?? {} };
  const dir = path.join(root, INDEX_DIR);
  const docs = fs.readdirSync(dir).filter((n) => n.endsWith('.json'))
    .sort().flatMap((n) => {
      const idx = read(path.join(dir, n));
      return idx.dirs.flatMap((d) => d.files.flatMap((f) => fileDocs(ctx,
        idx.pack, d.dir, f)));
    });
  CACHE.set(root, docs);
  return docs;
}

/** The corpus by "<path>:<first line>", to add ids, metadata and labels
 * to sections another reader (the runner) has cut from the same index. */
export function corpusLookup(root = REPO) {
  return new Map(loadCorpus(root).map((d) => [`${d.path}:${d.start}`, d]));
}
