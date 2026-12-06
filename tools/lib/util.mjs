// Small shared helpers for the pack validator.

export const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export class UsageError extends Error {}

export function problem(check, file, line, message) {
  return { check, path: file, line: line ?? null, message };
}

export function splitLines(text) {
  const lines = text.split('\n').map((l) => l.replace(/\r$/, ''));
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

// Lines outside fenced code blocks, as { n, text } with 1-based n.
// Fence marker lines themselves are left out.
export function unfenced(lines) {
  const out = [];
  let open = null;
  lines.forEach((text, i) => {
    const m = /^\s*(```|~~~)/.exec(text);
    if (m) {
      if (!open) open = m[1];
      else if (open === m[1]) open = null;
      return;
    }
    if (!open) out.push({ n: i + 1, text });
  });
  return out;
}

export function isBlank(lines) {
  return lines.every((l) => l.trim() === '');
}

export function tooLong(check, shown, lines, max) {
  if (lines.length <= max) return [];
  const msg = `${lines.length} lines; limit is ${max}`;
  return [problem(check, shown, max + 1, msg)];
}

// Fenced blocks as { open, lines: [{ n, text }] }; marker lines are left
// out. An unclosed block runs to the end of the file.
export function fencedBlocks(lines) {
  const out = [];
  let cur = null;
  lines.forEach((text, i) => {
    const m = /^\s*(```|~~~)/.exec(text);
    if (m && !cur) cur = { open: i + 1, mark: m[1], lines: [] };
    else if (m && cur.mark === m[1]) { out.push(cur); cur = null; }
    else if (cur) cur.lines.push({ n: i + 1, text });
  });
  if (cur) out.push(cur);
  return out;
}

// "## " headings among { n, text } lines, as { n, text, key }, where key
// is the text with spaces collapsed and trimmed.
export function headings(entries) {
  return entries.filter((e) => /^## /.test(e.text))
    .map((e) => ({ ...e, key: e.text.replace(/\s+/g, ' ').trim() }));
}
