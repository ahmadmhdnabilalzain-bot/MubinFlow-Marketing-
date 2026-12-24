// A recorded text edit (order.textEdits: [{page, from, to, why}]): words
// the product cannot stand behind are taken out of a page by name. It is
// applied to every answer for that page, kept or new, so it stays out.

const itsEdits = (name, edits) => (edits ?? [])
  .filter((e) => e.page === name);

const swap = (en, { from, to }) => Object.fromEntries(Object.entries(en)
  .map(([k, v]) => [k, typeof v === 'string' ? v.split(from).join(to) : v]));

export function editedPage(page, edits) {
  const its = itsEdits(page.name, edits);
  if (!its.length || !page.en) return page;
  return { ...page, en: its.reduce(swap, page.en) };
}

/** Filed pages with the edits in them; an edit that finds its words
 * neither there nor already replaced is refused. */
export function editFiled(pages, edits) {
  for (const e of edits ?? []) {
    const text = JSON.stringify(pages.find((p) => p.name === e.page)?.en
      ?? {});
    const bare = (s) => JSON.stringify(s).slice(1, -1);
    if (!text.includes(bare(e.from))
      && !(e.to && text.includes(bare(e.to)))) {
      throw new Error(`text edit: ${e.page} does not say "${e.from}"`);
    }
  }
  return pages.map((p) => editedPage(p, edits));
}
