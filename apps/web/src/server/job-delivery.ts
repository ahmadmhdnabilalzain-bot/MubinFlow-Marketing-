// The delivery end of a website job on the host (LEDGER 4lo, 4lt):
// what the client's job page shows and what its acts do. The rules
// are the packages' own functions; this file only reads the book and
// the Store and hands them over. Loaded by file address (load.ts).
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  marketingAdjustmentAsked, marketingBuildFactsOf, marketingFinalApproval,
  marketingHostingAnswered, marketingMayBuild, marketingOrderFacts,
  MARKETING_BUY_STEPS, MARKETING_HOST_CHOICES,
  type MarketingHostChoice, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import {
  fetchHttp, marketingCheckLiveAndFile, systemResolver, withTimeout,
} from "@payroll/marketing-site-deploy";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";

const envOf = (k: HostKit): MarketingJobEnv => ({ store: k.ports.store,
  now: () => new Date().toISOString() });
const byClient = (s: Seat) => ({ kind: "client" as const,
  id: s.signer.userId });

/** What the job page shows, read in one place. */
export async function jobView(k: HostKit, client: string, job: string) {
  const s = k.ports.store;
  const j = await s.get(client, "job", job);
  if (!j.ok) return null;
  const period = new Date().toISOString().slice(0, 7);
  const gate = await marketingMayBuild(s, client, job,
    await marketingBuildFactsOf(s, client, job, period));
  const pay = await marketingOrderFacts(s, client, job);
  const [h, rounds, ap, lc] = await Promise.all([
    s.get(client, "job-hosting", job),
    s.list(client, "job-adjustment", (x) => x.jobNumber === job),
    s.list(client, "job-approval", (x) => x.jobNumber === job),
    s.list(client, "job-live-check", (x) => x.jobNumber === job)]);
  const paid = pay.orders.find((o) => o.id === pay.order)?.paid === true;
  const waiting = gate.missing.map((m) => m.artifact);
  return { job: j.record, gate: { ok: gate.ok, code: gate.code ?? null,
    waiting }, order: pay.order ?? null, paid,
  hosting: h.ok ? h.record : null,
  rounds: rounds.ok ? rounds.records.map((r) => r.record) : [],
  approval: ap.ok ? ap.records.map((r) => r.record).at(-1) ?? null : null,
  live: lc.ok ? lc.records.map((r) => r.record).at(-1) ?? null : null,
  steps: MARKETING_BUY_STEPS.map((x) => x.id) };
}

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** The client's hosting answer, filed on the job. */
export async function saveHosting(k: HostKit, seat: Seat, client: string,
  job: string, f: FormData) {
  const host = text(f, "host") as MarketingHostChoice;
  const domain = text(f, "domain");
  return marketingHostingAnswered(envOf(k), client, job, byClient(seat),
    { host, registrar: text(f, "registrar"),
      ...(domain ? { domain } : {}),
      dnsHolder: host === "cloudflare" ? "cloudflare"
        : host === "godaddy" ? "godaddy"
          : host === "uae-registrar" ? "uae-registrar" : "unknown" });
}

/** A change the client asks for: one round, one patch step. */
export const askChange = (k: HostKit, seat: Seat, client: string,
  job: string, f: FormData) => marketingAdjustmentAsked(envOf(k), client,
  job, byClient(seat), text(f, "request"));

/** The client's approval of the final version. */
export async function approveFinal(k: HostKit, seat: Seat, client: string,
  job: string) {
  const d = await k.ports.store.list(client, "document", (x) =>
    x.jobNumber === job && x.envelope.artifact === "website-build");
  const version = d.ok ? d.records.reduce((m, x) =>
    Math.max(m, x.record.envelope.version), 0) : 0;
  if (version === 0) return { ok: false as const, code: "no-build",
    message: "there is no build to approve yet" };
  const env = envOf(k);
  return marketingFinalApproval(env, byClient(seat), { client,
    jobNumber: job, version, at: env.now(), approvedBy: {
      name: seat.signer.name, role: seat.signer.role },
    proof: "the approve button on the job page" });
}

type LiveDeps = Parameters<typeof marketingCheckLiveAndFile>[3];
const REAL: LiveDeps = { http: withTimeout(fetchHttp, 15_000),
  resolver: systemResolver };

const WALK = 200;
/** The pages of a built site folder: each .html or .txt file, as its
 * address. */
export function builtPages(dir: string) {
  const out: { path: string; bytes: Uint8Array }[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = path.join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(html|txt)$/.test(n) && out.length < WALK) {
        const rel = path.relative(dir, p).split(path.sep).join("/")
          .replace(/index\.html$/, "");
        out.push({ path: `/${rel}`, bytes: readFileSync(p) });
      }
    }
  };
  walk(dir);
  return out;
}

/** The agency's live check of the deployed site, filed on the job. The
 * built files are read from a named folder under the builds root. */
export async function runLiveCheck(k: HostKit, client: string, job: string,
  f: FormData, deps: LiveDeps = REAL) {
  const name = text(f, "build");
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(name)) return { ok: false as const,
    code: "bad-build", message: "name the build folder" };
  const root = process.env["MARKETING_BUILDS_DIR"]
    ?? path.join(process.cwd(), "builds");
  const pages = builtPages(path.join(root, name));
  const type = text(f, "type") === "CNAME" ? "CNAME" as const : "A" as const;
  const r = await marketingCheckLiveAndFile(envOf(k), client,
    { kind: "person", id: "operator" },
    deps, { jobNumber: job, domain: text(f, "domain"),
      pointsAt: { type, content: text(f, "points-at") },
      version: Number(text(f, "version")) || 1, pages });
  return r.filed.ok ? { ok: true as const, passed: r.result.passed,
    problems: r.result.problems }
    : { ok: false as const, code: r.filed.code, message: r.filed.message };
}

export { MARKETING_HOST_CHOICES };
