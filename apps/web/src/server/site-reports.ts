// The reports of a delivered website zip (rival rows WU-6), made from
// the finished site with the real tools: site-check (the scan report),
// site-audit, ai-visibility and schema-ld (the audit report). The site
// is served on this machine for the length of the reading and read as a
// visitor would; nothing leaves the machine and nothing is paid for.
// A tool that cannot run stops the delivery: a report is never skipped.
import { createServer, type Server } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingReadinessScore, READINESS_SCORE_NOTE, readiness }
  from "@payroll/marketing-ai-visibility";
import { validate } from "@payroll/marketing-schema-ld";
import { audit, report as auditMarkdown }
  from "@payroll/marketing-site-audit";
import { runSiteCheck, type SiteCheckOptions, type SiteCheckRun }
  from "@payroll/marketing-site-check";

export type SiteFile = { path: string; bytes: Uint8Array };

/** The tools, replaceable by a test that must not start a browser. */
export type ReportTools = {
  check: (o: SiteCheckOptions) => Promise<SiteCheckRun>;
  audit: (url: string, out: string) => Promise<string>;
};

export const REAL_TOOLS: ReportTools = {
  check: runSiteCheck,
  audit: async (url, out) => auditMarkdown(await audit({ url, out,
    allowLocal: true, browser: false, gapMs: 0 })),
};

const TYPES: Record<string, string> = { html: "text/html; charset=utf-8",
  css: "text/css", js: "text/javascript", json: "application/json",
  svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg",
  jpeg: "image/jpeg", webp: "image/webp", txt: "text/plain",
  xml: "application/xml", woff2: "font/woff2", woff: "font/woff" };

/** Serves the files on 127.0.0.1 (a free port); `/` is index.html. */
export async function serveSite(files: readonly SiteFile[]):
  Promise<{ url: string; server: Server }> {
  const by = new Map(files.map((f) => [`/${f.path}`, f.bytes]));
  const server = createServer((req, res) => {
    let p = decodeURIComponent((req.url ?? "/").split("?")[0] ?? "/");
    if (p.endsWith("/")) p += "index.html";
    const body = by.get(p);
    if (!body) { res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found"); return; }
    const ext = p.split(".").pop()?.toLowerCase() ?? "";
    res.writeHead(200, { "content-type": TYPES[ext] ?? "text/plain" });
    res.end(Buffer.from(body));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as { port: number }).port;
  return { url: `http://127.0.0.1:${port}/`, server };
}

const text = (b: Uint8Array) => Buffer.from(b).toString("utf8");
const pages = (files: readonly SiteFile[]) => files.filter((f) =>
  /\.html?$/i.test(f.path));
const langOf = (html: string): "en" | "ar" =>
  /<html[^>]*\blang=["']ar/i.test(html) ? "ar" : "en";

/** The scan report: every check of site-check at a phone and a desktop
 * width, with its verdict and evidence. */
export function scanMarkdown(name: string, run: SiteCheckRun): string {
  const n = (s: string) => run.checks.filter((c) => c.status === s).length;
  const rows = run.checks.map((c) => `| ${c.id} | ${c.status} | `
    + `${c.evidence.replace(/\|/g, "/").replace(/\s+/g, " ").slice(0, 160)}`
    + ` | ${c.never.join(", ") || "-"} |`);
  return [`# Scan report: ${name}`, "",
    "The site was opened in a browser on this machine at a phone and a "
    + "desktop width and checked against the web minimum bar, the never "
    + "list, keyboard use and accessibility. It is a reading of one "
    + "visit; it does not say the site is compliant or accepted by "
    + "anyone.", "", `Checks: ${run.checks.length} · pass ${n("PASS")} · `
    + `fail ${n("FAIL")} · info ${n("INFO")}`, "",
    "| Check | Verdict | Evidence | Never-list items |",
    "| --- | --- | --- | --- |", ...rows, "",
    ...(run.notes.length ? ["## Notes", "", ...run.notes.map(
      (x) => `- ${x}`), ""] : [])].join("\n");
}

/** JSON-LD blocks of a page. */
export function jsonLdOf(html: string): unknown[] {
  const out: unknown[] = [];
  const re = new RegExp('<script[^>]*type=["\']application/ld\\+json'
    + '["\'][^>]*>([\\s\\S]*?)</script>', "gi");
  for (const m of html.matchAll(re)) {
    try { out.push(JSON.parse(m[1] ?? "")); } catch { out.push(null); }
  }
  return out;
}

/** AI visibility and schema, from the pages as served. */
export function visibilityMarkdown(files: readonly SiteFile[],
  base: string, robots: { status: number; text: string | null }): string {
  const ps = pages(files).map((f) => ({ url: new URL(f.path, base).href,
    html: text(f.bytes) }));
  const found = readiness({ robots, pages: ps });
  const s = marketingReadinessScore(found);
  const lines = ["## Smart-answer visibility", "",
    `Readiness score: ${s.score} of 100 · ${s.fixes} to fix, `
    + `${s.checks} to check, ${s.notes} notes. ${READINESS_SCORE_NOTE}`, "",
    ...(found.length ? found.map((f) => `- [${f.level}] ${f.id}`
      + `${f.page ? ` (${f.page})` : ""}: ${f.text}`)
      : ["_Nothing found._"]), "", "## Schema (JSON-LD)", ""];
  let blocks = 0;
  for (const p of ps) {
    jsonLdOf(p.html).forEach((d, i) => {
      blocks += 1;
      if (d === null) {
        lines.push(`- ${p.url} block ${i + 1}: not valid JSON`); return;
      }
      const v = validate(d);
      lines.push(`- ${p.url} block ${i + 1}: ${v.ok ? "ok" : "needs work"}`
        + `${v.findings.length ? ", " + v.findings.map((f) => `${f.level}: `
          + `${f.message}`).join("; ") : ""}`);
    });
  }
  if (blocks === 0) lines.push("_No structured data found on any page._");
  return [...lines, ""].join("\n");
}

/** The audit report: site-audit, AI visibility and schema in one. */
export function auditMarkdownFull(name: string, siteAudit: string,
  visibility: string): string {
  return [`# Audit, smart-answer visibility and schema report: ${name}`, "",
    siteAudit, "", visibility].join("\n");
}

/** The page a reading starts at. A whole site's root only sends on to
 * the English home: a browser leaves it while it is being read. */
function startOf(files: readonly SiteFile[]): SiteFile | undefined {
  const all = pages(files).filter((f) =>
    !/http-equiv="refresh"/i.test(text(f.bytes)));
  return ["index.html", "en/index.html"].map((p) =>
    all.find((f) => f.path === p)).find(Boolean) ?? all[0];
}

/** The scan report and the audit report of a finished site. */
export async function buildSiteReports(name: string,
  files: readonly SiteFile[], tools: ReportTools = REAL_TOOLS):
  Promise<{ scan: string; audit: string }> {
  const home = startOf(files);
  if (!home) throw new Error("the site has no page to read");
  const { url, server } = await serveSite(files);
  const tmp = await mkdtemp(path.join(tmpdir(), "site-report-"));
  try {
    const start = url + home.path.replace(/(^|\/)index\.html$/, "$1");
    const run = await tools.check({ url: start,
      lang: langOf(text(home.bytes)),
      widths: [375, 1440], allowLocal: true, seconds: 150 });
    const siteAudit = await tools.audit(start, tmp);
    const robots = files.find((f) => f.path === "robots.txt");
    const vis = visibilityMarkdown(files, url, robots
      ? { status: 200, text: text(robots.bytes) }
      : { status: 404, text: null });
    // the address was this machine's, for the reading only
    const own = (t: string) => t.replaceAll(url.replace(/\/$/, ""),
      "(your site)");
    return { scan: own(scanMarkdown(name, run)),
      audit: own(auditMarkdownFull(name, siteAudit, vis)) };
  } finally {
    await new Promise<void>((ok) => server.close(() => ok()));
    await rm(tmp, { recursive: true, force: true });
  }
}
