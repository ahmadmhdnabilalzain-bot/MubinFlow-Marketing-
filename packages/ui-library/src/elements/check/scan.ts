// Source scans shared by every unit: the ui-bans scan and the rival
// names scan, over the source files of one element folder.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../../..");
const SKIP = /check|test|records|gallery-page|verdicts|sheet|states/;

/** The source files of a folder (not its tests or check scripts). */
export const sources = (dir: string): { name: string; text: string }[] =>
  readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !SKIP.test(f))
    .map((f) => ({ name: f, text: readFileSync(join(dir, f), "utf8") }));

const RIVALS = new RegExp("horizonx|aceternity|react-?bits|unicorn"
  + "\\.studio|lusion|igloo|paper\\.design|obys|rival-captures", "i");

/** The ui-bans scan (tools/check-ui-bans.mjs) of a folder's sources. */
export async function uiBans(dir: string): Promise<string[]> {
  const m = await import(pathToFileURL(join(ROOT,
    "tools/check-ui-bans.mjs")).href) as { scanText: (p: string,
    t: string) => { rule: string; line: number; file: string }[] };
  const rel = dir.slice(ROOT.length);
  return sources(dir).flatMap((s) => m.scanText(`${rel}/${s.name}`, s.text)
    .map((f) => `${f.file}:${f.line} ${f.rule}`));
}

/** No source names a rival or reads a rival capture. */
export const notCopied = (dir: string): string[] => sources(dir)
  .filter((s) => RIVALS.test(s.text)).map((s) => `${s.name} names a rival`);
