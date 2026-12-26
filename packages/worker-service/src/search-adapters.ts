// The real adapters of the search order (LEDGER 5di): the read-only site
// audit and the AI-readiness reading as the audit steps, a coded gate in
// the approving seat's place until the seat's own run is allowed (the
// judging is held, 4sm), and a folder for the hand-over pack. Read only:
// GET and HEAD, robots obeyed, one request a second, no form sent.
import { marketingJobSeen } from "@payroll/marketing/marketing";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { audit } from "../../site-audit/src/audit";
import type { AuditOptions, Finding } from "../../site-audit/src/types";
import { sectionOf, type Section } from "../../site-audit/src/sections";
import { readiness } from "../../ai-visibility/src/readiness";
import type { GeoRead } from "./search-geo";
import type { SearchJobPorts } from "./search-jobs";
import type { Rules, SearchOrder } from "./search-order";
import { readPages } from "./search-placements";
import { levelOfGeo, setProblems, type FindingIn } from "./search-set";

type AuditRun = Awaited<ReturnType<typeof audit>>;
const UA = { "user-agent": "MubinFlowReader" };

const SECTION_OF_STEP: Record<string, Section> = {
  "audit-technical": "technical", "audit-onpage": "onpage",
  "audit-local": "local" };

const inOf = (f: Finding): FindingIn => ({ id: f.id, level: f.level,
  owner: f.owner, count: f.count, evidence: f.evidence });

async function text(url: string) {
  const r = await fetch(url, { headers: UA, redirect: "follow" });
  return { status: r.status, text: await r.text() };
}

/** What the AI reading saw: the pages as served and its findings. */
async function geoRead(site: string, run: AuditRun): Promise<GeoRead> {
  const base = new URL(site);
  const robots = await text(new URL("/robots.txt", base).href);
  const pages = await Promise.all(run.pages.filter((p) => p.status === 200)
    .slice(0, 5).map(async (p) => ({ url: p.url,
      html: (await text(p.url)).text })));
  const findings = readiness({ robots: { status: robots.status,
    text: robots.status === 200 ? robots.text : null }, pages });
  return { site, pages, findings };
}

/** The AI-readiness findings of a read site, one per id with the
 * places it was seen. */
function geoFindings(site: string, read: GeoRead): FindingIn[] {
  const base = new URL(site);
  const by = new Map<string, FindingIn>();
  for (const f of read.findings) {
    const ev = { url: f.page ?? new URL("/robots.txt", base).href };
    const had = by.get(f.id);
    by.set(f.id, had ? { ...had, count: had.count + 1,
      evidence: [...had.evidence, ev] } : { id: f.id,
      level: levelOfGeo(f.level), owner: "seo-specialist", count: 1,
      evidence: [ev] });
  }
  return [...by.values()];
}

/** The audit steps: one read of the site, kept for its four sections.
 * `.geoRead` gives the pages the AI reading saw (for the geo files). */
export function siteAuditPort(opts: Partial<AuditOptions> = {}) {
  const runs = new Map<string, AuditRun>();
  const reads = new Map<string, GeoRead>();
  const get = async (step: string, site: string) => {
    if (step === "audit-technical" || !runs.has(site)) {
      runs.set(site, await audit({ maxPages: 12, browser: false,
        gapMs: 1000, ...opts, url: site, out: opts.out ?? "audit" }));
      reads.delete(site);
    }
    return runs.get(site) as AuditRun;
  };
  const port = async (step: string, site: string): Promise<FindingIn[]> => {
    const run = await get(step, site);
    const sec = SECTION_OF_STEP[step];
    if (sec) return run.findings.filter((f) => sectionOf(f.id) === sec)
      .map(inOf);
    if (!reads.has(site)) reads.set(site, await geoRead(site, run));
    return geoFindings(site, reads.get(site) as GeoRead);
  };
  const read = async (site: string): Promise<GeoRead> => {
    if (!reads.has(site)) {
      reads.set(site, await geoRead(site, await get("audit-geo", site)));
    }
    return reads.get(site) as GeoRead;
  };
  return Object.assign(port, { geoRead: read });
}

/** The approving seat's coded gate: the set must have no problem and the
 * seat is the one the rules name. The seat's own run replaces it. */
export const gateApprover = () => async (set: Parameters<
  SearchJobPorts["approve"]>[0], seat: string) => {
  const bad = setProblems(set);
  return { seat, coded: true, verdict: bad.length === 0 ? "approved" as const
    : "returned" as const, at: "", notes: bad.length === 0
    ? ["coded gate; the seat's own run is held (4sm)"] : bad };
};

/** The pack in a folder per client and order. */
export const folderStore = (dir: string) => async (o: SearchOrder,
  files: Record<string, string>) => {
  const d = path.join(dir, o.client, o.id);
  mkdirSync(d, { recursive: true });
  for (const [n, t] of Object.entries(files)) {
    const at = path.join(d, n);
    mkdirSync(path.dirname(at), { recursive: true });
    writeFileSync(at, t);
  }
};

/** The delivery zip kept beside the pack. */
export const folderZip = (dir: string) => async (o: SearchOrder,
  name: string, bytes: Uint8Array) => {
  const d = path.join(dir, o.client, o.id);
  mkdirSync(d, { recursive: true });
  writeFileSync(path.join(d, name), bytes);
};

/** The ports the job needs, over a folder for the packs. */
export function searchJobPorts(o: { packs: string; rules: Rules;
  audit?: Partial<AuditOptions>; placementSeeds?: string[];
  /** Where the client's signed brief and own words are read. */
  store: Parameters<typeof marketingJobSeen>[0] }):
  SearchJobPorts {
  const seeds = o.placementSeeds ?? [];
  const read = siteAuditPort(o.audit);
  return { audit: read, geoRead: read.geoRead, approve: gateApprover(),
    seen: (x, work) => marketingJobSeen(o.store, x.client, x.id, work,
      x.brief, x.brief),
    store: folderStore(o.packs), storeZip: folderZip(o.packs),
    ...(seeds.length > 0 ? { placementPages: () => readPages(seeds,
      new Date().toISOString().slice(0, 10)) } : {}),
    rules: o.rules };
}

/** The approval rules from org/approvals.json (LEDGER 4rd): the matter
 * of search work and its senior seat. Who rules after three returns is
 * the engine's: the manager above the senior and the maker. */
export function searchRules(approvals: {
  matters: Record<string, { seat: string }> }): Rules {
  const seat = approvals.matters["performance"]?.seat;
  if (!seat) throw new Error("approvals name no seat for search");
  return { seat };
}
