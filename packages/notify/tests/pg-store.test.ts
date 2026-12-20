import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { answersIn, notifyStore, pgNotifyStore, subId, type Sub }
  from "../src";

const at = () => "2026-12-20T08:00:00.000Z";
async function db() {
  const d = pgliteRunner(await PGlite.create() as never);
  await d.exec("create table host_kv (area text not null, key text not "
    + "null, value text not null, updated_at text not null, primary key "
    + "(area, key))");
  return d;
}
const sub = (client: string, n: number): Sub => ({ id: subId(client,
  `https://p.test/${n}`), client, user: "u", lang: "en", createdAt: at(),
kind: "web", endpoint: `https://p.test/${n}`,
keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) } });

describe("the notification store in the database", () => {
  it("keeps devices per client, and removes only the client's own",
    async () => {
      const s = pgNotifyStore(await db(), at);
      const a = sub("a", 1);
      await s.addSub(a); await s.addSub(sub("b", 2));
      expect((await s.subsOf("a")).map((x) => x.id)).toEqual([a.id]);
      expect(await s.removeSub("b", a.id)).toBe(false);
      expect(await s.removeSub("a", a.id)).toBe(true);
      expect(await s.subsOf("a")).toEqual([]);
      expect(await s.subsOf("b")).toHaveLength(1);
    });
  it("two stores on one database tell once for a key", async () => {
    const d = await db();
    const x = pgNotifyStore(d, at), y = pgNotifyStore(d, at);
    const r = await Promise.all([x.once("k"), y.once("k"), x.once("k")]);
    expect(r.filter(Boolean)).toHaveLength(1);
  });
  it("keeps the bell newest first, per client, and marks it read",
    async () => {
      const s = pgNotifyStore(await db(), at);
      for (const [i, c] of ["a", "a", "b"].entries()) {
        await s.addInbox({ id: `n${i}`, client: c, kind: "reminder",
          title: "t", body: "b", url: "/", at: `2026-12-20T0${i}:00:00Z`,
          read: false });
      }
      expect((await s.inboxOf("a")).map((i) => i.id)).toEqual(["n1", "n0"]);
      expect(await s.markRead("a")).toBe(2);
      expect((await s.inboxOf("b"))[0]!.read).toBe(false);
    });
  it("holds pushes and gives each to one taker", async () => {
    const d = await db();
    const x = pgNotifyStore(d, at), y = pgNotifyStore(d, at);
    for (const n of [1, 2, 3]) await x.hold({ id: `h${n}`, client: "a",
      kind: "reminder", at: `2026-12-20T0${n}:00:00Z` });
    const [p, q] = await Promise.all([x.takeHeld(), y.takeHeld()]);
    expect(p.length + q.length).toBe(3);
    expect(new Set([...p, ...q].map((h) => h.id)).size).toBe(3);
  });
  it("behaves as the memory store does", async () => {
    const m = notifyStore();
    expect(await m.once("z")).toBe(true);
    expect(await m.once("z")).toBe(false);
  });
});

describe("answers in an intake's notes", () => {
  it("reads the Answer lines, and nothing else", () => {
    expect(answersIn("Where: Dubai\nAnswer a.b: yes\nfree text\n"
      + "Answer c: no")).toEqual({ "a.b": "yes", c: "no" });
  });
});
