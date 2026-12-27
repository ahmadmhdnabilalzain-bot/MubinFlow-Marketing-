// The social order's send road judges the films it sends by their own
// bytes, as the other road does.
import { createHash } from "node:crypto";
import { marketingPieceIdOf } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { job } from "../../marketing/tests/marketing/kit";
import { cleanAnalysis } from "./film-watched-kit";
import { piece, rig } from "./schedule-kit";

const C = "demo-bakery", AT = "2026-12-21T06:10:00.000Z";
const BYTES = new Uint8Array([1, 2, 3, 4]);
const SENT = createHash("sha256").update(BYTES).digest("hex").slice(0, 24);
const file = (hash: string) => `${C}/media/${hash}.mp4`;

async function world(render: string, report: boolean) {
  const r = rig({ pieces: [piece({ approval: { how: "client-signed-in",
    at: "2026-12-20T09:00:00Z", fingerprint: "f1" },
  media: [{ name: "a.mp4", contentType: "video/mp4", bytes: BYTES }],
  shownAt: "2026-12-17T08:00:00Z" })] });
  await r.seeded;
  const s = r.market.ports.store;
  const made = await s.create(C, "media-job", job(1, C, {
    piece: marketingPieceIdOf(C, "s1", "slot"), stepId: "render-final-1",
    state: "succeeded", actualCost: 1, result: file(render) }));
  if (!made.ok) throw new Error(made.message);
  if (report) {
    const a = await s.create(C, "analysis", cleanAnalysis(C, file(render),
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

  it("goes on a clean report of the bytes it sends", async () => {
    const r = await world(SENT, true);
    expect(await r.drain(AT)).toEqual(["posted"]);
    expect(sends(r)).toBe(1);
  });
});
