// Check `citations` and the tag counters for the summary.
import { problem, unfenced } from './util.mjs';

function scanFile(ctx, file, ids, cited) {
  const out = [];
  for (const { n, text } of unfenced(file.lines)) {
    for (const m of text.matchAll(/\[(S\d+)\]/g)) {
      cited.add(m[1]);
      if (!ids.has(m[1])) {
        out.push(problem('citations', ctx.show(file.rel), n,
          `cites ${m[1]}, which is not in sources.md`));
      }
    }
  }
  return out;
}

export function checkCitations(ctx, sources) {
  const ids = new Set(sources.map((s) => s.id));
  const cited = new Set();
  const out = [];
  for (const f of ctx.md) {
    if (f.rel !== 'sources.md') out.push(...scanFile(ctx, f, ids, cited));
  }
  for (const s of sources) {
    if (cited.has(s.id)) continue;
    out.push(problem('citations', ctx.show('sources.md'), s.line,
      `${s.id} is never cited in the pack`));
  }
  return out;
}

export function countTags(ctx) {
  const count = { judgment: 0, unverified: 0 };
  for (const f of ctx.md) {
    for (const { text } of unfenced(f.lines)) {
      count.judgment += text.split('[judgment]').length - 1;
      count.unverified += text.split('[unverified]').length - 1;
    }
  }
  return count;
}
