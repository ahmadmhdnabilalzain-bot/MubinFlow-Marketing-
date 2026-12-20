import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { jobAct } from "../src/server/data/mine-job";
import { classifyChange } from "../src/lib/change-rules";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews } from "./concept-seed";
import { pickConcept } from "../src/server/data/mine-concepts";

// LEDGER 4rk, 4rl: what a request for a change is, before it costs a
// round. Through the job page's own act (askChange) and the chat's.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const ask = (act: "askChange" | "adjustSay", words: string) => {
  const f = new FormData();
  f.set(act === "askChange" ? "request" : "words", words);
  return jobAct(w.owner, CLIENT, w.job, act, f);
};

describe("what a change request is", () => {
  it("tells concept, service and fact requests apart, EN and AR", () => {
    for (const t of ["Please change the concept", "I want another idea",
      "غيّروا الفكرة من فضلكم"]) {
      expect(classifyChange(t).kind).toBe("concept");
    }
    expect(classifyChange("Can you make me a logo?")).toEqual({
      kind: "service", service: "logo" });
    expect(classifyChange("Add Instagram posts")).toEqual({
      kind: "service", service: "social-content" });
    for (const t of ["My phone number changed", "رقم الهاتف تغيّر",
      "Opening hours are now 9 to 6"]) {
      expect(classifyChange(t).kind).toBe("fact");
    }
    expect(classifyChange("Make the heading bigger").kind)
      .toBe("ordinary");
  });
});

describe("the guard on a change request", () => {
  it("refuses a change of concept as locked once the pick is locked",
    async () => {
      const p = await pickConcept(w.owner, CLIENT, w.orderId,
        { concept: "idea-2", comments: "" });
      expect(p.ok).toBe(true);
      const within = await ask("askChange", "Change the concept please");
      expect(within).toMatchObject({ ok: false,
        code: "use-pick-screen" });
      const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
      if (!g.ok) throw new Error("none");
      const old = new Date(Date.now() - 400_000).toISOString();
      await w.kit.ports.store.replace(CLIENT, "concept-pick", { ...g.record,
        firstAt: old, lockedAt: new Date(Date.parse(old) + 300_000)
          .toISOString() }, g.version);
      for (const act of ["askChange", "adjustSay"] as const) {
        const r = await ask(act, "Change the concept please");
        expect(r).toMatchObject({ ok: false, code: "locked",
          message: expect.stringContaining("locked") });
      }
    });
  it("sends another service to its own chat, with the link", async () => {
    for (const act of ["askChange", "adjustSay"] as const) {
      const r = await ask(act, "Please design our logo too");
      expect(r).toMatchObject({ ok: false, code: "other-service",
        message: expect.stringContaining("/client/chat?service=logo") });
    }
  });
  it("says a later service is coming later, with no link", async () => {
    const r = await ask("askChange", "We also want photography");
    expect(r).toMatchObject({ ok: false, code: "coming-later" });
  });
  it("puts a fact right at once and never uses a round", async () => {
    const r = await ask("askChange", "Our phone number is 050 111 2222");
    expect(r).toMatchObject({ ok: true });
    const rounds = await w.kit.ports.store.list(CLIENT, "job-adjustment");
    expect(rounds.ok && rounds.records).toHaveLength(0);
    const reqs = await w.kit.ports.store.list(CLIENT, "client-request");
    expect(reqs.ok && reqs.records.some((x) => x.record.wordsData
      .includes("fact correction"))).toBe(true);
  });
});
