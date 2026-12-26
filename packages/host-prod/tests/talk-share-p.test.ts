// Share P of the closed loop: the read-back page between the account
// manager and the writer, and the search change set between the senior
// seat and the maker. Both run for real (the runner's read-back step,
// the search machine); only the model's words are stood in.
import { HAVE_FORM } from "@payroll/marketing-worker-service";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { newSearchOrder, queuedMessages, tickSearchOrder,
  type OrderReadBack, type SearchOrder } from
  "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { readBackStep, type ReadBackAsk } from "../src/read-back-order";
import { checkedPage } from "../src/read-back-talk";
import { searchDoors, type Ask } from "../src/search-doors";
import { chatted, signed } from "./signed-store";
import { counted } from "../../../tools/talk-probes/calls.mjs";
import { probeFaults } from "../../../tools/talk-probes/shape.mjs";
import { CLIENT } from "./kit";
import { world } from "./order-world";

beforeAll(() => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "tp-")),
    "prices.json");
  fs.writeFileSync(file, JSON.stringify({ "logo-identity": "100.00" }));
  process.env["MARKETING_PRICES_FILE"] = file;
});

const AT = () => "2026-12-25T08:00:00.000Z";
const RULES = { seat: "performance-lead" };

/** The seats' words: what is answered is by role; `lost` fails once. */
type Say = { verdicts?: string[]; rule?: string; lost?: string[] };
const seats = (say: Say, calls: string[] = []): Ask =>
  counted(answering(say, calls));
const answering = (say: Say, calls: string[]): Ask => async (a) => {
  calls.push(a.role);
  // the writer is lost only while it answers the checker, never at first
  if (say.lost?.[0] === a.role && (a.role !== "client-onboarding"
    || a.task.includes('"refused"'))) {
    say.lost.shift();
    throw new Error("the run was lost");
  }
  if (a.system === HAVE_FORM) {
    return '{"confirmed":true,"words":"I have it."}';
  }
  if (a.system.includes("Rule on") || a.system.includes("Rule: your")) {
    return say.rule
      ?? '{"send":true,"words":"Send it.","drop":[],"stands":true}';
  }
  if (a.role === "client-onboarding") {
    return `{"en":"Page ${calls.length}","ar":"صفحة"}`;
  }
  if (a.role === "seo-specialist") return '{"words":"Done.","drop":[]}';
  const v = say.verdicts?.shift() ?? "OK";
  if (a.role === "account-manager") return v;
  // asked about a set it had returned, the senior says so in a note
  const notes = a.task.includes('"said"') ? ["My points are settled."] : [];
  return JSON.stringify(v === "OK" ? { verdict: "approved", notes }
    : { verdict: "returned", notes: [v] });
};

/** A paid order in the real host, its page made by the two seats. */
async function readBack(ask: Ask) {
  const page = (o: ReadBackAsk) =>
    checkedPage(o, { write: ask, check: ask }, AT);
  const paid: string[] = [];
  const w = await world("logo-identity", () => ({ readBack: { page },
    logo: { id: "logo", owns: () => true, paid: async (p) => {
      paid.push(p.order);
      return { ok: true };
    } } }));
  await w.s.callback(w.ev.body, w.ev.signature);
  await w.round();
  chatted(w.h.ports.store, "Keep it short.");
  const records = pgRecords(w.h.db, w.h.time.iso);
  const step = readBackStep(w.h, { page });
  const run = async () => { await step.run().catch(() => undefined); };
  const record = async () => (await records.get<OrderReadBack>(
    "order-read-back", `${CLIENT}/${w.order}`))!;
  const told = async () => (await queuedMessages(records, CLIENT))
    .map((m) => m.en).filter((t) => t.includes("Page "));
  return { ...w, records, paid, run, record, told };
}

/** A search order at its change set's approval, over the real doors. */
async function searchRun(say: Say) {
  const calls: string[] = [];
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "tp-s-"));
  const ports = searchDoors({ ask: seats(say, calls), store: signed, out });
  const o: SearchOrder = newSearchOrder("S-1", "c1",
    "https://client.example/", false, undefined, ["en", "ar"]);
  o.done = ["brief", "readback", "payment", "audit-technical",
    "audit-onpage", "audit-local", "audit-geo", "themes"];
  o.paid = true;
  o.findings = [{ id: "title-missing", level: "high",
    owner: "seo-specialist", count: 1,
    evidence: [{ url: "https://client.example/" }] }];
  const tick = () => tickSearchOrder(o, ports, AT(), RULES);
  return { o, tick, calls };
}

const stateOf = (o: SearchOrder) => o.talks?.map((t) => t.state);
const kinds = (t: { turns?: { kind: string }[] | undefined }, k: string) =>
  (t?.turns ?? []).filter((x) => x.kind === k).length;

describe("search-change-set", () => {
  it("unconfirmed holds the approval and the delivery", async () => {
    const s = await searchRun({ verdicts: ["Fix it."],
      lost: ["seo-specialist"] });
    await s.tick();
    expect(stateOf(s.o)).toEqual(["open"]);
    expect(s.o.done).not.toContain("approval");
    s.o.done.push("approval", "preview", "client-approval");
    s.o.approvedBy = "client";
    s.o.set!.approval = { seat: RULES.seat, verdict: "approved", at: AT(),
      notes: [] };
    await s.tick();
    expect(s.o.done).not.toContain("handover");
    expect(s.o.log.join()).toMatch(/talk S-1\/change-set\/1 is not conf/);
  });

  it("the senior's next verdict confirms, with no call after it",
    async () => {
      const s = await searchRun({ verdicts: ["Fix it.", "OK"] });
      await s.tick();
      expect(s.calls).toEqual(["performance-lead", "seo-specialist",
        "performance-lead"]);
      expect(stateOf(s.o)).toEqual(["confirmed"]);
      expect(s.o.done).toContain("approval");
    });

  it("a lost run is taken up in the same talk, and is stuck by name",
    async () => {
      const s = await searchRun({ verdicts: ["Fix it."],
        lost: ["seo-specialist"] });
      await s.tick();
      expect(s.o.log.join()).toMatch(/waits for seo-specialist/);
      await s.tick();
      expect(stateOf(s.o)).toEqual(["confirmed"]);
    });

  it("no other seat's verdict confirms it", async () => {
    const s = await searchRun({ verdicts: ["Fix it."],
      lost: ["seo-specialist"] });
    await s.tick();
    const real = searchDoors({ ask: seats({}),
      store: signed, out: os.tmpdir() });
    for (const seat of ["seo-specialist", "account-manager"]) {
      await tickSearchOrder(s.o, { ...real, approve: async () => ({ seat,
        verdict: "approved", at: "", notes: [] }) }, AT(), RULES);
      expect(s.o.done).not.toContain("approval");
      expect(stateOf(s.o)).toEqual(["answered"]);
    }
  });

  it("an old returned record with no talk is held until confirmed",
    async () => {
      const s = await searchRun({ lost: ["performance-lead"] });
      await s.tick();
      const old = s.o as SearchOrder & { returns?: number };
      s.o.done = [...s.o.done, "approval", "preview", "client-approval"];
      old.returns = 1;
      s.o.approvedBy = "client";
      s.o.set!.approval = { seat: RULES.seat, verdict: "approved",
        at: AT(), notes: [] };
      delete s.o.stuck;
      s.calls.length = 0;
      await s.tick();
      // the code writes no answer: the maker answers, the senior confirms
      expect(s.calls).toEqual(["seo-specialist", "performance-lead"]);
      expect(s.o.talks?.[0]?.turns?.filter((t) => t.kind === "confirm")
        .map((t) => t.by)).toEqual(["performance-lead"]);
    });
});

describe("read-back-page", () => {
  it("a refused page is not sent and the order does not start",
    async () => {
      const w = await readBack(seats({ verdicts: ["A date is added."],
        lost: ["client-onboarding"] }));
      await w.run();
      const r = await w.record();
      expect(w.paid).toEqual([]);
      expect(await w.told()).toEqual([]);
      expect(r.status).toBe("held");
      expect(r.talks?.map((t) => t.state)).toEqual(["open"]);
      await w.h.close();
    }, 60_000);

  it("the checker's OK on the rewritten page confirms, and it is sent",
    async () => {
      const calls: string[] = [];
      const w = await readBack(seats({ verdicts: ["A date is added.", "OK"],
      }, calls));
      await w.run();
      const r = await w.record();
      expect(calls).toEqual(["client-onboarding", "account-manager",
        "client-onboarding", "account-manager"]);
      expect(r.talks?.map((t) => t.state)).toEqual(["confirmed"]);
      expect((await w.told()).join()).toContain("Page 3");
      await w.h.close();
    }, 60_000);

  it("a lost run is taken up in the same talk", async () => {
    const lost = ["client-onboarding", "client-onboarding"];
    const w = await readBack(seats({ verdicts: ["Wrong."], lost }));
    for (let n = 0; n < 4; n += 1) await w.run();
    const r = await w.record();
    expect(r.talks?.length).toBe(1);
    expect(r.talks?.[0]?.state).toBe("confirmed");
    expect(await w.told()).toHaveLength(1);
    await w.h.close();
  }, 60_000);

  it("a talk that keeps being lost stops asking and names itself",
    async () => {
      const calls: string[] = [];
      const lost = Array.from({ length: 9 }, () => "client-onboarding");
      const w = await readBack(seats({ verdicts: ["Wrong."], lost }, calls));
      for (let n = 0; n < 6; n += 1) await w.run();
      // one first page, one check, then three tries of the answer
      expect(calls).toHaveLength(5);
      expect((await w.record()).talks?.[0]?.state).toBe("open");
      const filed = await w.records.get<{ reasons: string[] }>(
        "senior-queue", `${CLIENT}/read-back/${w.order}`);
      expect(filed?.reasons.join()).toMatch(/talk .* is not confirmed/);
      expect(w.paid).toEqual([]);
      await w.h.close();
    }, 60_000);
});

describe("three rounds go up to the manager above both", () => {
  const never = () => Array.from({ length: 9 }, () => "Still wrong.");

  it("search: the ruling is confirmed by both and frees the set",
    async () => {
      const s = await searchRun({ verdicts: never() });
      await s.tick();
      const t = s.o.talks![0]!;
      expect(kinds(t, "again")).toBe(3);
      expect(t.ruler).toBeDefined();
      expect([RULES.seat, "seo-specialist"]).not.toContain(t.ruler);
      expect(t.turns!.filter((x) => x.kind === "confirm")
        .map((x) => x.by).sort())
        .toEqual(["performance-lead", "seo-specialist"]);
      expect(s.o.set?.approval).toMatchObject({ verdict: "approved",
        seat: t.ruler });
      expect(probeFaults("search-change-set", await probeSearch()))
        .toEqual([]);
    });

  it("read-back: a ruling to hold sends nothing", async () => {
    const w = await readBack(seats({ verdicts: never(),
      rule: '{"send":false,"words":"Ask the client."}' }));
    await w.run();
    const r = await w.record();
    expect(r.talks?.[0]?.state).toBe("confirmed");
    expect(r.status).toBe("held");
    expect(await w.told()).toEqual([]);
    expect(probeFaults("read-back-page", await probeReadBack()))
      .toEqual([]);
    await w.h.close();
  }, 120_000);
});

/** What the real gates say while each talk is open, the talk the
 * opener confirmed, and the one that went up. */
async function probeSearch() {
  const held = await searchRun({ verdicts: ["Fix it."],
    lost: ["seo-specialist"] });
  await held.tick();
  const good = await searchRun({ verdicts: ["Fix it.", "OK"] });
  await good.tick();
  const never = await searchRun({ verdicts: ["a", "b", "c", "d"] });
  await never.tick();
  return { block: held.o.log, confirmed: good.o.talks![0],
    third: never.o.talks![0] };
}

async function probeReadBack() {
  const good = await readBack(seats({ verdicts: ["Wrong.", "OK"] }));
  await good.run();
  const never = await readBack(seats({ verdicts: ["a", "b", "c", "d"] }));
  await never.run();
  const held = await readBack(seats({ verdicts: ["Wrong."],
    lost: ["client-onboarding"] }));
  await held.run();
  // what the team is told: the matter filed by the held step
  const filed = await held.records.get<{ reasons: string[] }>(
    "senior-queue", `${CLIENT}/read-back/${held.order}`);
  const out = { block: held.paid.length === 0 ? filed?.reasons ?? [] : [],
    confirmed: (await good.record()).talks![0],
    third: (await never.record()).talks![0] };
  await Promise.all([good.h.close(), never.h.close(), held.h.close()]);
  return out;
}
