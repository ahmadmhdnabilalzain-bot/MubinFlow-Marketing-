// While an order has a question open to the client, the client is the one
// waited for: no line says it is on our side. Every kind of order.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayed, delayFollow, delayMatter } from "../src/delay-lines";
import { ORDER_KINDS } from "../src/order-net";
import { ORDER_READ_BACK } from "../src/order-read-back";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";

const C = "cafe", HOUR = 3_600_000;
const START = Date.parse("2026-12-23T08:00:00Z");
const at = (h: number) => new Date(START + h * HOUR).toISOString();

/** `tasks` are the client's task rows, `jobs` its job records. */
function rig(tasks: object[] = [], jobs: object[] = []) {
  const records = sending(memoryRecords());
  const list = async (_c: string, what: string, keep?: (x: never) =>
    boolean) => ({ ok: true, records: (what === "task" ? tasks
      : what === "job" ? jobs : []).map((record) => ({ record, version: 1 }))
      .filter((x) => !keep || keep(x.record as never)) });
  const ports = { notify: { put: async () => ({ ok: true }) },
    store: { list, get: async () => ({ ok: false, code: "not-found" }) } };
  return { e: { records, host: { ports } } as never, records };
}

async function days(r: ReturnType<typeof rig>, job: string) {
  for (let h = 0; h <= 96; h += 1) {
    if (h % 24 === 0) {
      await delayed(r.e, C, { matter: delayMatter(job, "s"), at: at(h),
        team: h > 0 });
    }
    await delayFollow(r.e, C, at(h));
  }
  return (await queuedMessages(r.records, C)).filter((m) =>
    m.kind === "delay").length;
}

const readBack = async (r: ReturnType<typeof rig>, order: string) =>
  await (r.records as { put: Function }).put(ORDER_READ_BACK,
    `${C}/${order}`, { order, status: "awaiting-client", version: 1,
      corrections: [] });

describe("an order with a question open to the client", () => {
  it("website: nothing starts before the read-back is confirmed",
    async () => {
      const r = rig();
      await readBack(r, "o1");
      expect(await days(r, "website-order:o1")).toBe(0);
    });

  it.each(Object.keys(ORDER_KINDS).filter((k) => k !== "website-order"
  ))("%s: work that runs is not silenced by the read-back", async (k) => {
    const r = rig();
    await readBack(r, "o1");
    expect(await days(r, `${k}:o1`)).toBeGreaterThan(0);
  });

  it("is found by its job number too", async () => {
    const r = rig([], [{ number: "C-1-J001", order: "paid-7" }]);
    await readBack(r, "paid-7");
    expect(await days(r, "website-order:C-1-J001")).toBe(0);
  });

  it.each(Object.keys(ORDER_KINDS))("%s: a question of the work", async (k) => {
    const r = rig([{ id: "t1", client: C, artifact: "escalation",
      key: "ask-client-t1", jobNumber: "o1", agent: "social-media-manager",
      state: "waiting-for-person", createdAt: at(0),
      todo: "Asked a person for task x (missing-input): which days" }]);
    expect(await days(r, `${k}:o1`)).toBe(0);
  });

  it("another order's question hides nothing", async () => {
    const r = rig();
    await readBack(r, "o2");
    expect(await days(r, "website-order:o1")).toBeGreaterThan(0);
  });
});
