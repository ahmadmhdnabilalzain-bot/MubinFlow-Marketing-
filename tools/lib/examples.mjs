// Check `examples`: a finished example keeps its template's contract
// (hand-offs standard, section 3).
import path from 'node:path';
import {
  problem, unfenced, fencedBlocks, headings,
} from './util.mjs';
import { loadArtifacts } from './frame.mjs';
import {
  STATUS_WORDS, loadCatalogue, reviewsProblems, builtFromProblems,
} from './frame-lines.mjs';

const KEYS = ['Client', 'Version', 'Author', 'Status', 'Sign-off'];

const isExample = (f) => /^examples\/[^/]+\.md$/.test(f.rel);

// The artifact an example is, from its first "# " line, or null.
function titleId(f, arts) {
  const t = unfenced(f.lines).find((e) => /^# /.test(e.text));
  const ids = [...(t?.text ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  return arts.find((a) => ids.includes(a.id)) ?? null;
}

export function classify(ctx) {
  const { list } = loadArtifacts(ctx.root);
  const out = { artifacts: [], others: [] };
  if (ctx.cfg.kind !== 'role') return out;
  for (const f of ctx.md.filter(isExample)) {
    const art = titleId(f, list);
    if (art) out.artifacts.push({ f, art });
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

function oneExample(ctx, { f, art }) {
  const bad = (line, msg) => problem('examples', ctx.show(f.rel), line, msg);
  const tplFile = ctx.md.find((t) => t.rel === `templates/${art.id}.md`);
  if (art.producer !== ctx.id || !tplFile) {
    return [bad(null, `${art.id} is not an artifact this pack produces `
      + 'with a template')];
  }
  const block = fencedBlocks(tplFile.lines)[0];
  if (!block) return [bad(null, `template ${art.id} has no fenced block`)];
  const ex = unfenced(f.lines);
  return [
    ...headingProblems(block.lines, ex, bad),
    ...headerProblems(block.lines, ex, bad),
    ...valueProblems(ex, bad),
    ...reviewsProblems(ex, art, bad),
    ...builtFromProblems(ex, art, loadCatalogue(ctx.root).arts, bad),
  ];
}

export function checkExamples(ctx) {
  return classify(ctx).artifacts.flatMap((x) => oneExample(ctx, x));
}

export const notArtifacts = (ctx) => classify(ctx).others.map(
  (rel) => path.posix.join(ctx.show('.'), rel));
