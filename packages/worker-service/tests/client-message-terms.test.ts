import { describe, expect, it } from "vitest";
import { queueClientMessage, queuedMessages } from "../src/client-messages";
import { memoryRecords } from "../src/records";

// a send needs a records store and a store that finds no owner
const env = () => ({ records: memoryRecords(), host: { ports: {
  store: { get: async () => ({ ok: false }) },
  notify: { put: async () => ({ ok: true }) } } } }) as never;

const msg = (key: string, en: string, ar = "نصّ بسيط للعميل.") => ({
  client: "c1", key, kind: "stage", at: "2027-01-01T08:00:00Z", en, ar });

describe("order mail keeps the owner terms at the queue", () => {
  it("queues a plain message that keeps them", async () => {
    const e = env();
    expect(await queueClientMessage(e, msg("order/1/a",
      "Your calendar is ready. Nothing is posted before you pay."))).toBe(
      true);
    expect((await queuedMessages((e as any).records)).length).toBe(1);
  });
  it("refuses a message that offers to post, with its term", async () => {
    const e = env();
    await expect(queueClientMessage(e, msg("order/1/b",
      "Once you approve, we can post them to your account.")))
      .rejects.toThrow(/owner term: 4gl/);
    expect(await queuedMessages((e as any).records)).toEqual([]);
  });
  it("refuses a VAT rate, a hosting cost and a quote, in English", async () => {
    for (const [line, id] of [["UAE VAT is 5% on the order.", "4ru"],
      ["I will confirm what hosting would cost.", "4qt"],
      ["I will send you a quote for the third round.", "4rq"]] as const) {
      await expect(queueClientMessage(env(), msg("order/1/c", line)))
        .rejects.toThrow(new RegExp(id));
    }
  });
  it("refuses a fault in the Arabic text", async () => {
    await expect(queueClientMessage(env(), msg("order/1/d", "Hello.",
      "مع تحيات فريق مبين فلو."))).rejects.toThrow(/4pu/);
  });
  it("lets the social order say it schedules (4ul), and no other",
    async () => {
      const line = "We schedule each one on the accounts you connect.";
      expect(await queueClientMessage(env(), msg("social/s1/delivery",
        line))).toBe(true);
      await expect(queueClientMessage(env(), msg("order/s1/delivery",
        line))).rejects.toThrow(/4gl/);
    });
  it("lets the scheduling service say it posts", async () => {
    expect(await queueClientMessage(env(), msg("schedule/9/e",
      "We post your approved posts at the times you chose."))).toBe(true);
    await expect(queueClientMessage(env(), msg("order/9/e",
      "We post your approved posts at the times you chose.")))
      .rejects.toThrow(/4gl/);
  });
});
