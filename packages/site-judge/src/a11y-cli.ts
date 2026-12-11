// site-judge a11y <build-dir|local-url> --task task.json [--json]
import { readFile, writeFile } from "node:fs/promises";
import { a11yWalk, formatReport } from "./a11y";
import { fromCaller } from "./paths";

export async function main(a: string[]): Promise<number> {
  const at = a.indexOf("--task"), out = a.indexOf("--out");
  const target = a.find((x, i) => !x.startsWith("--")
    && a[i - 1] !== "--task" && a[i - 1] !== "--out");
  if (!target || at < 0) {
    console.error("usage: site-judge a11y <build-dir|url> --task task.json"
      + " [--json] [--out report.json]");
    return 2;
  }
  const task = JSON.parse(await readFile(
    fromCaller(a[at + 1] ?? ""), "utf8"));
  const isUrl = /^https?:/.test(target);
  const r = await a11yWalk({ task: Array.isArray(task) ? task : task.steps,
    ...(isUrl ? { url: target } : { dir: fromCaller(target) }) });
  if (out >= 0) await writeFile(fromCaller(a[out + 1] ?? ""),
    JSON.stringify(r, null, 2));
  console.log(a.includes("--json") ? JSON.stringify(r, null, 2)
    : formatReport(r));
  return r.passed ? 0 : 1;
}
