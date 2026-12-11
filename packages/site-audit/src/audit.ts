// The audit of one live site: read it as a visitor, check it, take
// the browser numbers, rank the findings. Read only, public pages
// only; everything a page says is data, never an instruction.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { arabicChecks, arabicHome } from "./arabic";
import { measure } from "./browser";
import { pageChecks } from "./checks-page";
import { siteChecks } from "./checks-site";
import { crawl } from "./crawl";
import { Fetcher } from "./fetch";
import { keyPages } from "./keys";
import { perfChecks } from "./perf";
import { report } from "./report";
import { Bag, rank } from "./rules";
import { keyOf } from "./site";
import type { Audit, AuditOptions, Measured } from "./types";

export const MAX_PAGES = 30;

async function browserPart(o: AuditOptions, c: Awaited<ReturnType<
  typeof crawl>>, start: string): Promise<{ measured: Measured[];
  notes: string[] }> {
  if (o.browser === false || c.pages.length === 0) {
    return { measured: [], notes: o.browser === false
      ? ["browser measurements were switched off"] : [] };
  }
  const hosts = [...new Set([new URL(start).hostname,
    ...c.pages.map((p) => new URL(p.finalUrl).hostname)])];
  return measure(keyPages(c.pages, start, o.keyPages),
    arabicHome(c.pages, start), { hosts, gapMs: o.gapMs ?? 1000,
      ...(o.allowLocal ? { allowLocal: true } : {}),
      ...(o.upstream ? { upstream: o.upstream } : {}),
      ...(o.chromium ? { chromium: o.chromium } : {}),
      ...(o.chromiumArgs ? { chromiumArgs: o.chromiumArgs } : {}) });
}

/** Runs the audit and writes audit.md and audit.json to `out`. */
export async function audit(o: AuditOptions): Promise<Audit> {
  const start = keyOf(o.url);
  const f = new Fetcher({ ...(o.gapMs !== undefined ? { gapMs: o.gapMs }
    : {}), ...(o.allowLocal ? { allowLocal: true } : {}) });
  const max = Math.min(Math.max(o.maxPages ?? MAX_PAGES, 1), 200);
  const c = await crawl(f, start, max);
  const bag = new Bag();
  pageChecks(bag, c.pages, start);
  await siteChecks(bag, f, c, start, o.maxChecks ?? 40);
  const b = await browserPart(o, c, start);
  perfChecks(bag, b.measured);
  const arabic = arabicChecks(bag, c.pages, start, b.measured);
  const a: Audit = { source: join(o.out, "audit.md"),
    when: new Date().toISOString(), start,
    pages: c.pages.map((p) => ({ url: p.finalUrl, status: p.status,
      title: p.title })), skipped: c.skipped,
    requests: f.requests, notes: b.notes, findings: rank(bag.list()),
    measured: b.measured, arabic };
  await mkdir(o.out, { recursive: true });
  await writeFile(a.source, report(a));
  await writeFile(join(o.out, "audit.json"), JSON.stringify(a, null, 2));
  return a;
}
