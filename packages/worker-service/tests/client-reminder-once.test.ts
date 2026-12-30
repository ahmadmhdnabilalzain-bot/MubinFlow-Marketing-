// One wait, one reminder a day: where the daily reminder of every service
// has gone, an order's own does not repeat it.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { queueClientMessage, queuedMessages }
  from "../src/client-messages";
import { memoryRecords } from "../src/records";

const C = "demo";
const at = (h: number) => new Date(Date.parse("2026-01-05T00:00:00.000Z")
  + h * 3_600_000).toISOString();
const words = { en: "A reminder: your set is waiting for you.",
  ar: "تذكير: مجموعتكم في انتظاركم." };

async function after(nudged: string, hours: number, kind = "reminder") {
  const store = marketingMemoryStore();
  const records = memoryRecords();
  await store.create(C, "client-message", { id: `${nudged}/nudge-1`,
    client: C, direction: "out", state: "queued",
    reason: "client-reminder", text: words, at: at(0) });
  const e = { records, host: { ports: { store } } } as never;
  const queued = await queueClientMessage(e, { client: C, kind,
    key: "search/o1/reminder/first", at: at(hours), ...words });
  return [queued, (await queuedMessages(records, C)).length];
}

describe("an order's own reminder", () => {
  it("is not sent within a day of the daily one", async () => {
    expect(await after("o1", 0)).toEqual([false, 0]);
    expect(await after("o1", 23)).toEqual([false, 0]);
  });
  it("is sent where that day had none for this order", async () => {
    expect(await after("o1", 24)).toEqual([true, 1]);
    expect(await after("o10", 1)).toEqual([true, 1]);
  });
  it("holds back no other kind of message", async () => {
    expect(await after("o1", 1, "stage")).toEqual([true, 1]);
  });
});
