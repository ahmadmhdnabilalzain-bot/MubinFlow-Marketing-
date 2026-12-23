// The assisted sign-in on the host (LEDGER 4np): the one-time form
// keeps the client's login sealed; the run signs in through a browser
// with the packages' own runner; the sign-in code is asked live and
// held in memory only; the login is deleted when the live check
// passes or after 24 hours. Nothing here logs a value. Loaded by file
// address (load.ts).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import {
  marketingRaiseTicket, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import {
  marketingAssistedProvider, marketingBrowserPage,
  marketingConnectAssisted, marketingKeepLogin, marketingPageAllowed,
  type AssistedReport, type ConnectDeps, type HostingDeps,
} from "@payroll/marketing-domain-connect";
import type { HostKit } from "./kit";
import { hostingDeps } from "./job-delivery";

const START = { godaddy: "https://sso.godaddy.com/",
  cloudflare: "https://dash.cloudflare.com/login" } as const;
export type RunState = { state: "running" | "needs-code" | "done"
  | "stopped"; report?: AssistedReport };
const runs = new Map<string, RunState>();
const codes = new Map<string, (c: string) => void>();
const key = (client: string, job: string) => `${client}/${job}`;
const text = (f: FormData, k: string) => String(f.get(k) ?? "");

/** Where the run stands; none if it has not started. */
export const assistedState = (client: string, job: string) =>
  runs.get(key(client, job)) ?? null;

/** The client's login, from the one-time form: sealed, never echoed. */
export async function keepAssistedLogin(k: HostKit, client: string,
  job: string, f: FormData) {
  const h = await k.ports.store.get(client, "job-hosting", job);
  if (!h.ok || !h.record.domain) return { ok: false as const,
    code: "no-hosting", message: "name the domain first" };
  const r = await marketingKeepLogin({ env: env(k), secrets:
    k.ports.secrets, adapter: k.capabilities.adapter, now: new Date() },
  { client, job, domain: h.record.domain,
    provider: h.record.registrar || h.record.host,
    user: text(f, "user"), pass: text(f, "pass") });
  return r.ok ? { ok: true as const } : { ok: false as const,
    code: r.code, message: r.message };
}

const env = (k: HostKit): MarketingJobEnv => ({ store: k.ports.store,
  now: () => new Date().toISOString() });

/** The code the client types in the job page, handed to the run that
 * waits for it. It is held in memory, never written. */
export function deliverCode(client: string, job: string, code: string) {
  const w = codes.get(key(client, job));
  if (!w || !code.trim()) return false;
  runs.set(key(client, job), { state: "running" });
  w(code.trim());
  return true;
}

const waitForCode = (id: string) => new Promise<string | null>((done) => {
  const t = setTimeout(() => { codes.delete(id); done(null); }, 120_000);
  codes.set(id, (c) => { clearTimeout(t); codes.delete(id); done(c); });
});

const shotsRoot = () => process.env["MARKETING_ASSISTED_SHOTS"]
  ?? path.join(process.cwd(), "assisted-shots");

function depsFor(k: HostKit, client: string, job: string, h: HostingDeps,
  provider: "godaddy" | "cloudflare"): ConnectDeps {
  const id = key(client, job);
  return { env: env(k), secrets: k.ports.secrets,
    adapter: k.capabilities.adapter, now: new Date(),
    browser: async () => {
      const exe = process.env["MARKETING_CHROMIUM"];
      const b = await chromium.launch({ args: ["--no-sandbox"],
        ...(exe ? { executablePath: exe } : {}) });
      const page = await (await b.newContext()).newPage();
      page.on("close", () => { void b.close(); });
      return marketingBrowserPage(page,
        (u) => marketingPageAllowed(provider, u));
    },
    startUrl: (p) => START[p],
    askCode: () => { runs.set(id, { state: "needs-code" });
      return waitForCode(id); },
    keepShot: async (n, bytes) => {
      const dir = path.join(shotsRoot(), job); mkdirSync(dir,
        { recursive: true });
      const file = path.join(dir, `${String(n).padStart(3, "0")}.png`);
      writeFileSync(file, bytes);
      return file;
    },
    openTicket: async (why) => { await marketingRaiseTicket({
      store: k.ports.store, notify: k.ports.notify,
      now: () => new Date().toISOString() }, client, { kind: "stuck",
      page: `/client/job/${job}`, step: "hosting", lang: "en",
      words: `The assisted sign-in stopped: ${why}`.slice(0, 1900) }); },
    http: h.http, lookup: h.lookup,
    records: [{ type: "A", name: "@", value: h.records.ip, ttl: 3600 },
      { type: "CNAME", name: "www", value: h.records.cname, ttl: 3600 }],
    pointsAt: { type: "A", content: h.records.ip } };
}

/** Starts the run in the background; the page asks `assistedState`. */
export async function startAssisted(k: HostKit, client: string,
  job: string) {
  const h = await k.ports.store.get(client, "job-hosting", job);
  const d = hostingDeps(job, "en");
  if (!h.ok || !h.record.domain) return { ok: false as const,
    code: "no-hosting", message: "name the domain first" };
  if (!d) return { ok: false as const, code: "no-records",
    message: "the site host's records are not set" };
  const provider = marketingAssistedProvider(h.record.registrar
    || h.record.host);
  if (!provider) return { ok: false as const, code: "no-assisted-path",
    message: "we cannot do this for that provider yet" };
  const id = key(client, job);
  const at = runs.get(id)?.state;
  if (at === "running" || at === "needs-code") return { ok: true as const };
  runs.set(id, { state: "running" });
  void marketingConnectAssisted(depsFor(k, client, job, d, provider),
    client, job, h.record.domain, h.record.registrar || h.record.host)
    .then((a) => runs.set(id, a.ok ? { state: a.report.passed ? "done"
      : "stopped", report: a.report } : { state: "stopped" }))
    .catch(() => runs.set(id, { state: "stopped" }));
  return { ok: true as const };
}
