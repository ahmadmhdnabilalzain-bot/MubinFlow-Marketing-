// Edits to a page's raw content, made on a copy and shown as a diff
// before anything is written. Each edit must find exactly one place:
// no match, or several, is a refusal, so a change never lands where
// the client did not look.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type Edited = { ok: true; text: string; diff: string }
  | { ok: false; why: string };

/** Changes the words of one heading of the given level. */
export function editHeading(content: string, level: number, from: string,
  to: string): Edited {
  const re = new RegExp(`(<h${level}\\b[^>]*>)(\\s*)${reEsc(esc(from))}`
    + `(\\s*)(</h${level}>)`, "g");
  const hits = [...content.matchAll(re)];
  if (hits.length !== 1) return { ok: false, why: `${hits.length} `
    + `h${level} headings read "${from}"; it must be exactly one` };
  const text = content.replace(re, `$1$2${esc(to).replace(/\$/g, "$$$$")}`
    + "$3$4");
  return { ok: true, text, diff: `- <h${level}>${from}</h${level}>\n`
    + `+ <h${level}>${to}</h${level}>` };
}

const SKIP = /(<a\b[^>]*>[\s\S]*?<\/a>|<!--[\s\S]*?-->|<[^>]*>)/gi;

/** Wraps one use of `anchor` in a link, in text that is not already
 * inside a link or a tag. */
export function editLink(content: string, anchor: string,
  url: string): Edited {
  const parts = content.split(SKIP);
  const at: number[] = [];
  parts.forEach((p, i) => {
    if (i % 2 === 0 && p.includes(anchor)) at.push(i);
  });
  const count = at.reduce((n, i) =>
    n + (parts[i] as string).split(anchor).length - 1, 0);
  if (count !== 1) return { ok: false, why: `"${anchor}" is in plain `
    + `text ${count} times (outside links and tags); it must be once` };
  const i = at[0] as number;
  const a = `<a href="${url.replace(/"/g, "%22")}">${anchor}</a>`;
  parts[i] = (parts[i] as string).replace(anchor, () => a);
  return { ok: true, text: parts.join(""), diff: `- ${anchor}\n+ ${a}` };
}
