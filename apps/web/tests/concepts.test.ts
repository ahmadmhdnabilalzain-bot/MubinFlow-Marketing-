import { MARKETING_NO_LIST_SHOWN }
  from "@payroll/marketing/marketing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptImage, conceptsOf, moreConcepts, pickConcept } from
  "../src/server/data/mine-concepts";
import { briefOf } from "../src/server/data/mine-brief";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, pictureOf, seedPreviews, shownPrint } from "./concept-seed";
import { seedBrief, people } from "./brief-seed";
import { chatAct } from "../src/server/chat-run";
import { splitHeadline } from "../src/lib/concept-rules";

// no page here: the test declares that it shows no list
const shownNone = { shown: MARKETING_NO_LIST_SHOWN };

// LEDGER 4qp: the client picks a concept in the app; nobody on our
// side does. The pick is filed with the actor `client`.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

<<<<<<< HEAD
const say = { concept: "idea-3", comments: "The light and the colours",
  print: shownPrint("idea-3") };
||||||| merged common ancestors
const say = { concept: "idea-3", comments: "The light and the colours" };
=======
// ninety thousand characters: kept whole with the pick
const long = "The light and the colours. ".repeat(3_400).trim();
const say = { concept: "idea-3", comments: long };
>>>>>>> origin/claude/w-fourth-join

describe("no concept before payment (LEDGER 4re)", () => {
  it("shows none, serves none and takes no pick while unpaid", async () => {
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(r).toMatchObject({ ok: true, value: { concepts: [],
      more: "unavailable", pick: null } });
    expect(await conceptImage(w.owner, CLIENT, w.job, "idea-2"))
      .toBeNull();
    expect(await pickConcept(w.owner, CLIENT, w.orderId, say))
      .toMatchObject({ ok: false, code: "unpaid" });
    expect(await moreConcepts(w.owner, CLIENT, w.orderId, ""))
      .toMatchObject({ ok: false, code: "unpaid" });
  });
  it("opens when the payment is confirmed", async () => {
    await payOrder(w.kit, w.orderId);
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(r.ok && r.value.concepts).toHaveLength(5);
  });
});

describe("concept previews", () => {
  it("shows the five that passed, never the held one, EN and AR", async () => {
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    if (!r.ok) throw new Error(r.message);
    expect(r.value.concepts.map((c) => c.id)).toEqual(
      ["idea-1", "idea-2", "idea-3", "idea-4", "idea-5"]);
    expect(r.value.concepts[0]!.headline).toEqual({
      en: "Rooms that feel settled", ar: "غرف تشعر فيها بالسكينة" });
    expect(r.value.pick).toBeNull();
  });
  it("serves a passed picture to the client, not the held one", async () => {
    const b = await conceptImage(w.owner, CLIENT, w.job, "idea-2");
    expect(b?.length).toBeGreaterThan(1000);
    expect(await conceptImage(w.owner, CLIENT, w.job, "idea-held"))
      .toBeNull();
  });
  it("makes the fixture pictures as PNG files", () => {
    expect(pictureOf(0)[0]).toBe(0x89);
  });
  it("splits a headline into its two languages", () => {
    expect(splitHeadline("Home | بيت")).toEqual({ en: "Home",
      ar: "بيت" });
  });
});

describe("none of these: five new ones (LEDGER 4rf)", () => {
  it("is open for the owner only, with the previews shown", async () => {
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(r.ok && r.value.more).toBe("available");
    for (const s of [w.operator, w.member]) {
      expect((await moreConcepts(s, CLIENT, w.orderId, "x")).ok)
        .toBe(false);
    }
    const g = await w.kit.ports.store.get(CLIENT, "concept-more", w.job);
    expect(g.ok).toBe(false);
  });
  it("files the ask as the client's, not a revision round", async () => {
    const r = await moreConcepts(w.owner, CLIENT, w.orderId,
      `Too alike each other. ${long}`);
    expect(r.ok).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "concept-more", w.job);
    if (!g.ok) throw new Error("not filed");
    expect(g.record).toMatchObject({ jobNumber: w.job, seenVersion: 40,
      countsAsRevision: false, by: { name: "Noor Owner",
        role: "client" } });
    const reqs = await w.kit.ports.store.list(CLIENT, "client-request");
    expect(reqs.ok && reqs.records.map((x) => x.record.wordsData)
      .some((x) => x.includes("not a revision round")
        && x.includes("Too alike"))).toBe(true);
  });
  it("waits for the new set, and is asked once only", async () => {
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(r).toMatchObject({ ok: true, value: { more: "asked",
      concepts: [] } });
    expect(await moreConcepts(w.owner, CLIENT, w.orderId, ""))
      .toMatchObject({ ok: false, code: "already-asked" });
  });
  it("shows the new set later, with the ask used up", async () => {
    await seedPreviews(w.kit, w.job, 41);
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(r).toMatchObject({ ok: true, value: { more: "used" } });
    expect(r.ok && r.value.concepts).toHaveLength(5);
  });
});

describe("the pick", () => {
  it("refuses the operator and a member; files nothing", async () => {
    for (const s of [w.operator, w.member]) {
      const r = await pickConcept(s, CLIENT, w.orderId, say);
      expect(r.ok).toBe(false);
    }
    const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
    expect(g.ok).toBe(false);
  });
  it("refuses a concept that was held or never shown", async () => {
    for (const concept of ["idea-held", "idea-9"]) {
      const r = await pickConcept(w.owner, CLIENT, w.orderId,
        { concept, comments: "",
  print: shownPrint(concept) });
      expect(r).toMatchObject({ ok: false, code: "not-shown" });
    }
  });
  it("files the owner's pick with the actor client", async () => {
    const r = await pickConcept(w.owner, CLIENT, w.orderId, say);
    expect(r.ok).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
    if (!g.ok) throw new Error("no pick filed");
    expect(g.record).toMatchObject({ pick: "idea-3", jobNumber: w.job,
      by: { name: "Noor Owner", role: "client" },
      comments: long });
    expect(g.record.order[0]).toBe("idea-3");
    expect(g.record.order).toHaveLength(5);
    const shown = await w.kit.ports.store.list(CLIENT, "shown-options");
    if (!shown.ok) throw new Error("no showing");
    expect(shown.records.map((x) => x.record).filter((x) =>
      x.step === "website-concept-pictures")).toMatchObject([
      { picked: "idea-3" }]);
  });
  it("has no change window: a second pick is refused at once (4yc)",
    async () => {
      const r = await pickConcept(w.owner, CLIENT, w.orderId,
        { concept: "idea-1", comments: "On second thought",
  print: shownPrint("idea-1") });
      expect(r).toMatchObject({ ok: false, code: "locked" });
      const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
      if (!g.ok) throw new Error("none");
      expect(g.record).toMatchObject({ pick: "idea-3", changes: 0 });
      expect(g.record.lockedAt).toBe(g.record.firstAt);
      const v = await conceptsOf(w.owner, CLIENT, w.orderId);
      expect(v.ok && v.value.pick?.secondsLeft).toBe(0);
    });
  it("is locked (LEDGER 4rk): no new set after the pick", async () => {
    expect(await moreConcepts(w.owner, CLIENT, w.orderId, "x"))
      .toMatchObject({ ok: false, message: expect.stringContaining(
        "locked") });
    const r = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(r.ok && r.value.more).toBe("unavailable");
  });
});

describe("the brief", () => {
  it("is none before a chat, for the client's people only", async () => {
    const r = await briefOf(w.owner, CLIENT);
    expect(r).toMatchObject({ ok: true, value: { state: "none" } });
    expect((await briefOf(w.operator, CLIENT)).ok).toBe(false);
  });
  it("reads the chat back in plain words, then is approved", async () => {
    await seedBrief(w.kit, w.orderId);
    const r = await briefOf(w.owner, CLIENT);
    if (!r.ok) throw new Error(r.message);
    expect(r.value).toMatchObject({ state: "ready",
      languages: ["English", "Arabic"],
      pages: ["Home", "Menu", "Our story", "Gallery", "Contact"] });
    expect(r.value.make).toHaveLength(3);
    expect(r.value.vision).toContain("most loved bakery");
    const a = await chatAct(w.kit.ports, people, { ...shownNone,
      kind: "approve",
      client: CLIENT });
    expect(a.ok).toBe(true);
    const after = await briefOf(w.owner, CLIENT);
    expect(after).toMatchObject({ ok: true, value: { state: "approved" } });
  });
});
