// A promised time that passes after the order was delivered tells the
// client nothing: there is no work of ours left to be late with.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { queuedMessages } from "../src/client-messages";
import { delayFollow, delayMatter, delayTimed } from "../src/delay-lines";
import { memoryRecords } from "../src/records";

const C = "demo";
const at = (h: number) => new Date(Date.parse("2026-01-05T00:00:00.000Z")
  + h * 3_600_000).toISOString();

async function passed(order: object) {
  const records = memoryRecords();
  const env = { records, owner: "t", host: { ports: {
    store: marketingMemoryStore() } } } as never;
  await records.put("social-order", `${C}/o1`, order);
  await delayTimed(env, C, delayMatter("social-order:o1", "make"), at(24));
  await delayFollow(env, C, at(25));
  return (await queuedMessages(records, C)).filter((m) => m.kind === "delay");
}
const month = { step: "approve", since: at(0), pieces: [{ id: "p1",
  status: "approved", check: "passed" }] };

describe("a making time that passes", () => {
  it("says nothing of an order already delivered", async () => {
    expect(await passed({ ...month, step: "done", done: true,
      delivered: true })).toEqual([]);
  });
  it("is still told where our work is not delivered", async () => {
    expect(await passed(month)).toHaveLength(1);
  });
});
