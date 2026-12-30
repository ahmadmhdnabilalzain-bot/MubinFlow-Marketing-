// Cuts written by character range, so a file keeps its own layout.
import { parse, parseExpression } from '@babel/parser';

export const astOf = (file, text) => (/\.json$/.test(file)
  ? parseExpression(text, { ranges: true })
  : parse(text, { sourceType: 'module', errorRecovery: true,
    createImportExpressions: false, plugins: [
      ...(/\.[mc]?tsx?$/.test(file) ? ['typescript'] : []),
      ...(/\.(tsx|jsx|js)$/.test(file) ? ['jsx'] : []),
      'decorators-legacy'] }).program);

export function walk(node, visit, path = []) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, path);
  const down = [...path, node];
  for (const [key, v] of Object.entries(node)) {
    if (/comments|^loc$|^extra$/i.test(key)) continue;
    if (Array.isArray(v)) for (const c of v) walk(c, visit, down);
    else if (v && typeof v === 'object') walk(v, visit, down);
  }
}

// a list member goes with its comma and, when alone, with its line
function spanOf(text, { start: at, end, leadingComments }) {
  // a note to the type checker goes with the line it speaks about
  const note = leadingComments?.find((c) => /@ts-/.test(c.value));
  const start = note?.start ?? at;
  let to = end;
  const comma = /^[ \t]*[,;]/.exec(text.slice(to));
  if (comma) to += comma[0].length;
  let from = start;
  const lead = /[ \t]*$/.exec(text.slice(0, from))[0].length;
  const rest = /^[ \t]*(\/\/[^\n]*)?\n/.exec(text.slice(to));
  if (rest && (from - lead === 0 || text[from - lead - 1] === '\n')) {
    from -= lead;
    to += rest[0].length;
  } else if (comma) to += /^[ \t]*/.exec(text.slice(to))[0].length;
  return [from, to];
}

export function cut(text, nodes) {
  if (!nodes.length) return text;
  const spans = nodes.map((n) => spanOf(text, n)).sort((a, b) => a[0] - b[0]);
  let out = '';
  let at = 0;
  for (const [from, to] of spans) {
    if (to <= at) continue;
    out += text.slice(at, Math.max(from, at));
    at = to;
  }
  return out + text.slice(at);
}

// a JSON list must not end on the comma of a member that went
export const tidyJson = (text) => text.replace(/,(\s*[\]}])/g, '$1');
