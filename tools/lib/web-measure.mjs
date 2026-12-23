// Sizes of what an agent reads are measured and logged, never enforced
// (owner rules 4yi, 4za): over a mark a warning is printed, and nothing
// is cut, shortened or refused for it.

/** About 3.5 characters a token; the mark is in tokens. */
export const LIST_MARK = 9000;
/** Characters of one block's line. */
export const LINE_MARK = 800;

/** `size` against `mark`; a warning line through `log` when over. */
export function measure(name, text, mark, log = console.warn,
  sizeOf = (t) => t.length) {
  const size = sizeOf(text);
  const over = size > mark;
  if (over) log(`warning: ${name} is ${size}, over the mark of ${mark} `
    + '(measured only; nothing is cut)');
  return { name, size, mark, over };
}

/** The whole list and each block line; `lines`: [id, line] pairs. */
export function measureBlockList(text, lines, log = console.warn) {
  return [measure('the block list', text, LIST_MARK, log,
    (t) => Math.ceil(t.length / 3.5)),
  ...lines.map(([id, line]) => measure(`block line ${id}`, line, LINE_MARK,
    log))].filter((m) => m.over);
}
