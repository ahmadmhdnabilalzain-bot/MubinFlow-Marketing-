// The style gates (tools/check-ui-bans.mjs) read .css, .html and .tsx,
// but a unit's CSS lives in template strings in .ts files. This reads
// those strings as a .css file so the same gates judge them.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../../..");

type Scan = { scanText: (p: string, t: string) =>
  { rule: string; line: number; why: string }[] };

/** What the style gates find in a block of CSS, one line each. */
export async function cssFindings(name: string, css: string):
  Promise<string[]> {
  const m = await import(pathToFileURL(join(ROOT,
    "tools/check-ui-bans.mjs")).href) as Scan;
  const lines = css.split("\n");
  return m.scanText(`${name}.css`, css).map((f) => `${name}:${f.line} `
    + `${f.rule} | ${lines[f.line - 1] ?? ""}`);
}
