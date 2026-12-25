// One profile, read by every service (LEDGER 4zq): the real prompt each
// seat is sent is captured and must carry what the client once gave.
// The services are read from the registries the app itself runs on, so a
// new job or intake service fails here until its prompt is proved.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  MARKETING_INTAKE_SERVICES, marketingDossierAdd, marketingEmptyDossier,
} from "@payroll/contract";
import { afterAll, describe, expect, it } from "vitest";
import { runnerIntakeAgent } from "../../runner/src/intake-agents";
import { runnerSocialAgents } from "../../runner/src/social-agents";
import { JOBS } from "../../worker-service/src/jobs-table";
import { memoryRecords } from "../../worker-service/src/records";
import { marketingIntakeChat } from "../../marketing/src/marketing/services";
import { t9Rig } from "../../marketing/tests/marketing/services/t9-kit";
import { adsMaker } from "../src/ads-maker";
import { wishesOf } from "../src/search-reach";
import { giveFacts, briefWithProfile }
  from "../../../tools/lib/client-dossier.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const SAID = "Every loaf is baked before four";
const AT = "2026-12-22T10:00:00.000Z";
const CLIENT = "demo-bakery";
const temp: string[] = [];
const SLOW = 60_000;
const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 1000 };
const MONTH = { count: 4, firstDay: "2026-12-28" };
const folder = () => {
  const d = mkdtempSync(path.join(tmpdir(), "seats-"));
  temp.push(d);
  return d;
};
afterAll(() => temp.forEach((d) => rmSync(d,
  { recursive: true, force: true })));

const dossier = () => marketingDossierAdd(marketingEmptyDossier(CLIENT), [
  { area: "difference", say: SAID,
    source: { kind: "chat", ref: "chat" } }], AT).dossier;
const held = async () => {
  const r = memoryRecords();
  await r.put("client-dossier", CLIENT, dossier());
  return r;
};
const tool = async (f: string) => import(pathToFileURL(
  path.join(ROOT, f)).href);

/** A model session that keeps every prompt and answers nothing. */
function recording() {
  const prompts: string[] = [];
  return { prompts, session: { run: async (r: { system: string;
    first: string }) => {
    prompts.push(`${r.system}\n${r.first}`);
    return { reason: "error" as const, turns: 1, costMicros: 0,
      error: "recorded", usage: { inputTokens: 0, outputTokens: 0,
        cachedTokens: 0 } };
  } } };
}
const cfg = (session: never) => ({ root: ROOT, model: "m", session,
  limits: LIMITS });
const asks = () => {
  const prompts: string[] = [];
  return { prompts, ask: async (q: any, ...rest: string[]) => {
    prompts.push(typeof q === "string" ? [q, ...rest].join("\n")
      : `${q.system ?? ""}\n${q.task}`);
    return "{}";
  } };
};

async function intake(service: string): Promise<string[]> {
  const rig = await t9Rig();
  const s = recording();
  const chat = marketingIntakeChat({ ports: rig.ports,
    agent: runnerIntakeAgent(cfg(s.session as never) as never),
    reviewer: async () => ({ enough: true, gaps: [] }),
    profile: { read: async () => dossier(), keep: async () => {} } });
  await chat.start({ client: CLIENT, order: "o-1",
    service: service as never });
  return s.prompts;
}

async function website(): Promise<string[]> {
  const file = path.join(folder(), "profile.json");
  writeFileSync(file, JSON.stringify(dossier()));
  const c = await tool("tools/lib/order-context.mjs");
  const order = { client: CLIENT, profile: { file, client: CLIENT } };
  return [c.orderContext(order)];
}

async function social(): Promise<string[]> {
  const records = await held();
  const s = recording();
  const w = await tool("tools/lib/social-order-wiring.mjs");
  const base = folder();
  const { ports } = await w.socialOrderWiring({ records, model: "m", base,
    jobsRoot: path.join(base, "jobs"), catalogue: "", memory: false,
    agents: runnerSocialAgents(cfg(s.session as never) as never),
    briefOf: async () => ({ languages: ["en"], business: "Demo Bakery",
      sector: "bakery", goals: "orders", tone: "warm" }) });
  await ports.makeNext(CLIENT, "o-1", 0, AT, [], MONTH)
    
    .catch(() => undefined);
  return s.prompts;
}

async function logo(): Promise<string[]> {
  const a = asks();
  const l = await tool("tools/lib/logo-run.mjs");
  const files: Record<string, unknown> = { "brief.json": { business: "D" },
    "sheet.json": { sector: "bakery", tradeName: { en: "Demo" } } };
  const st = { get: (k: string, d?: unknown) => files[k] ?? d,
    dir: mkdtempSync(path.join(tmpdir(), "seat-logo-")),
    put: () => {}, save: () => {} };
  await l.makers({ st, ask: a.ask, symbols: {},
    profile: { records: await held(), client: CLIENT } })
    .routes(CLIENT, "o-1", 1).catch(() => undefined);
  return a.prompts;
}

async function search(): Promise<string[]> {
  const a = asks();
  const records = await held();
  await wishesOf({ ask: a.ask, profile: async (c: string) =>
    (await giveFacts(records, c)).block,
  pages: [{ id: 1, link: "https://demo.example/a", title: "A" }] as never,
  order: { id: "S-1", client: CLIENT, site: "https://demo.example/",
    set: { items: [{ id: "title-missing",
      evidence: [{ url: "https://demo.example/a" }] }] } } as never })
    
    .catch(() => undefined);
  return a.prompts;
}

async function ads(): Promise<string[]> {
  const a = asks();
  const records = await held();
  await adsMaker({ ask: a.ask, form: async () => ({ client: CLIENT,
    goal: "messages", emirates: ["sharjah"], languages: ["en"] }) as never,
  brief: async (c) => briefWithProfile(records, c, { business: "Demo",
    sector: "bakery", goals: "orders", tone: "warm" }) })(CLIENT, "o-1",
    { platforms: [{ platform: "meta-ads" }] } as never)
    
    .catch(() => undefined);
  return a.prompts;
}

// the order jobs that write for a client, and how each is proved
const WRITES: Record<string, () => Promise<string[]>> = {
  "website-order": website, "social-order": social, "logo-order": logo,
  "search-order": search, "ads-order": ads,
};
// the jobs that write nothing of their own from a brief: they read,
// count, schedule, send or stop what was already made and approved
const READS_ONLY = ["social-insights", "schedule-order", "ads-run",
  "ads-close", "ads-report", "ads-figures", "ads-listen", "ads-commerce",
  "ads-crisis"];

describe("every service is given the profile", () => {
  it("no order job is unaccounted for", () => {
    const orders = JOBS.filter((j) => j.every === "order").map((j) => j.id);
    expect(orders.filter((id) => !WRITES[id] && !READS_ONLY.includes(id)))
      .toEqual([]);
    expect(orders).toEqual(expect.arrayContaining(Object.keys(WRITES)));
  });

  it.each(Object.keys(WRITES))("%s sends it to its seat", async (job) => {
    const prompts = await WRITES[job]!();
    expect(prompts.length).toBeGreaterThan(0);
    expect(prompts[0]).toContain(SAID);
  }, SLOW);

  it.each([...MARKETING_INTAKE_SERVICES])(
    "the %s intake chat sends it to its agent", async (service) => {
      const prompts = await intake(service);
      expect(prompts.length).toBeGreaterThan(0);
      expect(prompts[0]).toContain(SAID);
    }, SLOW);
});
