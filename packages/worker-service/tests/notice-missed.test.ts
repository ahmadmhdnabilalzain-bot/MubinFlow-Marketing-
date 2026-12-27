// A run that dies between queueing a message and its in-app notice: the
// next pass puts the missing notice, once.
import { describe, expect, it } from "vitest";
import { queueClientMessage, tellMissed } from "../src/client-messages";
import { memoryRecords } from "../src/records";

const C = "demo-bakery";
const mail = { client: C, key: "social/o1/ready", kind: "stage",
  at: "2026-12-01T09:00:00Z", en: "Ready.", ar: "جاهز." };

function world() {
  const put: string[] = [];
  let dies = true;
  const ports = { store: { get: async () => ({ ok: true,
    record: { changedBy: { userId: "u-1" } } }),
  list: async () => ({ ok: true,
    records: [] }) },
  notify: { put: async (_c: string, n: { idempotencyKey: string }) => {
    if (dies) { dies = false; throw new Error("died"); }
    if (!put.includes(n.idempotencyKey)) put.push(n.idempotencyKey);
    return { ok: true };
  } } };
  return { put, e: { host: { ports: ports as never },
    records: memoryRecords() } };
}

describe("a notice lost to a death", () => {
  it("is put by the next pass, once", async () => {
    const w = world();
    await expect(queueClientMessage(w.e, mail)).rejects.toThrow("died");
    expect(w.put).toHaveLength(0);
    await tellMissed(w.e, C);
    await tellMissed(w.e, C);
    expect(w.put).toHaveLength(1);
  });

  it("is put when the same message is queued again, once", async () => {
    const w = world();
    await expect(queueClientMessage(w.e, mail)).rejects.toThrow("died");
    expect(await queueClientMessage(w.e, mail)).toBe(false);
    await queueClientMessage(w.e, mail);
    expect(w.put).toHaveLength(1);
  });

  it("is not blocked by one message that cannot be told", async () => {
    const w = world();
    await expect(queueClientMessage(w.e, mail)).rejects.toThrow("died");
    await w.e.records.put("client-message", `${C}/a/bad`, { ...mail,
      key: "a/bad", queued: true });
    const real = (w.e.host.ports as never as { notify: { put: Function } })
      .notify;
    const put = real.put.bind(real);
    let first = true;
    real.put = async (c: string, n: object) => {
      if (first) { first = false; throw new Error("bad record"); }
      return put(c, n);
    };
    await tellMissed(w.e, C);
    expect(w.put).toHaveLength(1);
    expect((await w.e.records.list("senior-queue")).length).toBe(1);
  });
});
