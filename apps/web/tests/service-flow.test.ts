import { MARKETING_NO_LIST_SHOWN }
  from "@payroll/marketing/marketing";
import { holding }
  from "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_FIELDS, MARKETING_SIGNUP_SERVICES,
  type MarketingIntakeService,
} from "@payroll/contract";
import {
  marketingMemoryHost, type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { memoryRecords } from "@payroll/marketing-worker-service";
import {
  chatAct, chatView, type ChatPeople,
} from "../src/server/chat-run";
import { SERVICE_HOOKS, startServiceOrder } from
  "../src/server/service-hooks";
import { SERVICE_CHATS } from "../src/lib/service-chats";
import { CLIENT, jobWorld } from "./job-world";
import { allOf, opening, yesReviewer, STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { DIFFERENCE, POSITIONING } from "./positioning-fixture";

// no page here: the test declares that it shows no list
const shownNone = { shown: MARKETING_NO_LIST_SHOWN };

// LEDGER 5di, 4rk, 4ri: the five services launch together, each with
// its own chat and its own order machine started from the signed
// intake. The sign-up takes each of the five; one client holds one chat
// for each service; a hook that is not built says so, in the history.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const LAUNCH = SERVICE_CHATS.filter((s) => s.launch);
const GUARD = (service: MarketingIntakeService) => ({
  sector: { words: "A home bakery", id: "food-drink" },
  benchmarks: [],
  assets: { copy: true, photos: false, logo: false },
  deliverables: [`Your ${service}, as agreed`] });
const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known" as const, status: "met" as const }];
const floorOf = (service: MarketingIntakeService) => {
<<<<<<< HEAD
  const f = MARKETING_INTAKE_FIELDS[service];
  return [...f.required, ...f.optional].map((field) => ({ field,
    value: field === "site" ? (service === "search-optimisation"
      ? "example.ae" : "none")
      : field === "language" ? "English"
      : field === "notReady" ? "nothing" : `answer for ${field}` }));
||||||| merged common ancestors
  const f = MARKETING_INTAKE_FIELDS[service];
  return [...f.required, ...f.optional].map((field) => ({ field,
    value: field === "site" ? "none"
      : field === "notReady" ? "nothing" : `answer for ${field}` }));
=======
  return allOf(service, [{ field: "site", value: "none" }]
    .filter(() => MARKETING_INTAKE_FIELDS[service].site));
>>>>>>> origin/claude/w-fourth-join
};
const peopleFor = (service: MarketingIntakeService): ChatPeople => {
  let n = 0;
<<<<<<< HEAD
  return { reviewer: (async () => ({ enough: true, gaps: [] })) as
    MarketingIntakeReviewer,
  agent: holding((async () => n++ < 1 ? { say: "Tell me about it." }
||||||| merged common ancestors
  return { reviewer: (async () => ({ enough: true, gaps: [] })) as
    MarketingIntakeReviewer,
  agent: (async () => n++ < 1 ? { say: "Tell me about it." }
=======
  return { reviewer: yesReviewer,
  agent: opening(async () => n++ < 1 ? { say: "Tell me about it." }
>>>>>>> origin/claude/w-fourth-join
    : { say: `Send this? ${DIFFERENCE}. We deliver: Your ${service}, `
      + "as agreed.", positioning: POSITIONING,
      ready: true, floor: floorOf(service), needs: NEEDS,
      brief: [{ heading: "Business", text: "A home bakery in Dubai." }],
      brandSource: { kind: "none" }, ...GUARD(service) }) as
    MarketingIntakeAgent) };
};

describe("sign-up takes each of the five services", () => {
  it("lists exactly the launching services' intake sets", () => {
    expect(LAUNCH.map((s) => s.intake).sort()).toEqual(
      [...MARKETING_SIGNUP_SERVICES].sort());
  });
  it("opens an order and a job for each, named by the service",
    async () => {
      const jobs: string[] = [];
      for (const [i, s] of MARKETING_SIGNUP_SERVICES.entries()) {
        const day = `2027-0${i + 2}-01`;
        const r = await w.w.flow.choose(CLIENT, "lean",
          { start: day, days: 30 }, s);
        expect(r.ok, `${s}: ${r.ok ? "" : r.message}`).toBe(true);
        if (r.ok) jobs.push(r.job ?? "");
      }
      expect(jobs.every(Boolean)).toBe(true);
      const list = await w.kit.ports.store.list(CLIENT, "job");
      const kinds = list.ok ? list.records.map((x) => x.record.kind) : [];
      for (const s of MARKETING_SIGNUP_SERVICES) {
        expect(kinds).toContain(s);
      }
    });
  it("refuses a service we no longer sell, and an unknown one",
    async () => {
      const a = await w.w.flow.choose(CLIENT, "lean",
        { start: "2027-09-01", days: 30 }, "conversion");
      expect(a).toMatchObject({ ok: false, code: "bad-service" });
      const b = await w.w.flow.choose(CLIENT, "lean",
        { start: "2027-09-01", days: 30 }, "nonsense");
      expect(b).toMatchObject({ ok: false, code: "bad-service" });
    });
});

describe("one chat for each service", () => {
  it("keeps the chats of one client apart", async () => {
    const ports = marketingMemoryHost({
      start: "2026-12-16T09:00:00.000Z" }).ports;
    for (const s of MARKETING_SIGNUP_SERVICES) {
      const r = await chatAct(ports, peopleFor(s), { kind: "start",
        client: "demo-bakery", order: `o-${s}`, service: s });
      expect(r.ok, `${s}: ${r.message}`).toBe(true);
    }
    for (const s of MARKETING_SIGNUP_SERVICES) {
      const v = await chatView(ports, "demo-bakery", s);
      expect(v).toMatchObject({ service: s, order: `o-${s}` });
    }
    const start = (order: string) => chatAct(ports,
      peopleFor("logo-identity"), { kind: "start", client: "demo-bakery",
        order, service: "logo-identity" });
    // the same order's chat is not opened twice
    expect(await start("o-logo-identity"))
      .toMatchObject({ ok: false, code: "exists" });
    // the same service bought again opens for the new order: what was
    // said stays, and no other service's chat moves
    const before = await chatView(ports, "demo-bakery", "logo-identity");
    expect(await start("o-2")).toMatchObject({ ok: true });
    const next = await chatView(ports, "demo-bakery", "logo-identity");
    expect(next).toMatchObject({ order: "o-2", status: "open" });
    expect(next?.turns.slice(0, before?.turns.length))
      .toEqual(before?.turns);
    expect(await chatView(ports, "demo-bakery", "website"))
      .toMatchObject({ order: "o-website" });
    // a reply in one service's chat is heard there and nowhere else
    const turns = async (s: string) =>
      (await chatView(ports, "demo-bakery", s))!.turns.length;
    const was = [await turns("organic-social"),
      await turns("logo-identity")];
    await chatAct(ports, peopleFor("organic-social"), { kind: "reply",
      client: "demo-bakery", text: "hello", service: "organic-social" });
    expect(await turns("organic-social")).toBeGreaterThan(was[0]!);
    expect(await turns("logo-identity")).toBe(was[1]);
  });
});

describe("the signed intake starts the order machine (5di)", () => {
  it("has a named hook for every service, built or said to be pending",
    () => {
      expect(Object.keys(SERVICE_HOOKS).sort()).toEqual(
        [...MARKETING_SIGNUP_SERVICES].sort());
    });
  it("hand-over of a signed intake starts its service's machine",
    async () => {
      const s = "search-optimisation";
      const ports = w.kit.ports;
      const jobs = await ports.store.list(CLIENT, "job",
        (j) => j.kind === s);
      const job = jobs.ok ? jobs.records[0]!.record : null;
      expect(job).not.toBeNull();
      const p = { ...peopleFor(s), records: memoryRecords() };
      const st = await chatAct(ports, p, { kind: "start",
        client: CLIENT, order: job!.order ?? "o", service: s });
      const rp = await chatAct(ports, p, { kind: "reply",
<<<<<<< HEAD
        client: CLIENT, text: "all, I like example.com", service: s });
      const cf = await chatAct(ports, p, { kind: "confirm", ...shownNone,
||||||| merged common ancestors
        client: CLIENT, text: "all, I like example.com", service: s });
      const cf = await chatAct(ports, p, { kind: "confirm",
=======
        client: CLIENT, service: s,
        text: `all, I like example.com. ${STORY}` });
      const cf = await chatAct(ports, p, { kind: "confirm",
>>>>>>> origin/claude/w-fourth-join
        client: CLIENT, text: "Confirmed", service: s });
      expect([st.ok, rp.ok, cf.ok], JSON.stringify([st, rp, cf]))
        .toEqual([true, true, true]);
      const done = await chatAct(ports, p, { kind: "hand-over",
        client: CLIENT, service: s });
      // the yes itself handed over and started it
      expect(done).toMatchObject({ ok: true, machine: "already" });
      const h = await ports.store.list(CLIENT, "job-history",
        (e) => e.jobNumber === job!.number && e.step === "order-machine");
      expect(h.ok && h.records.map((x) => x.record.ref))
        .toEqual(["search-order"]);
    });
  it("starts each once and writes it in the job's history", async () => {
    const at = new Date().toISOString();
    const jobs = await w.kit.ports.store.list(CLIENT, "job");
    if (!jobs.ok) throw new Error("no jobs");
    const byKind = new Map(jobs.records.map((j) => [j.record.kind,
      j.record.number]));
    const out: Record<string, unknown> = {};
    for (const s of MARKETING_SIGNUP_SERVICES) {
      const job = byKind.get(s)!;
      const base = { ports: w.kit.ports, client: CLIENT, order: `o-${s}`,
        job, service: s, at, site: "https://example.com/" };
      out[s] = await startServiceOrder(base);
      const twice = await startServiceOrder(base);
      expect(twice).toMatchObject({ ok: true, machine: "already" });
      const h = await w.kit.ports.store.list(CLIENT, "job-history",
        (e) => e.jobNumber === job && e.step === "order-machine");
      expect(h.ok && h.records).toHaveLength(1);
    }
    // started at hand-over above: found, not started again
    expect(out["search-optimisation"]).toMatchObject({ ok: true,
      machine: "already" });
    expect(out["organic-social"]).toMatchObject({ ok: true,
      machine: "social-order" });
    expect(out["website"]).toMatchObject({ ok: true,
      machine: "website-order" });
    expect(out["logo-identity"]).toMatchObject({ ok: false,
      code: "hook-pending", machine: "logo-order" });
    expect(out["paid-social"]).toMatchObject({ ok: false,
      code: "hook-pending", machine: "campaigns-order" });
  });
});
