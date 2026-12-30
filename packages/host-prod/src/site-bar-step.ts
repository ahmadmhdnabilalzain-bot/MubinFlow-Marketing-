// The site bar of a client's build (LEDGER 4el, 4iq, WL-13): before a
// site is handed over, site_check runs on the approved version and the
// cold review judges it against three sites; their record is what the
// delivery reads (job-launch-gate: "the site bar was not checked").
// site_check is run here, on the build served from this machine; the
// cold review is a judging seat, held by the owner (4oj, 4ok), so
// without a seat joined the step names the hold and files nothing: the
// job waits, it is never killed.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { marketingFileSiteBar } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { eachFreeClient } from "./order-file-lock";
import { websiteOrders } from "./runner-orders";
import type { RunnerStep, RunnerWiring } from "./runner-steps";

type Result = { id: string; status: "PASS" | "FAIL" | "INFO";
  evidence: string };
type Cold = { sites: string[]; scores: Record<string, string[]> };
type In = { client: string; job: string; version: number; dir: string };
export type BarPorts = {
  /** site_check over the built folder: the bar's results. */
  check(i: In): Promise<{ ok: true; results: Result[] }
    | { ok: false; why: string }>;
  /** The cold review of the build against three sites. */
  cold(i: In): Promise<{ ok: true; cold: Cold }
    | { ok: false; why: string }>;
};

/** Serves a built folder on this machine for the length of one call.
 * A bad address, a folder or a path outside the build is a 404: the
 * handler never throws (a throw there would end the process). */
export async function served<T>(dir: string,
  use: (url: string) => Promise<T>) {
  const root = path.resolve(dir);
  const srv = http.createServer((req, res) => {
    try {
      const rel = decodeURIComponent((req.url ?? "/").split("?")[0]!);
      const f = path.join(root, rel.endsWith("/") ? `${rel}index.html`
        : rel);
      if (!f.startsWith(root + path.sep) || !fs.statSync(f).isFile()) {
        throw new Error("not a file of the build");
      }
      res.end(fs.readFileSync(f));
    } catch { res.statusCode = 404; res.end("not found"); }
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  try {
    return await use(`http://127.0.0.1:${(srv.address() as {
      port: number }).port}/`);
  } finally { await new Promise((ok) => srv.close(ok)); }
}

/** Where the check's own modules are loaded from: by path, because the
 * package is not a dependency of this host's own manifest and the check
 * loads only where it runs. A test stands in for a module that is gone. */
export type BarLoad = { check(): Promise<unknown>; bar(): Promise<unknown> };
const LOAD: BarLoad = {
  check: () => import("../../site-check/src/index"),
  bar: () => import("../../site-check/src/bar/index.mjs") };

/** The production ports: site_check for real; the cold review is held
 * until an owner-joined seat replaces it. A module that will not load
 * refuses this one build ("site_check did not run"), never the step. */
export function barPorts(load: BarLoad = LOAD): BarPorts {
  return {
    async check(i) {
      try {
        const sc = await load.check() as {
          runSiteCheck(o: object): Promise<{ checks: Result[] }> };
        const bar = await load.bar() as { WIDTHS: number[] };
        return await served(i.dir, async (url) => {
          const run = await sc.runSiteCheck({ url, lang: "en",
            widths: bar.WIDTHS, allowLocal: true });
          return { ok: true as const, results: run.checks.map((c: Result) => ({
            id: c.id, status: c.status, evidence: c.evidence })) };
        });
      } catch (e) { return { ok: false, why: (e as Error).message }; }
    },
    async cold(_i) {
      return { ok: false, why: "the cold review is held: judging is held "
        + "by the owner (4oj, 4ok), so no seat is joined" };
    },
  };
}

/** Runs the bar on every approved build that has no record of it. */
export function siteBarStep(h: ProdHost, w: RunnerWiring): RunnerStep {
  return { id: "site-bar", agent: "quality-reviewer",
    everyMs: 5 * 60_000, run: async () => {
    const d = w.order;
    if (!d || !w.bar) return [];
    const port = websiteOrders(h, d), out: string[] = [];
    const all = await h.ports.store.operatorViewClientIds();
    const bar = w.bar;
    await eachFreeClient(h.db, all.ok ? all.clients : [], async (c) => {
      for (const id of await port.orders(c)) {
        const st = await port.state(c, id);
        if (st.step !== "hosting" && st.step !== "launch") continue;
        const job = d.tools.jobNumberOf(d.files(c)[id]!, id);
        const said = await one(h, w, bar, c, job);
        if (said) out.push(`${job}: ${said}`);
      }
    });
    return out;
  } };
}

async function one(h: ProdHost, w: RunnerWiring, bar: BarPorts,
  client: string, job: string): Promise<string | null> {
  const ap = await h.ports.store.list(client, "job-approval",
    (x) => x.jobNumber === job);
  const version = ap.ok ? Math.max(0, ...ap.records.map((x) =>
    x.record.version)) : 0;
  if (version === 0) return null;
  const had = await h.ports.store.list(client, "job-site-bar",
    (x) => x.jobNumber === job && x.version === version);
  if (had.ok && had.records.length > 0) return null;
  const dir = path.resolve(w.builds ?? process.env.MARKETING_BUILDS_DIR
    ?? "", job.toLowerCase());
  if (!fs.existsSync(dir)) return "no build folder to check";
  const i = { client, job, version, dir };
  const checked = await bar.check(i);
  if (!checked.ok) return `site_check did not run: ${checked.why}`;
  const cold = await bar.cold(i);
  if (!cold.ok) return `cold review waits: ${cold.why}`;
  const r = await marketingFileSiteBar({ store: h.ports.store,
    now: h.time.iso } as never, { kind: "agent",
    id: "operations-manager" }, { client, jobNumber: job, version,
    at: h.time.iso(), results: checked.results, cold: cold.cold } as never);
  return r.ok ? "site bar filed" : `site bar refused: ${r.message}`;
}
