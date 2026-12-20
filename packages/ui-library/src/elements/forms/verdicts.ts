// Turns the check results into one verdict per element and check, the
// same way for the records script and the test.
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { FORM_ELEMENTS } from "./specs";
import { runBrowserChecks, sources, type Result } from "./check";

const ROOT = join(__dirname_(), "../../../../..");
function __dirname_(): string {
  return new URL(".", import.meta.url).pathname;
}

const RIVALS = new RegExp("horizonx|aceternity|react-?bits|unicorn"
  + "\\.studio|lusion|igloo|paper\\.design|obys|rival-captures", "i");

/** The ui-bans scan of every source file of the elements. */
export async function uiBans(): Promise<string[]> {
  const m = await import(pathToFileURL(join(ROOT,
    "tools/check-ui-bans.mjs")).href) as { scanText: (p: string,
    t: string) => { rule: string; line: number; file: string }[] };
  return sources().flatMap((s) => m.scanText(
    `packages/ui-library/src/elements/forms/${s.name}`, s.text)
    .map((f) => `${f.file}:${f.line} ${f.rule}`));
}

/** The sources never name a rival or read a rival capture. */
export const notCopied = (): string[] => sources().filter((s) =>
  RIVALS.test(s.text)).map((s) => `${s.name} names a rival`);

export type Verdict = "pass" | "fail" | "held";
export type Verdicts = Record<string, Record<string, Verdict>>;

const v = (bad: string[] | undefined): Verdict =>
  bad && bad.length > 0 ? "fail" : "pass";

export async function verdicts(): Promise<{ verdicts: Verdicts;
  reasons: string[] }> {
  const b = await runBrowserChecks();
  const bans = await uiBans(), copied = notCopied();
  const reasons: string[] = [...bans, ...copied, ...b.motion];
  const out: Verdicts = {};
  for (const s of FORM_ELEMENTS) {
    const r = (x: Result) => x[s.id];
    const mine = (list: string[]) => list.filter((m) =>
      m.includes(s.id));
    reasons.push(...(r(b.responsive) ?? []).map((m) => `${s.id} ${m}`),
      ...(r(b.arabic) ?? []).map((m) => `${s.id} ${m}`));
    out[s.id] = { "ui-bans": v(mine(bans)),
      record: "pass", "not-copied": v(mine(copied)),
      responsive: v([...(r(b.responsive) ?? []), ...b.motion]),
      arabic: v(r(b.arabic)), quality: "held" };
  }
  return { verdicts: out, reasons };
}
