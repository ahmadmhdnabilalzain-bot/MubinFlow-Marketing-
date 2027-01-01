// A row is open exactly while its work is not done, on the real wiring.
import { postUnitOf } from "@payroll/marketing-queue";
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { tellWork, unitRan, unitStopped } from "../src/stopped";
import { rowNameOf } from "../src/work-names";
import { freshDb, host } from "./kit";

const C = "walk-bakery";
type H = Awaited<ReturnType<typeof host>>;
const status = async (h: H, name: string) => (await pgRecords(h.db,
  h.time.iso).get<{ status: string }>("senior-queue",
  `${C}/stopped/${name}`))?.status;
const wait = () => new Promise((f) => setTimeout(f, 200));
const post = (piece: string) => postUnitOf(C, { piece, platform: "instagram",
  accountId: "a1", publishAt: "2026-12-08T09:00:00Z", fingerprint: "f",
  caption: "c", order: "O-9", attempt: 0 }, 0);

describe("a stop's row and its work", () => {
  it("two posts of one order on one platform have their own rows",
    async () => {
      const h = await host(await freshDb());
      const a = { ...post("p1"), id: "u1" }, b = { ...post("p2"), id: "u2" };
      expect(rowNameOf(a)).not.toBe(rowNameOf(b));
      await unitStopped(h)(a, "boom");
      unitRan(h)(b.kind, C, "done", b as never);
      unitRan(h)(a.kind, C, "not-done", a as never);
      await wait();
      expect(await status(h, rowNameOf(a))).toBe("open");
      unitRan(h)(a.kind, C, "done", a as never);
      await wait();
      expect(await status(h, rowNameOf(a))).toBe("cleared");
    });

  it("a payload that cannot name its work is refused at enqueue",
    async () => {
      const h = await host(await freshDb());
      await expect(h.queue.enqueue({ client: C, kind: "post-read",
        payload: { post: "x" } })).rejects.toThrow(/names no mark/);
    });

  it("a pass held by another lease, or unread alarms, is not done",
    async () => {
      const h = await host(await freshDb());
      const u = { id: "u", client: C, kind: "due-action", payload: null };
      h.ports.store.acquireRunLease = async () =>
        ({ ok: false, code: "lease-held", message: "held" }) as never;
      expect(await h.queue.handlers["due-action"]!.run(u as never,
        {} as never)).toMatchObject({ ok: true, done: false });
      h.ports.store.list = async () =>
        ({ ok: false, code: "unavailable", message: "down" }) as never;
      await expect(h.queue.handlers["alarm-pass"]!.run(
        { ...u, kind: "alarm-pass" } as never, {} as never))
        .rejects.toThrow(/cannot be read/);
    });

  it("an alert told before gets its row at the next telling", async () => {
    const h = await host(await freshDb());
    const id = `work-stopped:unreadable:${C}:1`;
    await h.alerts.book.put({ id, rule: "work-stopped", client: C,
      severity: "critical", subject: "unreadable", message: "m",
      agent: "operations-manager",
      raisedAt: h.time.iso(), sends: {} });
    await tellWork(h, "operations-manager", id, C, "unreadable", "still");
    expect(await status(h, "unreadable")).toBe("open");
  });
});
