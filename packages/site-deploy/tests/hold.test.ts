// The hold the Privacy text describes: kept until delivered, tried
// again, gone after 7 days and not before.
import { describe, expect, test } from "vitest";
import type { InboxNote, InboxPort } from "@payroll/marketing-site-forms";
import { holdingInbox, KEEP_MS, retryHeld, type Held, type HeldStore }
  from "../src/hold";

const note: InboxNote = { idempotencyKey: "form-inbox-contact-abc",
  to: "team@demo.example", subject: "s", text: "t" };
const DAY = 86_400_000;

function memory() {
  const rows = new Map<string, Held & { at: number }>();
  const store: HeldStore = {
    add: async (n, at) => { if (!rows.has(n.idempotencyKey)) rows.set(
      n.idempotencyKey, { id: n.idempotencyKey, tries: 0, note: n, at }); },
    remove: async (id) => { rows.delete(id); },
    tried: async (id) => { const r = rows.get(id); if (r) r.tries += 1; },
    expire: async (before) => {
      for (const r of rows.values()) if (r.at < before) rows.delete(r.id);
    },
    list: async () => [...rows.values()],
  };
  return { rows, store };
}

function mail(up: () => boolean) {
  const keys: string[] = [];
  const port: InboxPort = { deliver: async (_c, _k, n) => {
    keys.push(n.idempotencyKey);
    return up() ? { ok: true, ref: "m" }
      : { ok: false, code: "platform-error", message: "down" };
  } };
  return { keys, port };
}

describe("the 7-day hold", () => {
  test("a delivered request is not kept", async () => {
    const m = memory();
    const a = await holdingInbox(m.store, mail(() => true).port, () => 0)
      .deliver({}, "demo", note);
    expect([a.ok, m.rows.size]).toEqual([true, 0]);
  });
  test("an undelivered one stays and is retried under a new key",
    async () => {
      const m = memory();
      let up = false;
      const door = mail(() => up);
      const a = await holdingInbox(m.store, door.port, () => 0)
        .deliver({}, "demo", note);
      expect([a.ok, m.rows.size]).toEqual([true, 1]);
      up = true;
      await retryHeld(m.store, { mail: door.port, cap: {},
        client: "demo" }, DAY);
      expect([m.rows.size, new Set(door.keys).size]).toEqual([0, 2]);
    });
  test("after 7 days it is deleted, and not a day early", async () => {
    const m = memory();
    const down = mail(() => false);
    const to = { mail: down.port, cap: {}, client: "demo" };
    await holdingInbox(m.store, down.port, () => 0)
      .deliver({}, "demo", note);
    await retryHeld(m.store, to, 6 * DAY);
    expect(m.rows.size).toBe(1);
    await retryHeld(m.store, to, KEEP_MS + 1);
    expect(m.rows.size).toBe(0);
    expect(KEEP_MS).toBeLessThan(7 * DAY);
  });
});
