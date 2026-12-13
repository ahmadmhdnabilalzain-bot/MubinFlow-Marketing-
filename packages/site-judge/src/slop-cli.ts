// site-judge slop <build-dir|local-url> [--out dir] [--pages / /x]
//   [--ar-path /ar] [--no-widths] [--json]
import { mkdir, writeFile } from "node:fs/promises";
import { launch } from "./browser";
import { fromCaller } from "./paths";
import { serve } from "./server";
import { formatSlop, slopRun } from "./slop";
import { formatWidths, widthSweep } from "./widths";
import type { Locale } from "./types";

const VALUE = ["--out", "--ar-path"];

export async function main(a: string[]): Promise<number> {
  const val = (n: string) => a.includes(n) ? a[a.indexOf(n) + 1] : undefined;
  const pi = a.indexOf("--pages");
  const pages = pi < 0 ? ["/"] : a.slice(pi + 1)
    .filter((_, i, s) => s.slice(0, i + 1).every((x) => !x.startsWith("--")));
  const target = a.find((x, i) => !x.startsWith("--")
    && !VALUE.includes(a[i - 1] ?? "")
    && !(pi >= 0 && i > pi && i <= pi + pages.length));
  if (!target) {
    console.error("usage: site-judge slop <build-dir|local-url> "
      + "[--out dir] [--pages / /x] [--ar-path /ar] [--no-widths]");
    return 2;
  }
  const out = fromCaller(val("--out") ?? ".cache/slop");
  await mkdir(out, { recursive: true });
  const srv = /^https?:/.test(target) ? null : await serve(fromCaller(target));
  const base = srv?.url ?? target;
  const b = await launch();
  const ar = val("--ar-path");
  const o = { out, param: "lang", ...(ar ? { arPath: ar } : {}) };
  try {
    const slop = [], widths = [];
    for (const p of pages) for (const l of ["en", "ar"] as Locale[]) {
      slop.push(await slopRun(b, base, p, l, o));
      if (!a.includes("--no-widths"))
        widths.push(...await widthSweep(b, base, p, l, o));
    }
    await writeFile(`${out}/slop.json`,
      JSON.stringify({ slop, widths }, null, 2));
    console.log(a.includes("--json") ? JSON.stringify({ slop, widths }, null, 2)
      : [...slop.map(formatSlop), formatWidths(widths)].join("\n"));
    return slop.every((s) => s.findings.length === 0)
      && widths.every((w) => !w.overflowX && w.clipped.length === 0) ? 0 : 1;
  } finally {
    await b.close();
    await srv?.close();
  }
}
