// What the ruling manager reads of a client's job: the signed brief and
// every word the client wrote, whole; nothing stands in for either.
import { describe, expect, it } from "vitest";
import { marketingClientWords, marketingSignedBrief }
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
const store = { list: async (_c: string, kind: string,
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
