import { describe, expect, it } from "vitest";
import { addPiece, rig, uid } from "./kit";

const CEILING = { width: 1080, height: 1920, frameRate: 30,
  lengthSeconds: 8, format: "mp4" };
// What the engine works out for one place: its ceiling and the formats.
const RIGHT = { ...CEILING, allowedFormats: ["mp4"] };
const ASKED = { ...CEILING, frameRate: 24, lengthSeconds: 5 };

async function ready() {
  const r = await rig();
  await addPiece(r, 1);
  const w: any = await r.host.ports.store.create(r.client, "capability", {
    platform: "instagram", placement: "reel", contentKind: "short-video",
    offered: true, source: { page: "https://docs.example/instagram",
      date: "2026-12-06" },
    limits: [], holderConfirmsEachPost: false, consentsToAsk: [],
    outputCeiling: CEILING });
  expect(w.ok).toBe(true);
  return r;
}
const job = (n: number, over: object = {}) => ({ id: uid(n),
  step: "generate", component: "shot-1", kind: "video",
  provider: "higgsfield", model: "model-a",
  requestSheet: "files/demo-bakery/request-1.md", asked: ASKED,
  rightSize: RIGHT, estimate: 900000,
  createdAt: "2026-12-06T09:30:00Z", ...over });
const start = (r: any, j: object, destinations: object[] | undefined) =>
  r.meter.startAttempt({ client: r.client, piece: uid(1),
    step: "shot-1-gen", job: j,
    ...(destinations ? { destinations } : {}) });
const reel = [{ platform: "instagram", placement: "reel" }];

describe("4i: a job is held to the right size of its destinations", () => {
  it("4i: a job at the destinations' own right size goes through",
    async () => {
      const r = await ready();
      const got: any = await start(r, job(10), reel);
      expect(got).toMatchObject({ ok: true });
    });
  it("4i: a right size the agent states itself, above it, is refused",
    async () => {
      const r = await ready();
      const big = { ...RIGHT, width: 3840, height: 2160 };
      const got = await start(r, job(11, { rightSize: big,
        asked: { ...big, frameRate: 24, lengthSeconds: 5 } }), reel);
      expect(got).toMatchObject({ ok: false, code: "too-large" });
      const l: any = await r.host.ports.store.list(r.client, "media-job");
      expect(l.records).toHaveLength(0);
    });
  it("4i: a job asking for more than the right size is refused",
    async () => {
      const r = await ready();
      const got = await start(r, job(12, { asked: { ...ASKED,
        lengthSeconds: 20 } }), reel);
      expect(got).toMatchObject({ ok: false, code: "too-large" });
    });
  it("4i: a destination with no stated ceiling is refused", async () => {
    const r = await ready();
    const got = await start(r, job(13),
      [{ platform: "instagram", placement: "story" }]);
    expect(got).toMatchObject({ ok: false, code: "too-large" });
  });
});
