// Delivery of a finished site (LEDGER 4qt): we never host, so every
// client gets it as a zip with a README in English and Arabic, whatever
// host they named. One transaction files the delivery, the history
// events and the message that carries the download, with the follow-up
// "no host yet" for a client with none, then closes the order on our
// side. Nothing waits on the client getting a host.
import { marketingTalkHold } from "./talks";
import {
  marketingDeliveryKey, type MarketingClientMessage, type MarketingJobBy,
  type MarketingJobDelivery,
} from "@payroll/contract";
import { createHash } from "node:crypto";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import { marketingRaiseNoHost } from "./client-followup";
import { marketingLogIn, type MarketingJobEnv } from "./job";
import { marketingLaunchProblems } from "./job-launch-gate";
import { marketingZipOrigin } from "./zip-origin";
import {
  marketingGuideFiles, marketingGuideMissing, type GuideOptions,
} from "./zip-guide";
import {
  marketingAssetLines, type AssetRightsContext,
} from "./asset-rights";
import {
  marketingFontTextsMissing, marketingReportFiles, marketingReportProblems,
  marketingReportsMissing, type ZipReports,
} from "./zip-reports";
import { marketingZip, type ZipEntry } from "./zip-write";
import { marketingDeliveryText, marketingZipReadme }
  from "./zip-delivery-text";

type A<T extends object = object> = Promise<MarketingAnswer<T, string>>;

/** What the delivery needs: the built site, and where the zip is kept
 * (`keep` writes it and answers the place it was kept at). */
export type MarketingZipInput = { client: string; job: string;
  version: number; name: string; files: readonly ZipEntry[];
  /** The two reports of the finished site (rival rows WU-6); the
   * licence lines are read from the asset records, never given. A zip
   * goes without neither. */
  reports: { scan: string; audit: string };
  /** The config and font licence files the licence lines are read with. */
  rights: AssetRightsContext;
  keep: (fileName: string, bytes: Buffer) => string;
  /** The page frame-rate check of the site's files (rule 5ai): what
   * stops the delivery; [] when the pages were measured and pass. */
  pageRate: (files: readonly ZipEntry[]) => Promise<string[]> };

/** The zip of a built site: its files, the set-up guide PDFs every
 * website zip carries (LEDGER 4rx, 5ei), the reports, and the README. A
 * README, guide or reports folder of the site's own is not overwritten:
 * it is refused. `guide` is for tests that write the Arabic pages
 * whatever the gate says. */
export async function marketingBuildZip(name: string,
  files: readonly ZipEntry[], guide: GuideOptions = {},
  reports?: ZipReports): Promise<{ bytes: Buffer;
    listing: { path: string; bytes: number }[] }> {
  if (files.some((f) => f.path === "README.txt")) {
    throw new Error("the site holds a README.txt of its own");
  }
  if (files.some((f) => f.path.split("/")[0] === "guide")) {
    throw new Error("the site holds a guide folder of its own");
  }
  if (files.some((f) => f.path.split("/")[0] === "reports")) {
    throw new Error("the site holds a reports folder of its own");
  }
  const size = (f: ZipEntry) => ({ path: f.path, bytes: f.bytes.length });
  const guideFiles = await marketingGuideFiles(guide);
  const reportFiles = reports
    ? marketingReportFiles(name, files, reports) : [];
  const readme = Buffer.from(marketingZipReadme(name,
    [...files, ...reportFiles].map(size)), "utf8");
  const all = [...files, ...guideFiles, ...reportFiles,
    { path: "README.txt", bytes: readme }];
  const list = [...files, ...guideFiles, ...reportFiles].map(size);
  return { bytes: marketingZip(all), listing: [...list,
    { path: "README.txt", bytes: readme.length }] };
}

async function mayDeliver(env: MarketingJobEnv, i: MarketingZipInput):
  A {
  const job = await env.store.get(i.client, "job", i.job);
  if (!job.ok || job.record.kind !== "website") {
    return marketingRefuse("no-site-job", "no website job of that number");
  }
  const talks = await marketingTalkHold(env.store, i.client, i.job);
  if (talks !== null) return marketingRefuse("not-ready", talks);
  const p = await marketingLaunchProblems(env.store, i.client, i.job,
    { zip: true, stands: await env.stands?.(i.client, i.job) });
  if (p.length) return marketingRefuse("not-ready", p.join("; "));
  // the files that need the address are written at handover: no
  // domain named, no handover (the client is told, once)
  const o = await marketingZipOrigin(env, i.client, i.job);
  return o.ok ? marketingOk() : o;
}

/** Delivers the finished site as a zip and closes the order. */
export async function marketingDeliverZip(env: MarketingJobEnv,
  by: MarketingJobBy, i: MarketingZipInput): A<{ delivery:
    MarketingJobDelivery; message: MarketingClientMessage }> {
  const ok = await mayDeliver(env, i);
  if (!ok.ok) return ok;
  const slow = await i.pageRate(i.files);
  if (slow.length) return marketingRefuse("page-rate", slow.join("; "));
  const got = await marketingAssetLines(env.store, i.client, i.job,
    i.files, i.rights);
  if (got.problems.length) {
    return marketingRefuse("asset-unrecorded", "an asset has no usable "
      + `record, so no licence line: ${got.problems.join("; ")}`);
  }
  const reports: ZipReports = { licences: got.lines, ...i.reports,
    licenceTexts: got.texts };
  const bad = marketingReportProblems(i.files, reports);
  if (bad.length) {
    return marketingRefuse("reports-missing", "the zip is not sent "
      + `without its reports: ${bad.join("; ")}`);
  }
  // where they said their site is puts that host first (5ei); with no
  // answer the guide is made as it stands
  const hosted = await env.store.get(i.client, "job-hosting", i.job);
  const { bytes, listing } = await marketingBuildZip(i.name, i.files,
    hosted.ok ? { answer: hosted.record } : {}, reports);
  const paths = listing.map((f) => f.path);
  const lacks = marketingGuideMissing(paths);
  if (lacks.length) {
    return marketingRefuse("guide-missing", "the zip lacks the set-up "
      + `guide: ${lacks.join(", ")}`);
  }
  const noText = marketingFontTextsMissing(paths, got.fonts);
  if (noText.length) {
    return marketingRefuse("licence-text-missing", "a font ships with "
      + `no licence text beside it: ${noText.join(", ")}`);
  }
  const noReport = marketingReportsMissing(paths);
  if (noReport.length) {
    return marketingRefuse("reports-missing", "the zip lacks its "
      + `reports: ${noReport.join(", ")}`);
  }
  const fileName = `${i.job}-v${i.version}.zip`;
  const at = env.now();
  const delivery: MarketingJobDelivery = { client: i.client,
    jobNumber: i.job, version: i.version, kind: "zip",
    host: hosted.ok ? hosted.record.host : "none-yet",
    name: fileName, stored: i.keep(fileName, bytes),
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length, files: listing, at };
  const message: MarketingClientMessage = { id: `${i.job}/delivery-`
    + `v${i.version}`, client: i.client, jobNumber: i.job,
  direction: "out", state: "queued", reason: "delivery",
  text: marketingDeliveryText(i.name),
  delivery: marketingDeliveryKey(delivery), at };
  return file(env, by, delivery, message);
}

function file(env: MarketingJobEnv, by: MarketingJobBy,
  d: MarketingJobDelivery, message: MarketingClientMessage): A<{
    delivery: MarketingJobDelivery; message: MarketingClientMessage }> {
  const c = d.client, job = d.jobNumber;
  return env.store.transaction(c, async (tx) => {
    for (const [col, rec] of [["job-delivery", d],
      ["client-message", message]] as const) {
      const made = await tx.create(c, col, rec);
      if (!made.ok) return made;
    }
    const none = d.host === "none-yet";
    if (none) {
      const up = await marketingRaiseNoHost(tx, c, job, d.at);
      if (!up.ok) return up;
    }
    const events = [["delivered", `Site delivered as a zip (${d.name}, `
      + `${none ? "no host yet" : `host: ${d.host}`})`],
    ...none ? [["follow-up", "Follow-up raised: no host yet; reminders "
      + "at 30 and 90 days"] as const] : [],
    ["closed", "Closed on our side: delivered, nothing waits on a host"],
    ] as const;
    for (const [kind, what] of events) {
      const ev = await marketingLogIn(tx, env.now, { client: c, job, by,
        kind: kind as "delivered" | "follow-up" | "closed", ref: d.name,
        what });
      if (!ev.ok) return ev;
    }
    return marketingOk({ delivery: d, message });
  });
}
