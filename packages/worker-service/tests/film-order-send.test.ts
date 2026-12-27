// The social order's send road judges the films it sends by their own
// bytes, as the other road does.
import { createHash } from "node:crypto";
import {
  marketingAnswerOrderFilm, marketingPieceIdOf,
} from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { job } from "../../marketing/tests/marketing/kit";
import { cleanAnalysis } from "./film-watched-kit";
import { piece, rig } from "./schedule-kit";

const C = "demo-bakery", AT = "2026-12-21T06:10:00.000Z";
const BYTES = new Uint8Array([1, 2, 3, 4]);
const SENT = createHash("sha256").update(BYTES).digest("hex").slice(0, 24);
const file = (hash: string) => `${C}/media/${hash}.mp4`;

async function world(render: string | null, report: boolean,
  how: "client-signed-in" | "silence" = "silence",
  more: object = {}, before?: (r: ReturnType<typeof rig>) => unknown) {
  const r = rig({ pieces: [piece({ approval: { how,
    at: "2026-12-20T09:00:00Z", fingerprint: "f1" },
  media: [{ name: "a.mp4", contentType: "video/mp4", bytes: BYTES }],
  shownAt: "2026-12-17T08:00:00Z", ...more })] });
  await r.seeded;
  await before?.(r);
  const s = r.market.ports.store;
  // the social tool renders its films itself: usually no job at all
  if (render !== null) {
    const made = await s.create(C, "media-job", job(1, C, {
      piece: marketingPieceIdOf(C, "s1", "slot"),
      stepId: "render-final-1", state: "succeeded", actualCost: 1,
      result: file(render) }));
    if (!made.ok) throw new Error(made.message);
  }
  if (report) {
    const a = await s.create(C, "analysis", cleanAnalysis(C, file(render!),
      job(701).id, AT) as never);
    if (!a.ok) throw new Error(a.message);
  }
  await r.tick("2026-12-21T06:00:00.000Z");
  await r.tick(AT);
  return r;
}
const sends = (r: Awaited<ReturnType<typeof world>>) =>
  r.fake.calls.filter((c) => c.method === "POST"
    && /\/posts$/.test(new URL(c.url).pathname)).length;

describe("a film of a social order", () => {
  it("is not sent on a newer render's clean report", async () => {
    const r = await world("9".repeat(24), true);
    await r.drain(AT).catch(() => "held");
    expect(sends(r)).toBe(0);
    const row = await r.records.get<{ why: string; cleared?: string }>(
      "schedule-hold", `${C}/o1/post/s1`);
    expect(row?.why).toContain("release-attention-hold");
    expect(row?.cleared).toBeUndefined();
  });

  it.each(["silence", "client-signed-in"] as const)(
    "with no render job: %s", async (how) => {
      const r = await world(null, false, how);
      await r.drain(AT).catch(() => "held");
      expect(sends(r)).toBe(how === "silence" ? 0 : 1);
      const watched = await r.market.ports.store.list(C, "film-watch");
      expect(watched.ok ? watched.records.map((x) => x.record.by.userId)
        : null).toEqual(how === "silence" ? [] : ["client"]);
    });

  it("goes on a clean report of the bytes it sends", async () => {
    const r = await world(SENT, true);
    expect(await r.drain(AT)).toEqual(["posted"]);
    expect(sends(r)).toBe(1);
  });
});

describe("the film's item and its way out", () => {
  const items = async (r: Awaited<ReturnType<typeof world>>) => {
    const out: any[] = [];
    for (const { key } of await r.records.list("senior-queue",
      `${C}/film/order/`)) {
      const v = await r.records.get<any>("senior-queue", key);
      if (v.status === "open") out.push(v);
    }
    return out;
  };
  const sha = createHash("sha256").update(BYTES).digest("hex");

  it("is one item from the day the client is shown it", async () => {
    const r = await world(null, false);
    expect(await items(r)).toMatchObject([{ piece: "s1",
      film: { name: "a.mp4", sha } }]);
    await r.tick("2026-12-22T06:00:00.000Z");
    expect(await items(r)).toHaveLength(1);
  });

  it("goes once our team passes it, and the item closes", async () => {
    const r = await world(null, false);
    await r.drain(AT).catch(() => "held");
    expect(await marketingAnswerOrderFilm(r.market.ports, C,
      { order: "o1", piece: "s1", sha }, "goes-on",
      { userId: "u1", name: "u1" })).toBe("ok");
    await r.tick("2026-12-22T06:00:00.000Z");
    await r.drain("2026-12-22T06:10:00.000Z").catch(() => "held");
    expect(sends(r)).toBe(1);
    expect(await items(r)).toEqual([]);
  });

  it("turned down, never goes; a second answer finds it", async () => {
    const r = await world(null, false);
    const say = (v: "goes-on" | "not-good", w?: string) =>
      marketingAnswerOrderFilm(r.market.ports, C,
        { order: "o1", piece: "s1", sha }, v,
        { userId: "u1", name: "u1" }, w);
    expect(await say("not-good", "soft focus")).toBe("ok");
    expect(await say("goes-on")).toBe("moved");
    await r.tick("2026-12-22T06:00:00.000Z");
    await r.drain("2026-12-22T06:10:00.000Z").catch(() => "held");
    expect(sends(r)).toBe(0);
  });
});

describe("our not good, and a client's own footage", () => {
  const sha = createHash("sha256").update(BYTES).digest("hex");
  const open = async (r: Awaited<ReturnType<typeof world>>) => {
    const out: any[] = [];
    for (const { key } of await r.records.list("senior-queue",
      `${C}/film/order/`)) {
      const v = await r.records.get<any>("senior-queue", key);
      if (v.status === "open") out.push(v);
    }
    return out;
  };

  it("outranks the client's yes: never sent, the item stays", async () => {
    const r = await world(null, false, "client-signed-in", {}, (x) =>
      marketingAnswerOrderFilm(x.market.ports, C,
        { order: "o1", piece: "s1", sha }, "not-good",
        { userId: "u1", name: "u1" }, "soft focus"));
    await r.drain(AT).catch(() => "held");
    await r.tick("2026-12-22T06:00:00.000Z");
    expect(sends(r)).toBe(0);
    expect(await open(r)).toHaveLength(1);
  });

  it("asks no watch of a film the client attached", async () => {
    const r = await world(null, false, "silence", { theirs: [sha] });
    expect(await r.drain(AT)).toEqual(["posted"]);
    expect(await open(r)).toEqual([]);
  });
});
