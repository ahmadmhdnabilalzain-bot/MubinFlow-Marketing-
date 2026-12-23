// LEDGER 4td, 4ra: the owner's desk /decide/support. Only the owner's
// seat reads or answers; the word is typed; the answer is filed once
// and sent to the client in both languages; the dashboard stays apart.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport,
} from "@payroll/marketing/marketing";
import { decideSupport, pendingDecisions } from
  "../src/server/decide/support";
import { ownerUserId } from "../src/server/directory";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const OWNER = "boss@example.test";
const owner = { session: "s", client: null, reader: "operator" as const,
  signer: { userId: ownerUserId(OWNER), name: "Owner",
    role: "operator" } } as never;
const unsettled = async () => ({ ok: true as const, en: "I see.",
  ar: "فهمت.", settled: false });

beforeAll(async () => {
  w = await jobWorld();
  process.env["MARKETING_OWNER_EMAILS"] = OWNER;
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

async function newDecision(message: string) {
  const store = w.kit.ports.store;
  const env = { store, fallbackClient: "operator-own",
    limit: { hit: async () => 0 },
    now: () => new Date().toISOString() };
  const f = await marketingFileSupport(env, { client: CLIENT,
    topic: "payment", email: "owner@kestrel.example", message,
    visitor: "v-1",
    lang: "en" });
  await marketingAnswerSupport(env, unsettled);
  return { id: f.ok ? f.entry.id : "", decision: `od-${f.ok ? f.entry.id
    : ""}` };
}
const sent = async (reason: string) => {
  const m = await w.kit.ports.store.list(CLIENT, "client-message");
  return m.ok ? m.records.map((x) => x.record)
    .filter((x) => x.reason === reason) : [];
};

describe("the owner's desk", () => {
  it("shows the owner what waits, with what the client was told",
    async () => {
      const d = await newDecision("Refund me please");
      const r = await pendingDecisions(owner);
      expect(r.ok && r.value.find((x) => x.id === d.decision))
        .toMatchObject({ client: CLIENT, topic: "payment",
          promisedDays: 2, message: "Refund me please", answer: null });
    });
  it("is not there for a client's person, the operator or a stranger",
    async () => {
      for (const seat of [w.owner, w.member, w.operator]) {
        const r = await pendingDecisions(seat);
        expect(r).toMatchObject({ ok: false, code: "not-found" });
        const d = await decideSupport(seat, CLIENT, "od-sp-x-0001",
          { word: "approve" });
        expect(d).toMatchObject({ ok: false, code: "not-found" });
      }
      expect(await pendingDecisions(null as never)).toMatchObject(
        { ok: false });
    });
  it("needs the typed word, and signs nothing without it", async () => {
    const d = await newDecision("Money back");
    for (const word of ["", "yes", "ok", "approved!"]) {
      expect(await decideSupport(owner, CLIENT, d.decision, { word }))
        .toMatchObject({ ok: false, code: "wrong-word" });
    }
    expect(await sent("owner-answer")).toHaveLength(0);
  });
  it("approves: filed once, the client sent the answer in both "
    + "languages, logged with who", async () => {
    const d = await newDecision("Please refund the deposit");
    const r = await decideSupport(owner, CLIENT, d.decision,
      { word: " Approve " });
    expect(r.ok).toBe(true);
    const m = (await sent("owner-answer")).find((x) =>
      x.id === `msg-oa-${d.id}`);
    expect(m).toMatchObject({ to: "owner@kestrel.example",
      state: "queued" });
    expect(m?.text.ar).toContain("وافقت الإدارة");
    const log = await w.kit.ports.store.get(CLIENT, "owner-answer",
      `oa-${d.id}`);
    expect(log.ok && log.record).toMatchObject({ kind: "approve",
      by: ownerUserId(OWNER) });
    const again = await decideSupport(owner, CLIENT, d.decision,
      { word: "decline" });
    expect(again).toMatchObject({ ok: false, code: "already-decided" });
    const list = await pendingDecisions(owner);
    expect(list.ok && list.value.find((x) => x.id === d.decision)
      ?.answer?.kind).toBe("approve");
  });
  it("replies in the owner's words, both languages", async () => {
    const d = await newDecision("Can I change the price?");
    expect(await decideSupport(owner, CLIENT, d.decision,
      { word: "reply", en: "We can offer a credit." }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    const r = await decideSupport(owner, CLIENT, d.decision, { word:
      "reply", en: "We can offer a credit.", ar: "يمكننا تقديم رصيد." });
    expect(r.ok).toBe(true);
    const m = (await sent("owner-answer")).find((x) =>
      x.id === `msg-oa-${d.id}`);
    expect(m?.text).toEqual({ en: "We can offer a credit.",
      ar: "يمكننا تقديم رصيد." });
  });
});
