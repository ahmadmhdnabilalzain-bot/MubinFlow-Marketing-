// Detector factories for the line-level bans (4sh). A rule is a pattern
// and a reason; comments are skipped unless asked for.
import { isCommentLine, lineIndex } from './ui-bans-css.mjs';

export function linePattern(re, why, { comments = false } = {}) {
  return ({ text }) => {
    const out = [];
    text.split('\n').forEach((l, i) => {
      if (!comments && isCommentLine(l)) return;
      const m = re.exec(l);
      if (m) out.push({ line: i + 1, why: typeof why === 'function'
        ? why(m) : why });
    });
    return out;
  };
}

// Every tag matching `open` that fails `ok` (attribute checks on a tag).
export function tagRule(open, ok, why) {
  return ({ text }) => {
    const at = lineIndex(text);
    const out = [];
    for (const m of text.matchAll(open)) {
      if (!ok(m[0])) out.push({ line: at(m.index), why });
    }
    return out;
  };
}

// The whole file breaches when `has` matches and `needs` does not.
export function fileNeeds(has, needs, why) {
  return ({ text }) => {
    const m = has.exec(text);
    if (!m || needs.test(text)) return [];
    return [{ line: lineIndex(text)(m.index), why }];
  };
}
