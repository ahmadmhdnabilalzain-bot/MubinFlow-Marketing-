// LEDGER 4td: the owner's typed decision is filed once, logged with who
// and what, and the client is sent its answer in both languages.
import { describe, expect, it, vi } from "vitest";

// These tests read both languages, so the Arabic is shown (LEDGER 4me).
// (read when the module loads, so it is set before the imports)
vi.hoisted(() => { process.env["MARKETING_ARABIC_TEST_SHOW"] = "1"; });
import {
  marketingAnswerSupport, marketingDecide, marketingFileSupport,
  marketingMemoryStore,
} from "../../src/marketing";

const world = async () => {
  const store = marketingMemoryStore();
  const env = { store, fallbackClient: "operator-own",
    now: () => "2026-12-20T09:00:00.000Z" };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 1, owner: "operator-own", at: env.now() });
  const f = await marketingFileSupport(env, { client: null,
    topic: "payment", email: "client@placeholder.example",
    message: "Please refund me", lang: "en" });
  await marketingAnswerSupport(env, async () => ({ ok: true, en: "I see.",
    ar: "فهمت.", settled: false }));
  const id = f.ok ? f.entry.id : "";
  return { store, env, id, decision: `od-${id}` };
};
const sent = async (w: Awaited<ReturnType<typeof world>>) => {
  const m = await w.store.list("operator-own", "client-message");
  return m.ok ? m.records.map((x) => x.record)
    .filter((x) => x.reason === "owner-answer") : [];
};
const base = (w: Awaited<ReturnType<typeof world>>) => ({
  client: "operator-own", decision: w.decision, by: "owner-1" });

describe("the owner decides", () => {
  it("approves: the client is sent the answer, in both languages, and "
    + "it is logged", async () => {
    const w = await world();
    const r = await marketingDecide(w.env, { ...base(w), kind: "approve" });
    expect(r.ok && r.answer).toMatchObject({ kind: "approve",
      by: "owner-1", decision: w.decision, entry: w.id });
    const m = await sent(w);
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ to: "client@placeholder.example",
      state: "queued" });
    expect(m[0]?.text.en).toContain("approved");
    expect(m[0]?.text.ar).toContain("وافقت الإدارة");
    const log = await w.store.list("operator-own", "owner-answer");
    expect(log.ok && log.records).toHaveLength(1);
  });
  it("declines in plain words", async () => {
    const w = await world();
    await marketingDecide(w.env, { ...base(w), kind: "decline" });
    const m = await sent(w);
    expect(m[0]?.text.en).toContain("cannot approve");
    expect(m[0]?.text.ar).toContain("تعذّرت الموافقة");
  });
  it("replies in the owner's own words, both languages needed", async () => {
    const w = await world();
    const no = await marketingDecide(w.env, { ...base(w), kind: "reply",
      en: "We can offer a credit.", ar: " " });
    expect(no.ok).toBe(false);
    const r = await marketingDecide(w.env, { ...base(w), kind: "reply",
      en: "We can offer a credit.\nPlease confirm.",
      ar: "يمكننا تقديم رصيد." });
    expect(r.ok).toBe(true);
    expect((await sent(w))[0]?.text.en)
      .toBe("We can offer a credit. Please confirm.");
  });
  it("answers a decision once, and refuses one that does not exist",
    async () => {
      const w = await world();
      await marketingDecide(w.env, { ...base(w), kind: "approve" });
      const again = await marketingDecide(w.env, { ...base(w),
        kind: "decline" });
      expect(again).toMatchObject({ ok: false, code: "already-decided" });
      expect(await sent(w)).toHaveLength(1);
      const none = await marketingDecide(w.env, { client: "operator-own",
        decision: "od-sp-nothing-0001", by: "o", kind: "approve" });
      expect(none).toMatchObject({ ok: false, code: "not-found" });
    });
});
