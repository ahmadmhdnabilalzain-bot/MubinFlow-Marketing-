// The gate of a website launch (LEDGER 4lo, 4lc): the job's launch
// closes only when the hosting is recorded, every adjustment round is
// done, the client has approved the final version, and the site was
// found live on the client's domain at that version. Files handed
// over prove none of this. The records a launch needs come from the
// lifecycle data (`needsRecords`), so a change there changes the gate.
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import { buildGateProblems } from "@payroll/marketing-site-check/bar";
import type { MarketingStoreOps } from "../ports/store";

const NEEDED: readonly string[] = (MARKETING_LIFECYCLE["website-launch"] as
  { needsRecords?: readonly string[] }).needsRecords ?? [];

type Ops = MarketingStoreOps;

async function hosting(s: Ops, c: string, job: string) {
  const r = await s.get(c, "job-hosting", job);
  if (!r.ok) return ["no hosting record: where the site is hosted, "
    + "its registrar and who holds its DNS"];
  if (r.record.host === "none-yet" || !r.record.domain) {
    return ["no domain and host recorded yet, and no zip delivered: "
      + "the site goes out as a zip, or the client names a host"];
  }
  return [];
}

async function buildVersion(s: Ops, c: string, job: string):
Promise<number> {
  const d = await s.list(c, "document", (x) => x.jobNumber === job
    && x.envelope.artifact === "website-build");
  return d.ok ? d.records.reduce((m, x) =>
    Math.max(m, x.record.envelope.version), 0) : 0;
}

async function approval(s: Ops, c: string, job: string,
  stands?: string) {
  const out: string[] = [];
  const rounds = await s.list(c, "job-adjustment",
    (x) => x.jobNumber === job);
  if (!rounds.ok) out.push("the change rounds cannot be read");
  const open = rounds.ok ? rounds.records.filter((r) => !r.record.done)
    : [];
  for (const r of open) {
    out.push(`adjustment round ${r.record.round} is not done`);
  }
  const all = await s.list(c, "job-approval", (x) => x.jobNumber === job);
  const last = all.ok ? all.records.map((x) => x.record)
    .sort((a, b) => a.version - b.version
      || a.at.localeCompare(b.at)).at(-1) : undefined;
  if (!last) {
    return [...out, "the client has not approved the final version"];
  }
  const built = await buildVersion(s, c, job);
  if (last.version !== built) {
    out.push(`the client approved version ${last.version}, the build is `
      + `at version ${built}`);
  }
  if (stands !== undefined && stands !== last.fingerprint) {
    out.push("the site or its contact form changed since the client "
      + "approved it: the client approves it again");
  }
  const late = rounds.ok ? rounds.records.filter((r) =>
    r.record.askedAt > last.at) : [];
  for (const r of late) {
    out.push(`adjustment round ${r.record.round} was asked after the `
      + "approval");
  }
  return out;
}

async function live(s: Ops, c: string, job: string) {
  const all = await s.list(c, "job-live-check", (x) => x.jobNumber === job);
  const checks = all.ok ? all.records.map((x) => x.record)
    .sort((a, b) => a.at.localeCompare(b.at)) : [];
  const last = checks.at(-1);
  if (!last) return ["the site was not checked live on the client's "
    + "domain: handing over files does not close the job"];
  const ap = await s.list(c, "job-approval", (x) => x.jobNumber === job);
  const top = ap.ok ? Math.max(0, ...ap.records.map((x) =>
    x.record.version)) : 0;
  const out: string[] = [];
  if (!last.passed) out.push(`the live check of ${last.domain} failed`);
  if (last.version !== top) {
    out.push(`the live site is version ${last.version}, the approved one `
      + `is ${top}`);
  }
  return out;
}

/** 4el, 4iq: the site bar record of the approved version holds no
 * failing required check and a cold review that wins or ties. */
async function siteBar(s: Ops, c: string, job: string) {
  const ap = await s.list(c, "job-approval", (x) => x.jobNumber === job);
  const top = ap.ok ? Math.max(0, ...ap.records.map((x) =>
    x.record.version)) : 0;
  const all = await s.list(c, "job-site-bar", (x) => x.jobNumber === job
    && x.version === top);
  const last = all.ok ? all.records.map((x) => x.record)
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1) : undefined;
  if (!last) {
    return [`the site bar was not checked on version ${top}: site_check `
      + "and the cold review come first"];
  }
  return buildGateProblems({ results: last.results, cold: last.cold });
}

async function zipSent(s: Ops, c: string, job: string) {
  const r = await s.list(c, "job-delivery", (x) => x.jobNumber === job);
  return r.ok && r.records.length > 0;
}

const CHECKS: Record<string, (s: Ops, c: string, j: string,
  stands?: string) => Promise<string[]>> = { "hosting-record": hosting,
  "final-approval": approval, "live-check": live, "site-bar": siteBar };

/** Records a zip hand-over does not need (LEDGER 4qt): the client has
 * no host, so there is no host to record and no live site to check;
 * the approval and the site bar still stand. */
const ZIP_SKIPS = ["hosting-record", "live-check"];

/** What stops the launch closing; [] when nothing does. With `zip`, or
 * once the zip is filed, the host and the live check are not needed.
 * `stands` is the fingerprint of what is on disk now, when known: an
 * approval of anything else does not count. */
export async function marketingLaunchProblems(
  s: Ops, client: string, job: string,
  o: { zip?: boolean; stands?: string | undefined } = {},
): Promise<string[]> {
  const out: string[] = [];
  const sent = o.zip || await zipSent(s, client, job);
  for (const n of NEEDED) {
    if (sent && ZIP_SKIPS.includes(n)) continue;
    const check = CHECKS[n];
    out.push(...(check ? await check(s, client, job, o.stands)
      : [`the record ${n} has no check`]));
  }
  return out;
}
