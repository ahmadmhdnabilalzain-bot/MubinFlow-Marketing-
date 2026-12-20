// LEDGER 4tn, 4tp, 4ts: read the owner's lists out of their files, word
// for word, so the register never retypes a rule. Pure functions over
// text; nothing here reads a file.
const R = (flags, ...parts) => new RegExp(parts.join(''), flags);

/** One line of text as pieces of at most `width`, joined with nothing. */
export function pieces(text, width = 58) {
  const hard = (w) => (w.length > width ? w.match(new RegExp(
    `.{1,${width}}`, 'g')) : [w]);
  const words = text.replace(/\s+/g, ' ').trim().split(' ').flatMap(hard);
  const out = [];
  let cur = '';
  for (const w of words) {
    if (cur && (cur + w).length > width) { out.push(cur); cur = ''; }
    cur += w.length === width ? w : `${w} `;
  }
  if (cur) out.push(cur.trimEnd());
  return out;
}

export const joinPieces = (p) => (Array.isArray(p) ? p.join('') : p);
export const squash = (s) => s.replace(/\s+/g, ' ').trim();

const GROUP = /\(\d+\s*[–-]\s*\d+\)\s*$/;

/** Numbered items "12. text" with indented continuation lines. A line
 * that ends in a range such as "(1-25)" is a group heading, not an item.
 * `lines` is the slice to read; returns [{ n, text, group }]. */
export function numbered(lines) {
  const out = [];
  let cur = null;
  let group = '';
  for (const l of lines) {
    const h = /^(?:##\s+)?\d+\.\s+(.*\S)\s*$/.exec(l);
    if (h && GROUP.test(l)) { group = h[1].replace(GROUP, '').trim(); }
    else if (/^\d+\. /.test(l)) {
      const m = /^(\d+)\. (.*)$/.exec(l);
      cur = { n: +m[1], text: m[2], group };
      out.push(cur);
    } else if (cur && /^\s+\S/.test(l)) cur.text += ` ${l.trim()}`;
    else if (!l.trim()) cur = null;
  }
  return out.map((i) => ({ ...i, text: squash(i.text) }));
}

/** Bullet items "- text" with continuation lines; plain lines between
 * bullets set the group name. Returns [{ i, text, group }] from 1. */
export function bullets(lines, firstGroup = '') {
  const out = [];
  let cur = null;
  let group = firstGroup;
  for (const l of lines) {
    if (R('',
      String.raw`^## `).test(l)) { group = l.replace(R('',
      String.raw`^##\s+(\d+\.\s*)?`), ''); cur = null; }
    else if (/^- /.test(l)) {
      cur = { i: out.length + 1, text: l.slice(2), group };
      out.push(cur);
    } else if (cur && /^\s+\S/.test(l)) cur.text += ` ${l.trim()}`;
    else if (!l.trim()) cur = null;
    else if (!/^#|^\d+\. /.test(l)) { group = l.trim(); cur = null; }
  }
  return out.map((i) => ({ ...i, text: squash(i.text) }));
}

const ENTRY = R('',
  String.raw`^(?:- \*\*|### )([0-9][0-9a-z]*(?:-[a-z0-9]+)?)(?:\*`,
  String.raw`\*|[.\s:]|$)`);

/** LEDGER.md as { id: text }, each entry up to the next entry or ## head. */
export function ledgerEntries(text) {
  const out = new Map();
  let id = null;
  let buf = [];
  const flush = () => { if (id) out.set(id, squash(buf.join(' '))); };
  for (const l of text.split('\n')) {
    const m = ENTRY.exec(l);
    if (m || /^## /.test(l)) {
      flush();
      id = m ? (/^### \S+ correction/.test(l) ? `${m[1]}-c` : m[1]) : null;
      buf = [];
    }
    if (id) buf.push(l);
  }
  flush();
  return out;
}
