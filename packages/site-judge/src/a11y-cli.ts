// site-judge a11y <build-dir|local-url> --task task.json [--json]
//   [--out report.json] [--phone] [--ar] [--all] [--ar-task file]
import { readFile, writeFile } from "node:fs/promises";
import { a11yAll, a11yWalk, formatReport } from "./a11y";
import type { Step } from "./a11y-types";
import { fromCaller } from "./paths";

const VALUE = ["--task", "--out", "--ar-task"];

async function steps(path: string): Promise<Step[]> {
  const t = JSON.parse(await readFile(fromCaller(path), "utf8"));
  return Array.isArray(t) ? t : t.steps;
}

export async function main(a: string[]): Promise<number> {
  const val = (n: string) => a.includes(n) ? a[a.indexOf(n) + 1] : undefined;
  const target = a.find((x, i) => !x.startsWith("--")
    && !VALUE.includes(a[i - 1] ?? ""));
  const taskFile = val("--task");
  if (!target || !taskFile) {
    console.error("usage: site-judge a11y <build-dir|url> --task task.json"
      + " [--json] [--out report.json] [--phone] [--ar] [--all]"
      + " [--ar-task file]");
    return 2;
  }
  const where = /^https?:/.test(target) ? { url: target }
    : { dir: fromCaller(target) };
  const o = { ...where, task: await steps(taskFile),
    phone: a.includes("--phone"), locale: a.includes("--ar") ? "ar" as const
      : "en" as const };
  const arFile = val("--ar-task");
  const rs = a.includes("--all")
    ? await a11yAll(o, arFile ? await steps(arFile) : undefined)
    : [await a11yWalk(o)];
  const outFile = val("--out");
  if (outFile) await writeFile(fromCaller(outFile),
    JSON.stringify(rs, null, 2));
  console.log(a.includes("--json") ? JSON.stringify(rs, null, 2)
    : rs.map(formatReport).join("\n"));
  return rs.every((r) => r.passed) ? 0 : 1;
}
