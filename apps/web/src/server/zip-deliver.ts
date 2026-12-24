// The delivery of a finished site as a zip, on the host (LEDGER 4qt):
// the package's own delivery, with the zip kept in the host's durable
// zip folder (see zip-store). The flow calls this when a client with
// no host has a built site.
import { marketingClientLine } from "@payroll/contract";
import {
  marketingDeliverZip, marketingZipOrigin, type AssetRightsContext,
  type MarketingJobEnv, type MarketingPack,
} from "@payroll/marketing/marketing";
import { handoverSite } from "../../../../tools/lib/site-handover.mjs";
import { bundleQaFaults }
  from "../../../../tools/lib/site-bundle-qa.mjs";
import { siteLook }
  from "../../../../tools/lib/cheap-look/site.mjs";
import { filesRateProblems }
  from "../../../../tools/lib/page-rate.mjs";
import { standsNow } from "./build-gate";
import type { HostKit } from "./kit";
import { hostRights } from "./asset-rights";
import { buildSiteReports } from "./site-reports";
import { keepZip } from "./zip-store";

type Site = { path: string; bytes: Uint8Array }[];

/** The domain the client named is written into the site now (LEDGER
 * 4tc): robots, sitemap, llms, canonical, schema and the share picture
 * go through the same technical layer every build gets, and the page
 * gates run again with the address. Without the domain the delivery
 * refuses (its gate tells the client, once). */
async function addressed(env: MarketingJobEnv, client: string, job: string,
  files: Site) {
  const o = await marketingZipOrigin(env, client, job);
  if (!o.ok) return o;
  const laid = handoverSite({ files, domain: o.domain,
    now: env.now().slice(0, 10) });
  if (laid.ok) return { ok: true as const, files: laid.files as Site };
  const invalid = laid.badDomain === true;
  const text = marketingClientLine("handover.originInvalid",
    { domain: o.domain });
  if (invalid) {
    await env.store.create(client, "client-message", { id: `${job}/`
      + "origin-invalid", client, jobNumber: job, direction: "out",
    state: "queued", reason: "origin-invalid", text, at: env.now() });
  }
  return { ok: false as const, code: invalid ? "origin-invalid"
    : "handover-gate", message: `the site is not handed over with `
    + `${o.domain}: ${laid.problems.join("; ")}` };
}

/** The licence lines are read from the asset records with `rights`
 * (the host's config and font files unless a test gives its own). The
 * two reports are made from the finished site with the real tools
 * unless a test supplies them (WU-6). */
export async function deliverSiteZip(k: HostKit, i: { client: string;
  job: string; version: number; name: string; files: Site;
  /** 5cr: the client's hosting PDF and host; without the PDF the
   * package refuses the delivery. The runner passes none yet. */
  pack?: MarketingPack;
  rights?: AssetRightsContext;
  reports?: { scan: string; audit: string };
  /** Replaces the QA gate over the delivered bundle (tests). */
  qa?: (file: string, d: { handlers: string[] }) => Promise<string[]>;
  /** Replaces the page frame-rate check (tests). */
  pageRate?: (files: Site) => Promise<string[]>;
  /** 5co: the eye record of exactly these files (reviewSite), or the
   * seat that reviews them now. Without either, nothing is sent. */
  look?: unknown;
  ask?: (r: object) => Promise<{ text: string; costUsd?: number }> }) {
  const env: MarketingJobEnv = { store: k.ports.store,
    now: () => new Date().toISOString(), stands: standsNow };
  const site = await addressed(env, i.client, i.job, i.files);
  if (!site.ok) return site;
  // the delivered bundle is opened once more, as the client's visitors
  // will: a fault stops the delivery
  const qa = await bundleQaFaults(site.files, i.qa ? { qa: i.qa } : {});
  if (qa.length) return { ok: false as const, code: "qa-gate",
    message: `the delivered site fails the QA gate: ${qa.slice(0, 6)
      .join("; ")}` };
  const unseen = await siteLook(site.files, i);
  if (unseen.length) return { ok: false as const, code: "look-gate",
    message: `the delivered site is not cleared by the reviewer: ${unseen
      .slice(0, 6).join("; ")}` };
  const reports = i.reports ?? await buildSiteReports(i.name, site.files);
  const { rights: given, reports: _r, files: _f, qa: _q,
    pageRate, look: _l, ask: _a, ...rest } = i;
  return marketingDeliverZip(env, { kind: "system", id: "delivery" },
    { ...rest, files: site.files, reports, rights: given ?? hostRights(),
      keep: (_name, bytes) => keepZip(i.client, bytes),
      pack: i.pack ?? { host: "other", pdfs: [] },
      pageRate: (files) => (pageRate ?? filesRateProblems)([...files]) });
}
