// Check `frame`: every template carries the standard frame
// (docs/standards/hand-offs.md section 3).
import fs from 'node:fs';
import path from 'node:path';
import { problem } from './util.mjs';
import { blockProblems } from './frame-block.mjs';
import { templateLineProblems } from './frame-lines.mjs';
import { fencedBlocks } from './util.mjs';

export const OLD_HEADINGS = ['hand-off notes', 'handover', 'hand-over',
  'handoff', 'risks and open', 'open items and risks', 'risk log',
  'risks and dependencies'];
const HEADER_KEYS = ['Client', 'Version', 'Author', 'Status'];

// A document whose maker changed, whose template waits in this pack
// for the new maker's pack (org/packs.json `handedOver`).
export const handedOver = (ctx, art) => (ctx.cfg.handedOver ?? [])
  .some((h) => h.artifact === art.id && h.to === art.producer);

export function loadArtifacts(root) {
  const file = path.join(root, 'org', 'artifacts.json');
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { list: data.artifacts, error: null };
  } catch (err) {
    const error = `cannot read org/artifacts.json: ${err.message}`;
    return { list: [], error };
  }
}

// Marks each line with the index of the fenced block it sits in (0 = none).
function blockIds(lines) {
  let open = null;
  let n = 0;
  return lines.map((text) => {
    const m = /^\s*(```|~~~)/.exec(text);
    if (m && !open) { open = m[1]; n += 1; return n; }
    if (m && open === m[1]) { open = null; return 0; }
    return open ? n : 0;
  });
}

const first = (lines, re) => lines.findIndex((l) => re.test(l)) + 1;

function headerProblems(lines, art, bad) {
  const out = [];
  const head = new RegExp(`^# .*\`${art.id}\``);
  if (!first(lines, head)) {
    out.push(bad(null, `no "# " title line naming \`${art.id}\``));
  }
  for (const k of HEADER_KEYS) {
    if (!first(lines, new RegExp(`^- ${k}:`))) {
      out.push(bad(null, `header line "- ${k}:" is missing`));
    }
  }
  return out;
}

function signOffProblems(lines, art, bad) {
  const at = first(lines, /^- Sign-off:/);
  if (art.signOff === null) {
    return at ? [bad(at, `"- Sign-off:" line, but ${art.id} has no signOff`)]
      : [];
  }
  if (!at) return [bad(null, 'header line "- Sign-off:" is missing')];
  if (lines[at - 1].includes(`\`${art.signOff}\``)) return [];
  return [bad(at, `Sign-off line does not name \`${art.signOff}\``)];
}

function closingProblems(lines, bad) {
  const open = first(lines, /^## Open items\s*$/);
  const hand = first(lines, /^## Hand-off\s*$/);
  const out = [];
  if (!open) out.push(bad(null, 'section "## Open items" is missing'));
  if (!hand) out.push(bad(null, 'section "## Hand-off" is missing'));
  if (open && hand && hand < open) {
    out.push(bad(hand, '"## Hand-off" comes before "## Open items"'));
  }
  if (!hand) return out;
  const ids = blockIds(lines);
  lines.forEach((l, i) => {
    if (i + 1 > hand && ids[i] === ids[hand - 1] && /^## /.test(l)) {
      out.push(bad(i + 1, `heading "${l}" follows "## Hand-off"`));
    }
  });
  return out;
}

function oldNameProblems(lines, bad) {
  const out = [];
  lines.forEach((l, i) => {
    if (!/^#+ /.test(l)) return;
    const low = l.toLowerCase();
    const old = OLD_HEADINGS.find((h) => low.includes(h));
    if (old && !/^#+ (hand-off|open items)\s*$/i.test(l)) {
      out.push(bad(i + 1, `heading uses the old name "${old}"`));
    }
  });
  return out;
}

/** Documents no longer made whose old pool template stays on disk. */
function goneOf(root) {
  try {
    return JSON.parse(fs.readFileSync(
      path.join(root, 'org/old-pool-templates.json'), 'utf8')).gone;
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    return [];
  }
}

function fileProblems(ctx, f, art, id) {
  const bad = (line, msg) => problem('frame', ctx.show(f.rel), line, msg);
  const gone = goneOf(ctx.root).includes(id);
  if (!art) {
    return gone ? []
      : [bad(null, `no artifact "${id}" in org/artifacts.json`)];
  }
  if (gone) {
    return [bad(null, `"${id}" is made: org/old-pool-templates.json `
      + 'calls it gone')];
  }
  if (art.producer !== ctx.id) {
    if (handedOver(ctx, art)) return [];
    return [bad(null, `artifact ${id} is produced by ${art.producer}`)];
  }
  return [
    ...headerProblems(f.lines, art, bad),
    ...signOffProblems(f.lines, art, bad),
    ...closingProblems(f.lines, bad),
    ...oldNameProblems(f.lines, bad),
    ...blockProblems(ctx, f, art),
    ...templateLineProblems(ctx, f, art,
      fencedBlocks(f.lines)[0]?.lines ?? []),
  ];
}

export function checkFrame(ctx) {
  if (ctx.cfg.kind !== 'role') return [];
  const { list, error } = loadArtifacts(ctx.root);
  if (error) return [problem('frame', 'org/artifacts.json', null, error)];
  return ctx.md
    // A review is a way of judging a document, not a document: a file
    // named `review-...` is not one of the catalogue's.
    .filter((f) => /^templates\/(?!review-)[^/]+\.md$/.test(f.rel))
    .flatMap((f) => {
      const id = path.basename(f.rel, '.md');
      return fileProblems(ctx, f, list.find((a) => a.id === id), id);
    });
}
