import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MarketingConceptAgent } from "@payroll/marketing/marketing";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { setConceptAgent } from "../src/server/concept-say";
import { limitedTo, sayConcepts, conceptChatOf } from
  "../src/server/data/mine-concept-chat";
import { pickConcept } from "../src/server/data/mine-concepts";
import { storePicks } from "../../../tools/lib/pick-lock.mjs";
import { takeAdjustments } from
  "../../../tools/lib/concept-adjust-bridge.mjs";
import { adjustedIds, roundsUsed } from
  "../../../tools/lib/concept-more.mjs";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews, shownPrint } from "./concept-seed";

// LEDGER 4rq, 4rn, 4rk: the concept chat reaches the client's page, the
// owner alone speaks, one adjustment of one concept is filed after the
// yes, and after the lock only the picked concept can be adjusted.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const seen: string[][] = [];
const lockedSeen: (string | undefined)[] = [];
const CHANGE = "Warmer light, a family table, real hands";
/** A scripted stand-in for the agent: asks, says back, files on yes. */
const agent: MarketingConceptAgent = async (i) => {
  seen.push(i.concepts.map((c) => c.id));
  lockedSeen.push(i.lockedTo);
  const last = i.turns.at(-1)!.text.toLowerCase();
  if (last.includes("yes")) return { say: "Lovely. I will take it "
    + "forward.", confirmed: true };
  const now = i.concepts.find((c) => c.set === i.setsMade)!;
  if (last.includes("warm")) return { request: { concept:
    now.id, change: CHANGE }, say: `So for "${
    now.headline}" the change is: ${CHANGE}. Shall I go `
    + "ahead?" };
  if (last.includes("other")) return { request: { concept:
    "drum-glow", change: CHANGE }, say: `The change: ${CHANGE}. Go on?` };
  return { say: "What is missing for you?" };
};

beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  const f = loadFixture("website-concept");
  const base = f["envelope"] as Record<string, unknown>;
  const doc = { client: CLIENT, jobNumber: w.job, envelope: { ...base,
    client: CLIENT, version: 50, status: "signed-off" },
  body: f["body"] };
  const r = await createCited(w.kit.ports.store, CLIENT,
    doc as never);
  if (!r.ok) throw new Error(r.message);
  setConceptAgent(agent);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const say = (t: string, s = w.owner) =>
  sayConcepts(s, CLIENT, w.orderId, t);

describe("the concept chat for the client", () => {
  it("is refused while the order is unpaid (4re)", async () => {
    expect(await say("hello")).toMatchObject({ ok: false,
      code: "unpaid" });
  });
  it("lets only the owner speak; the member reads", async () => {
    await payOrder(w.kit, w.orderId);
    for (const s of [w.member, w.operator]) {
      expect((await say("hello", s)).ok).toBe(false);
    }
    const first = await say("none of them feels right");
    expect(first).toMatchObject({ ok: true, value: { say:
      "What is missing for you?" } });
    const view = await conceptChatOf(w.member, CLIENT, w.orderId);
    expect(view.ok && view.value.turns.map((t) => t.from))
      .toEqual(["client", "agent"]);
  });
  it("keeps words past the guard whole, in numbered parts", async () => {
    const past = "softer ".repeat(20_000).trim();
    const r = await say(past);
    expect(r.ok, JSON.stringify(r).slice(0, 300)).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "concept-chat", w.job);
    const mine = (g.ok ? g.record.turns : []).filter((t) =>
      t.from === "client" && /^\[part \d+ of/.test(t.text));
    expect(mine[0]!.text).toMatch(/^\[part 1 of \d+\] /);
    expect(mine.map((t) => t.text.replace(/^\[[^\]]*\] /, "")).join("")
      .replace(/\s+/g, "")).toBe(past.replace(/\s+/g, ""));
  });
  it("says one change back, and files it only after the yes", async () => {
    const a = await say("I want it warm");
    expect(a).toMatchObject({ ok: true });
    expect(a.ok && a.value.adjustment).toBeUndefined();
    const none = await w.kit.ports.store.list(CLIENT,
      "concept-adjustment");
    expect(none.ok && none.records).toHaveLength(0);
    const b = await say("yes, go ahead");
    expect(b.ok && b.value.adjustment).toBe(1);
    const l = await w.kit.ports.store.list(CLIENT, "concept-adjustment");
    expect(l.ok && l.records.map((r) => [r.record.concept,
      r.record.change])).toEqual([["bean-path", CHANGE]]);
  });
  it("shows the agent only the concepts the client saw", () => {
    expect(seen.flat().length).toBeGreaterThan(0);
    expect(seen.flat().every((id) => ["ember-pour", "bean-path", "drum-glow",
      "quoz-map", "cup-layers", "sack-skyline"].includes(id))).toBe(true);
  });
});

describe("the adjustment reaches the order (4rq)", () => {
  it("goes through amend, word for word, once, not a round", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-"));
    const file = path.join(dir, "order.json");
    fs.writeFileSync(path.join(dir, "intake.txt"), "A family bakery.");
    // 5bf: an order with no language answer is not worked on
    fs.writeFileSync(file, JSON.stringify({ client: CLIENT, orderId: "o1",
      languages: ["en", "ar"],
      brand: { kind: "existing" }, orderVersion: 1, signed: [],
      records: [], intake: { kind: "form", file: path.join(dir,
        "intake.txt") } }));
    const picks = storePicks(w.kit.ports.store, () => new Date()
      .toISOString());
    const list = await picks.adjustments(CLIENT, w.job);
    expect(list).toHaveLength(1);
    expect(await takeAdjustments(file, list))
      .toEqual([{ n: 1, status: "taken" }]);
    expect(await takeAdjustments(file, list))
      .toEqual([{ n: 1, status: "had" }]);
    const o = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(o.amendments).toHaveLength(1);
    expect(o.amendments[0].said).toBe("yes, go ahead");
    expect(adjustedIds(o)).toEqual(["bean-path"]);
    expect(roundsUsed(o)).toBe(0);
  });
});

describe("after the lock (4rn, 4rk)", () => {
  it("limits the chat to the picked concept", () => {
    const body = { landingConcepts: [{ id: "a", headline: "A",
      centralIdea: "i", status: "approved" }, { id: "b", headline: "B",
      centralIdea: "j", status: "approved" }],
    earlierSets: [[{ id: "c", headline: "C", centralIdea: "k" }]] };
    expect(limitedTo(body, null)).toEqual(body);
    const one = limitedTo(body, "b");
    expect(one.landingConcepts?.map((c) => c.id)).toEqual(["b"]);
    expect(one.earlierSets?.[0]).toEqual([]);
  });
  it("refuses an adjustment of another concept once locked", async () => {
    const p = await pickConcept(w.owner, CLIENT, w.orderId,
      { concept: "idea-1", comments: "",
  print: shownPrint("idea-1") });
    expect(p.ok).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
    if (!g.ok) throw new Error("no pick");
    const old = new Date(Date.now() - 400_000).toISOString();
    await w.kit.ports.store.replace(CLIENT, "concept-pick", { ...g.record,
      pick: "bean-path", order: ["bean-path", ...g.record.order.filter(
        (x) => x !== "bean-path" && x !== "idea-1")].slice(0, 5),
      firstAt: old, lockedAt: new Date(Date.parse(old) + 300_000)
        .toISOString() }, g.version);
    seen.length = 0;
    lockedSeen.length = 0;
    const r = await say("what about the other one");
    expect(r).toMatchObject({ ok: false });
    expect(seen.at(-1)).toEqual(["bean-path"]);
    expect(lockedSeen.length).toBeGreaterThan(0);
    expect(lockedSeen.every((x) => x === "bean-path")).toBe(true);
  });
});
