// Every talk of a client is one relationship (LEDGER 5bz): the agent
// is told the earlier ones, only that client's own, never a reset.
import { describe, expect, it } from "vitest";
import { marketingEarlierTalks, marketingUseLineFinder }
  from "../src/marketing/services/intake-chat-history";

const chat = (client: string, order: string, turns: number,
  word = "we open at nine") => ({ record: { client, order,
  service: "website", floor: { city: { value: "Ajman" } }, brief: {},
  turns: Array.from({ length: turns }, (_, i) => ({ from: "client",
    text: `${word} ${i} ${"x".repeat(200)}` })) } });

const store = (chats: ReturnType<typeof chat>[]) => ({
  list: async (_c: string, name: string) => ({ ok: true as const,
    records: name === "intake-chat" ? chats : [] }) }) as never;

const now = { client: "c1", order: "O-2", service: "website" } as never;

describe("earlier talks", () => {
  it("tells a short earlier talk whole", async () => {
    const out = await marketingEarlierTalks(store([chat("c1", "O-1", 2)]),
      now);
    expect(out).toContain("order O-1");
    expect(out).toContain("we open at nine 0");
    expect(out).toContain("we open at nine 1");
  });

  it("keeps a long talk as its brief and last words", async () => {
    const out = await marketingEarlierTalks(store([chat("c1", "O-1", 40)]),
      now);
    expect(out).toContain("city: Ajman");
    expect(out).toContain("28 earlier messages are kept");
    expect(out).toContain("we open at nine 39");
    expect(out).not.toContain("we open at nine 5 ");
  });

  it("never carries another client's words or this chat", async () => {
    const out = await marketingEarlierTalks(store([
      chat("c2", "O-9", 1, "their secret"), chat("c1", "O-2", 1, "now")]),
    now);
    expect(out).toBe("");
  });

  it("gives the exact words of an old line when asked", async () => {
    const long = chat("c1", "O-1", 40);
    long.record.turns[3] = { from: "client",
      text: "we deliver on Fridays only" };
    const out = await marketingEarlierTalks(store([long]), now,
      "what did I say about Fridays?");
    expect(out).toContain("client: we deliver on Fridays only");
  });

  it("tells an order's own chat the other talks, not itself", async () => {
    const jobs = { list: async (_c: string, name: string) => ({
      ok: true as const, records: name === "intake-chat"
        ? [chat("c1", "O-1", 1)] : name === "adjust-chat" ? [{ record: {
          client: "c1", jobNumber: "J1",
          turns: [{ from: "client", text: "bigger logo" }] } }] : [] }) };
    const out = await marketingEarlierTalks(jobs as never,
      { client: "c1", own: "changes, job J1" });
    expect(out).toContain("we open at nine 0");
    expect(out).not.toContain("bigger logo");
  });

  it("takes the old lines the finder picks by meaning", async () => {
    const long = chat("c1", "O-1", 40);
    long.record.turns[3] = { from: "client",
      text: "vans go out every Friday" };
    marketingUseLineFinder(async (_asked, lines) =>
      lines.filter((l) => l.includes("vans")));
    const out = await marketingEarlierTalks(store([long]), now,
      "when do you deliver?");
    marketingUseLineFinder(undefined);
    expect(out).toContain("client: vans go out every Friday");
  });

  it("falls back to shared words when the finder fails", async () => {
    const long = chat("c1", "O-1", 40);
    long.record.turns[3] = { from: "client",
      text: "we deliver on Fridays only" };
    marketingUseLineFinder(async () => { throw new Error("down"); });
    const out = await marketingEarlierTalks(store([long]), now, "Fridays?");
    marketingUseLineFinder(undefined);
    expect(out).toContain("we deliver on Fridays only");
  });
});

