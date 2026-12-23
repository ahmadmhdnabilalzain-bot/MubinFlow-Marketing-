// A thing is marked as told only after it is written; a held push
// stays until it is sent; and a repeat adds nothing.
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import {
  doublePort, notifyStore, pgNotifyStore, releaseHeld, subId, tellerOf,
  type NotifyStore, type PushPort, type Sub,
} from "../src";

const DAY = () => new Date("2026-12-20T08:00:00.000Z"); // 12:00 Gulf
const NIGHT = () => new Date("2026-12-20T20:00:00.000Z"); // 00:00 Gulf
const MORNING = (min: number) => () =>
  new Date(Date.parse("2026-12-21T06:00:00.000Z") + min * 60_000);
const sub = (n: number): Sub => ({ id: subId("a", `${n}`), client: "a",
  user: "u", lang: "en", createdAt: DAY().toISOString(), kind: "web",
  endpoint: `https://p.test/${n}`,
  keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) } });

async function pg() {
  const d = pgliteRunner(await PGlite.create() as never);
  await d.exec("create table host_kv (area text not null, key text not "
    + "null, value text not null, updated_at text not null, primary key "
    + "(area, key))");
  return pgNotifyStore(d, () => DAY().toISOString());
}

/** The store with one call of `name` failing, the first time. */
function failing(s: NotifyStore, name: keyof NotifyStore): NotifyStore {
  let down = true;
  return { ...s, [name]: async (...a: unknown[]) => {
    if (down) { down = false; throw new Error("store down"); }
    return (s[name] as (...x: unknown[]) => unknown)(...a);
  } };
}

for (const [kind, make] of [["memory", async () => notifyStore()],
  ["database", pg]] as const) {
  describe(`telling, on the ${kind} store`, () => {
    it("tells on the next run when the write failed", async () => {
      const store = await make();
      const d = { store: failing(store, "addInbox"), port: doublePort(),
        now: DAY };
      const tell = tellerOf(d);
      await expect(tell("a", "reminder", "k1")).rejects.toThrow(/down/);
      expect(await tell("a", "reminder", "k1")).toBe(true);
      expect(await store.inboxOf("a")).toHaveLength(1);
      expect(await tell("a", "reminder", "k1")).toBe(false);
    });

    it("adds nothing when the mark itself failed", async () => {
      const store = await make();
      await store.addSub(sub(1));
      const port = doublePort();
      let t = 0;
      // only the "told" mark fails: the send's own mark is written
      let down = true;
      const flaky: NotifyStore = { ...store, once: async (k) => {
        if (down && !k.startsWith("push|")) {
          down = false; throw new Error("store down");
        }
        return store.once(k);
      } };
      const tell = tellerOf({ store: flaky, port,
        now: () => new Date(DAY().getTime() + ++t * 1000) });
      await tell("a", "reminder", "k2").catch(() => null);
      await tell("a", "reminder", "k2");
      expect(await store.inboxOf("a")).toHaveLength(1);
      expect(port.sent).toHaveLength(1);
    });

    it("keeps a held push when the release dies part-way", async () => {
      const store = await make();
      await store.addSub(sub(1)); await store.addSub(sub(2));
      await tellerOf({ store, port: doublePort(), now: NIGHT })(
        "a", "reminder", "k3");
      const ok = doublePort();
      let n = 0;
      const dies: PushPort = { send: async (s, p) => {
        if (++n === 2) throw new Error("process died");
        return ok.send(s, p);
      } };
      await expect(releaseHeld({ store, port: dies, now: MORNING(0) }))
        .rejects.toThrow(/died/);
      const after = { store, port: ok, now: MORNING(20) };
      expect(await releaseHeld(after)).toBe(1);
      expect(new Set(ok.sent.map((x) => x.to)).size).toBe(2);
      expect(ok.sent).toHaveLength(2);
      expect(await releaseHeld({ ...after, now: MORNING(40) })).toBe(0);
    });
  });
}
