// Check `examples`: a finished example keeps its template's contract
// (hand-offs standard, section 3).
import fs from 'node:fs';
import path from 'node:path';
import {
  problem, unfenced, fencedBlocks, headings,
} from './util.mjs';
import { loadArtifacts, handedOver } from './frame.mjs';
import {
  STATUS_WORDS, loadCatalogue, reviewsProblems, builtFromProblems,
} from './frame-lines.mjs';
import { heldBy } from './held-packs.mjs';

const KEYS = ['Client', 'Version', 'Author', 'Status', 'Sign-off'];

const isExample = (f) => /^examples\/[^/]+\.md$/.test(f.rel);

const firstTitle = (f) =>
  unfenced(f.lines).find((e) => /^# /.test(e.text));

// The artifact named in backticks by the first "# " line, or null.
function titleId(f, arts) {
  const ids = [...(firstTitle(f)?.text ?? '').matchAll(/`([^`]+)`/g)]
    .map((m) => m[1]);
  return arts.find((a) => ids.includes(a.id)) ?? null;
}

// The longest own artifact id found in the file name on hyphen bounds.
function nameId(f, own) {
  const base = `-${path.basename(f.rel, '.md')}-`;
  return own.filter((a) => base.includes(`-${a.id}-`))
    .sort((a, b) => b.id.length - a.id.length)[0] ?? null;
}

export function classify(ctx) {
  const { list } = loadArtifacts(ctx.root);
  const own = list.filter((a) => a.producer === ctx.id);
  const out = { artifacts: [], others: [], own };
  if (ctx.cfg.kind !== 'role') return out;
  for (const f of ctx.md.filter(isExample)) {
    const art = titleId(f, list);
    const named = art ? null : nameId(f, own);
    if (art || named) out.artifacts.push({ f, art: art ?? named, named });
    else out.others.push(f.rel);
  }
  return out;
}

const headerLine = (lines, key) =>
  lines.find((e) => e.text.startsWith(`- ${key}:`));
const ids = (e) => (e ? [...e.text.matchAll(/`([^`]+)`/g)].map((m) => m[1])
  .join(',') : '');

function headingProblems(tpl, ex, bad) {
  const want = headings(tpl);
  const got = headings(ex);
  const n = Math.max(want.length, got.length);
  for (let i = 0; i < n; i += 1) {
    if (want[i]?.key === got[i]?.key) continue;
    return [bad(got[i]?.n ?? null, `heading ${i + 1} differs: template has `
      + `"${want[i]?.key ?? 'nothing'}", example has "${got[i]?.key
      ?? 'nothing'}" (template ${want.length} headings, example `
      + `${got.length})`)];
  }
  return [];
}

function headerProblems(tpl, ex, bad) {
  const out = [];
  for (const k of KEYS) {
    const a = headerLine(tpl, k);
    const b = headerLine(ex, k);
    if (a && !b) out.push(bad(null, `header line "- ${k}:" is missing`));
    if (!a && b) out.push(bad(b.n, `"- ${k}:" is not in the template`));
    if (a && b && ['Author', 'Sign-off'].includes(k) && ids(a) !== ids(b)) {
      out.push(bad(b.n, `${k} names ${ids(b) || 'no id'}; template names `
        + `${ids(a) || 'no id'}`));
    }
  }
  return out;
}

function valueProblems(ex, bad) {
  const out = [];
  const end = ex.findIndex((e) => /^## /.test(e.text));
  const head = end < 0 ? ex : ex.slice(0, end);
  for (const e of head.filter((x) => /^- [^:]+:/.test(x.text))) {
    const value = e.text.replace(/^- [^:]+:/, '');
    if (/<[^>]+>/.test(value)) out.push(bad(e.n, 'value is a placeholder'));
  }
  const st = headerLine(ex, 'Status');
  const word = st?.text.replace(/^- Status:/, '').trim().toLowerCase();
  if (st && !/<[^>]+>/.test(st.text) && !STATUS_WORDS.includes(word)) {
    out.push(bad(st.n, word === 'pending' ? 'Status "pending" is a '
      + 'placeholder' : `Status "${word}" is not a standard status word`));
  }
  return out;
}

function titleProblems(f, art, bad) {
  const t = firstTitle(f);
  if (t && t.text.includes(`\`${art.id}\``)) return [];
  return [bad(t?.n ?? null, `finished artifact ${art.id} does not start `
    + 'with the standard title line')];
}

function oneExample(ctx, { f, art, named }) {
  const bad = (line, msg) => problem('examples', ctx.show(f.rel), line, msg);
  const tplFile = ctx.md.find((t) => t.rel === `templates/${art.id}.md`);
  if (handedOver(ctx, art)) return [];
  if (art.producer !== ctx.id || !tplFile) {
    return [bad(null, `${art.id} is not an artifact this pack produces `
      + 'with a template')];
  }
  const block = fencedBlocks(tplFile.lines)[0];
  if (!block) return [bad(null, `template ${art.id} has no fenced block`)];
  const ex = unfenced(f.lines);
  return [
    ...(named ? titleProblems(f, art, bad) : []),
    ...headingProblems(block.lines, ex, bad),
    ...headerProblems(block.lines, ex, bad),
    ...valueProblems(ex, bad),
    ...reviewsProblems(ex, art, bad),
    ...builtFromProblems(ex, art, loadCatalogue(ctx.root).arts, bad),
  ];
}

// The finished examples a shared pack this agent holds keeps for it.
function heldExamples(root, id) {
  let packs = {};
  try {
    packs = JSON.parse(fs.readFileSync(path.join(root, 'org',
      'packs.json'), 'utf8')).packs;
  } catch {
    return [];
  }
  // each as its name and title line, which name the artifact
  return heldBy(packs, id).flatMap((p) => {
    const dir = path.join(root, 'skills', p, 'examples');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).map((f) => ({ file: f, title: fs
      .readFileSync(path.join(dir, f), 'utf8').split('\n')
      .find((l) => l.startsWith('# ')) ?? '' }));
  });
}

function missingExamples(ctx, found) {
  if (ctx.cfg.kind !== 'role') return [];
  const have = new Set(found.artifacts.map((x) => x.art.id));
  const held = heldExamples(ctx.root, ctx.id);
  const missing = found.own.filter((a) => !have.has(a.id)
    && !held.some((e) => e.title.includes(`\`${a.id}\``)
      || `-${e.file.slice(0, -3)}-`.includes(`-${a.id}-`)));
  return missing.map((a) => problem(
    'examples', ctx.show('examples'), null,
    `no finished example for artifact ${a.id}`));
}

export function checkExamples(ctx) {
  const found = classify(ctx);
  return [
    ...found.artifacts.flatMap((x) => oneExample(ctx, x)),
    ...missingExamples(ctx, found),
  ];
}

export const notArtifacts = (ctx) => classify(ctx).others.map(
  (rel) => path.posix.join(ctx.show('.'), rel));
