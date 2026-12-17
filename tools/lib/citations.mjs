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

// LEDGER 3g: a line that states a changeable fact (a limit, price, fee,
// penalty or law with a number) carries [S#], [judgment] or [unverified]
// on that line or in its paragraph.
const FACT_WORD = new RegExp('\\b(limits?|maximum|minimum|max|min|prices?'
  + '|fees?|fines?|penalt(y|ies)|law|decree|cap|quota|costs?)\\b', 'i');
const FACT_NUM = new RegExp('\\d[\\d,.]*\\s?(%|AED|USD|characters?|chars'
  + '|MB|GB|seconds?|minutes?|hours?|days?|px|words?)|AED\\s?\\d'
  + '|\\$\\s?\\d|Federal (Decree-)?Law No', 'i');
const TAG = /\[(S\d+|judgment|unverified)\]/;

function paragraphs(lines) {
  const out = [];
  let cur = [];
  for (const l of unfenced(lines)) {
    if (l.text.trim() === '') {
      if (cur.length) out.push(cur);
      cur = [];
    } else cur.push(l);
  }
  if (cur.length) out.push(cur);
  return out;
}

export function checkUntaggedFacts(ctx) {
  const out = [];
  for (const f of ctx.md) {
    if (f.rel === 'sources.md') continue;
    for (const para of paragraphs(f.lines)) {
      if (para.some((l) => TAG.test(l.text))) continue;
      for (const { n, text } of para) {
        if (/^\s*#/.test(text) || !FACT_WORD.test(text)) continue;
        if (!FACT_NUM.test(text)) continue;
        out.push(problem('citations', ctx.show(f.rel), n,
          'states a limit, price or law with no [S#], [judgment] '
          + 'or [unverified] tag in its paragraph'));
      }
    }
  }
  return out;
}
