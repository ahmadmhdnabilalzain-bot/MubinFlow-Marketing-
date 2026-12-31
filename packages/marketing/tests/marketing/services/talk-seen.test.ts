// What the ruling manager reads of a client's job: the signed brief and
// every word the client wrote, whole; nothing stands in for either.
import { describe, expect, it } from "vitest";
import { marketingClientWords, marketingRulerWords, marketingSignedBrief }
  from "../../../src/marketing/services/talk-seen";

const long = `${"w".repeat(4000)} last word`;
const chats: Record<string, unknown[]> = {
  "intake-chat": [{ record: { client: "c1", turns: [
    { from: "client", text: long, at: "2026-12-01T00:00:00Z" },
    { from: "agent", text: "ours", at: "2026-12-01T00:00:01Z" }] } }],
  "adjust-chat": [{ record: { client: "c1", turns: [
    { from: "client", text: "later: no red",
      at: "2026-12-02T00:00:00Z" }] } }],
  job: [{ record: { number: "J1", order: "O-7" } }],
  document: [1, 2].map((version) => ({ record: { jobNumber: "J1",
    envelope: { artifact: "client-brief", status: "signed-off", version,
      clientApproval: {} }, body: { goal: `goal v${version}` } } })),
};
const raised: { subject: string; kind: string; figures: string }[] = [];
const store = { get: async () => ({ ok: false }),
  create: async (_c: string, _k: string, a: never) => {
  raised.push(a); return { ok: true }; }, list: async (_c: string, kind: string,
  keep?: (r: never) => boolean) => ({ ok: true,
  records: (chats[kind] ?? []).filter((r) => !keep
    || keep((r as { record: never }).record)) }) } as never;

describe("what the ruler reads of the client", () => {
  it("is every client message, whole, oldest first", async () => {
    const got = await marketingClientWords(store, "c1");
    expect(got).toBe(`The client's messages:\n${long}\nlater: no red`);
    await expect(marketingClientWords(store, "other")).rejects
      .toThrow(/no chat message/);
  });
  it("is what was typed in a form, beside the chat", async () => {
    const form = { goal: "more walk-ins", areas: ["Deira", "Al Quoz"] };
    const both = await marketingClientWords(store, "c1", form);
    expect(both).toBe("The form, as the client filled it:\n"
      + `goal: more walk-ins\nareas: ["Deira","Al Quoz"]\n`
      + `The client's messages:\n${long}\nlater: no red`);
    expect(await marketingClientWords(store, "other", form))
      .toContain("goal: more walk-ins");
    await expect(marketingClientWords(store, "other", {})).rejects
      .toThrow(/no form answers and no chat message.*account manager/);
  });
  it("tells a talk's ruler that the client wrote nothing", async () => {
    raised.length = 0;
    expect(await marketingRulerWords(store, "nobody")).toBe("The client "
      + "has written nothing in the chat; their answers stand in the brief.");
    expect(raised).toEqual([]);
  });
  it("tells the account manager where there are none", async () => {
    raised.length = 0;
    await expect(marketingClientWords(store, "nobody")).rejects.toThrow();
    expect(raised).toHaveLength(1);
    expect(raised[0]).toMatchObject({ kind: "talk-held",
      owner: "account-manager", subject: "no words of client nobody" });
    expect(raised[0]!.figures).toContain("no form answers");
  });
  it("still reads a signed brief once it is released", async () => {
    const doc = (status: string, clientApproval?: object) => ({ record: {
      jobNumber: "J2", envelope: { artifact: "client-brief", status,
        version: 1, ...(clientApproval ? { clientApproval } : {}) },
      body: { goal: "released goal" } } });
    chats["job"]!.push({ record: { number: "J2", order: "O-8" } });
    const kept = chats["document"]!;
    chats["document"] = [doc("released", {})];
    expect(await marketingSignedBrief(store, "c1", "J2"))
      .toBe(JSON.stringify({ goal: "released goal" }));
    // released without the client's own yes is not signed by them
    chats["document"] = [doc("released")];
    await expect(marketingSignedBrief(store, "c1", "J2")).rejects
      .toThrow(/no signed brief/);
    chats["document"] = kept;
    chats["job"]!.pop();
  });
  it("is the newest brief the client signed, whole", async () => {
    expect(await marketingSignedBrief(store, "c1", "J1"))
      .toContain("goal v2");
    // an order's brief is filed under its job's number
    expect(await marketingSignedBrief(store, "c1", "O-7"))
      .toContain("goal v2");
    await expect(marketingSignedBrief(store, "c1", "J9")).rejects
      .toThrow(/no signed brief/);
  });
});
