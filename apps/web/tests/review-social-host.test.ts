// W-REVIEW social-host: the study is queued once the form is filed, and
// a queue that refused that once must not lose the study for good (the
// form is once-only, so the client cannot file again to ask for it).
// The real writer and the real host database; the seat, the order list
// and the queue are stood in.
import { describe, expect, it, vi } from "vitest";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";

const state = vi.hoisted(() => ({ prod: undefined as unknown }));
vi.mock("../src/server/host", () => ({ kit: async () => ({
  prod: state.prod,
  ports: { identity: { require: async () => ({ ok: true }) } } }) }));
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async () => ({ ok: true, value: { orders: [
    { id: "o1", service: "organic-social" }] } }) }));

import { fileSocialForm } from "../src/server/data/social-form-write";

const seat = { client: "kestrel-bakery", session: "s" } as never;
const input = { platforms: [{ platform: "instagram",
  handle: "kestrel.bakes" }], goal: "orders", package: 1 };

describe("the study of a filed form", () => {
  it("is queued on a later submit when the queue refused the first",
    async () => {
      const h = await host(await freshDb());
      const queued: { key: string }[] = [];
      let down = true;
      state.prod = { ...h, queue: { enqueue: async (w: { key: string }) => {
        if (down) throw new Error("queue down");
        queued.push(w);
      } } };
      const a = await fileSocialForm(seat, "o1", input);
      expect(a.ok).toBe(true); // the form stays filed
      expect(queued).toEqual([]);
      down = false;
      const b = await fileSocialForm(seat, "o1", input);
      expect(b).toMatchObject({ ok: false, code: "already-filed" });
      expect(queued.map((x) => x.key)).toEqual(["study:o1"]);
      await h.close();
    }, 60_000);
  it("is not queued by a refused form", async () => {
    const h = await host(await freshDb());
    const queued: unknown[] = [];
    state.prod = { ...h, queue: { enqueue: async (w: unknown) => {
      queued.push(w); } } };
    const r = await fileSocialForm(seat, "o1", { ...input, goal: "x" });
    expect(r).toMatchObject({ ok: false, code: "bad-goal" });
    expect(queued).toEqual([]);
    await h.close();
  }, 60_000);
});
