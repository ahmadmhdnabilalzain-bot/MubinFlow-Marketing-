// The words of one page of website-copy, as a tree the renderer places
// (W-SITE-BUILD). Markdown-light: # h1, ## h2, ### h3, "- " items,
// blank-line paragraphs, a line of --- starts the site footer. Nothing
// is rewritten: every string kept is a string of the copy.
const RULES = [[/^###\s+/, 'h3'], [/^##\s+/, 'h2'], [/^#\s+/, 'h1'],
  [/^[-*]\s+/, 'li']];
const BREAK = /^-{3,}$/;

function nodesOf(text) {
  const out = [];
  let para = [];
  const flush = () => {
    if (para.length) out.push({ k: 'p', t: para.join(' ') });
    para = [];
  };
  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    const hit = RULES.find(([re]) => re.test(line));
    if (!line) flush();
    else if (BREAK.test(line)) { flush(); out.push({ k: 'br' }); }
    else if (hit) {
      flush();
      out.push({ k: hit[1], t: line.replace(hit[0], '') });
    } else para.push(line);
  }
  flush();
  return out;
}

/** { lead: nodes before the first h2, sections: [nodes], footer }. */
export function parseCopy(text) {
  const all = nodesOf(text);
  const cut = all.findIndex((n) => n.k === 'br');
  const body = cut < 0 ? all : all.slice(0, cut);
  const footer = cut < 0 ? []
    : all.slice(cut).filter((n) => n.k !== 'br').map((n) => n.t);
  const lead = [];
  const sections = [];
  for (const n of body) {
    if (n.k === 'h2') sections.push([n]);
    else (sections.at(-1) ?? lead).push(n);
  }
  return { lead, sections, footer };
}

/** Why the two languages of a page cannot share one design. */
export function pairFaults(name, en, ar) {
  const out = [];
  for (const [lang, doc] of [['english', en], ['arabic', ar]]) {
    const h1 = doc.lead.filter((n) => n.k === 'h1').length;
    if (h1 !== 1 || doc.lead[0]?.k !== 'h1') {
      out.push(`page "${name}" ${lang}: it must open with one "# " `
        + 'heading');
    }
  }
  if (en.sections.length !== ar.sections.length) {
    out.push(`page "${name}": english has ${en.sections.length} "## " `
      + `sections, arabic ${ar.sections.length}; they must match`);
  }
  return out;
}
