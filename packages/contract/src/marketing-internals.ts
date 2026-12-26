// Words that show our own workings are never sent to a client: a fenced
// block, raw data, the name of a tool or the path of a file of ours.

const SHOWN = [/```/, /\{\s*"[^"\n]*"\s*:/, /^\s*\[\s*[{"]/,
  // a path of this repository, not a part of somebody's web address
  /(?<![\w./-])(?:tools|packages|org|skills|apps|docs|jobs)\/[\w./-]+/];

/** True where `text` shows our workings; `tools` are the names the
 * writer had (only those no client would write count). */
export const marketingShowsInternals = (text: string,
  tools: readonly string[] = []) => SHOWN.some((r) => r.test(text))
  || tools.some((n) => n.includes("_") && text.includes(n));
