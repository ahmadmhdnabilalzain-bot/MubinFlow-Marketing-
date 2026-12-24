// A review's named faults, and the second review against them (lead,
// 2026-12-24): each fault is answered "mended" or "not"; a new one counts
// only when it quotes the page and names the rule or fact it breaks. Code
// gives the score from the list, so the bar does not move.

/** The numbered items of a review's words for one page. */
export function namedFaults(reasons) {
  const out = [];
  let open = false;
  for (const line of String(reasons).split('\n')) {
    const head = /^\d+\.\s+(.*)$/.exec(line);
    if (head) { out.push(head[1]); open = true; continue; }
    if (open && /^\s+\S/.test(line)) out[out.length - 1] += ` ${line.trim()}`;
    else open = false;
  }
  return out;
}

/** From a first review's rows: each fault is worth an even share of the
 * points the page missed. */
export function baselineOf(rows) {
  return Object.fromEntries(Object.entries(rows).map(([name, r]) => {
    const faults = namedFaults(r.reasons);
    if (!faults.length && r.score < 100) {
      throw new Error(`review: ${name} has a score and no numbered faults`);
    }
    return [name, { points: (100 - r.score) / (faults.length || 1),
      faults }];
  }));
}

export const secondTask = (pages, base, briefs, decided = []) => [
  'You reviewed these pages before. Answer only your own named faults: '
  + 'under "## <page name>", one line per fault, "<number>: mended" or '
  + '"<number>: not, <why>". Give no score and no new taste.',
  'Add a new fault only when the page breaks a rule or a stated fact, as '
  + 'one line: NEW: "<the page\'s exact words>" | rule: <it> (or fact: <it>).',
  ...(decided.length ? [`Decided since; a fault these overtake is mended:\n${
    decided.map((d) => `- ${d}`).join('\n')}`] : []),
  ...pages.map((p) => `[PAGE ${p.name}]\n${briefs[p.name] ?? ''}\n`
    + `[FAULTS]\n${base[p.name].faults.map((f, i) => `${i + 1}. ${f}`)
      .join('\n')}\n[TEXT]\n${JSON.stringify(p.en)}\n[END PAGE]`),
].join('\n\n');

const sections = (said) => new Map(String(said).split(/^## +/m).slice(1)
  .map((s) => {
    const [head, ...rest] = s.split('\n');
    return [head.trim(), rest];
  }));

/** A new fault stands only on words the page has and a rule or fact. */
function realNew(line, page) {
  const m = /^NEW:\s*"([^"]+)"\s*\|\s*(rule|fact):\s*\S/.exec(line.trim());
  const flat = (t) => String(t).replace(/\s+/g, ' ');
  return !!m && Object.values(page.en)
    .some((v) => flat(v).includes(flat(m[1])));
}

export function verdictsOf(said, pages, base) {
  const by = sections(said);
  return pages.map((page) => {
    const { points, faults } = base[page.name];
    // the answer is wrapped at 80 characters: an indented line carries on
    const lines = (by.get(page.name) ?? []).join('\n')
      .replace(/\n[ \t]+/g, ' ').split('\n');
    const open = faults.filter((_, i) => {
      const at = new RegExp(`^\\W*${i + 1}\\s*:\\s*(mended|not)\\b`, 'i');
      const hit = lines.map((l) => at.exec(l.trim())).find(Boolean);
      if (!hit) {
        throw new Error(`review: fault ${i + 1} of ${page.name} unanswered`);
      }
      return hit[1].toLowerCase() === 'not';
    });
    const added = lines.filter((l) => realNew(l, page)).map((l) => l.trim());
    const score = Math.max(0,
      Math.round(100 - points * (open.length + added.length)));
    return { name: page.name, score, open, added,
      reasons: [...open, ...added].join('\n') };
  });
}
