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
