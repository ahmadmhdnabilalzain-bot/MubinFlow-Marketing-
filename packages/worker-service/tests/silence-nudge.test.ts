// Silence approves nothing the client was not reminded of: each service,
// with the runner down from before the reminder until after the window.
// Two servers: one may queue a second late mail at worst; accepted.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { queuedMessages } from "../src/client-messages";
import { memoryRecords } from "../src/records";
import { noteNudge, reminded } from "../src/silence-nudge";

const C = "demo";
const at = (h: number) => new Date(Date.parse("2026-01-05T00:00:00.000Z")
  + h * 3_600_000).toISOString();

function world() {
  const records = memoryRecords();
  const e = { records, host: { ports: { store: marketingMemoryStore() } } };
  const ask = (h: number) => reminded(e as never, C, { base: "ads/o1/w",
    scope: "ads/o1", now: at(h), end: Date.parse(at(48)) });
  const send = async (h: number) => {
    for (const m of await queuedMessages(records, C)) {
      await records.put("client-message-sent", `${C}/${m.key}`,
        { at: at(h) });
    }
  };
  const mails = async () => queuedMessages(records, C);
  return { records, ask, send, mails };
}

describe("the reminder silence stands on", () => {
  it("sends it late, naming 24 hours ahead, and waits them", async () => {
    const w = world();
    expect(await w.ask(100)).toBe(false);
    expect((await w.mails()).map((m) => m.kind)).toEqual(["reminder"]);
    expect((await w.mails())[0]!.en).toContain("approved on");
    await w.send(100);
    expect(await w.ask(123)).toBe(false);
    expect(await w.ask(124)).toBe(true);
    expect(await w.mails()).toHaveLength(1);
  });
  it("never approves while the reminder only waits to go", async () => {
    const w = world();
    await w.ask(100);
    expect(await w.ask(500)).toBe(false);
  });
  it("sends a new one when it went out after its own date", async () => {
    const w = world();
    await w.ask(100);
    await w.send(130);
    expect(await w.ask(131)).toBe(false);
    expect(await w.mails()).toHaveLength(2);
  });
  it("takes the hours a reminder counts from when it was read", async () => {
    const w = world();
    await noteNudge(w.records, C, "ads/o1/w",
      { key: "k", at: at(24), until: at(48), rel: true });
    await w.records.put("client-message-sent", `${C}/k`, { at: at(30) });
    expect(await w.ask(50)).toBe(false);
    expect(await w.ask(54)).toBe(true);
  });
});
