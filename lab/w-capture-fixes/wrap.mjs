// A note of any length as lines of at most 66 characters (the JSON
// files keep every line within 80): a string, or an array of lines.
export function wrap(text, max = 66) {
  const lines = [];
  let cur = '';
  for (const w of String(text).split(/\s+/)) {
    if (cur && `${cur} ${w}`.length > max) { lines.push(cur); cur = w; }
    else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines.length === 1 ? lines[0] : lines;
}
