// Split text into words, then group words into visual lines. Each line
// gets a mask (.line) and an inner block (.in) that animates. Works for
// Latin and Arabic because the unit is the word, never the letter.
const el = (tag, className) =>
  Object.assign(document.createElement(tag), { className });

export function splitWords(node, text) {
  node.textContent = '';
  return text.split(' ').map((w, i) => {
    if (i) node.append(' ');
    const s = el('span', 'word');
    s.textContent = w;
    node.append(s);
    return s;
  });
}

function groupByTop(words) {
  const rows = [];
  for (const w of words) {
    const top = Math.round(w.offsetTop);
    const last = rows[rows.length - 1];
    if (last && last.top === top) last.words.push(w);
    else rows.push({ top, words: [w] });
  }
  return rows.map((r) => r.words);
}

/** Returns the .in elements, one per line. Idempotent per call. */
export function splitLines(node) {
  const text =
    node.dataset.text ?? node.textContent.trim().replace(/\s+/g, ' ');
  node.dataset.text = text;
  node.setAttribute('aria-label', text);
  const rows = groupByTop(splitWords(node, text));
  node.textContent = '';
  return rows.map((words) => {
    const line = el('span', 'line');
    const inner = el('span', 'in');
    inner.setAttribute('aria-hidden', 'true');
    inner.textContent = words.map((w) => w.textContent).join(' ');
    line.append(inner);
    node.append(line);
    return inner;
  });
}

/** Re-split when the box width changes (line breaks move). */
export function autoSplit(node, onSplit) {
  let width = -1;
  const run = () => {
    if (Math.abs(node.clientWidth - width) < 1) return;
    width = node.clientWidth;
    onSplit(splitLines(node));
  };
  run();
  new ResizeObserver(run).observe(node);
}
