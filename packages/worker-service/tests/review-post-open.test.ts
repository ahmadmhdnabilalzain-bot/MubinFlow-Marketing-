// What the review left open: one retry then the client posts it, "posted"
// only once read back, and a new time announced. Fakes only.
import { describe, expect, it } from "vitest";
import { piece, rig, type Rig } from "./schedule-kit";

const signed = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const SLOT = "2026-12-23T15:30:00.000Z";
const AFTER = "2026-12-23T16:00:00.000Z";
const made = async () => {
  const r = rig({ pieces: [piece({ approval: signed, publishAt: SLOT,
    page: "/client/month/c1" })] });
  await r.tick("2026-12-21T06:00:00.000Z");
  await r.tick("2026-12-21T06:10:00.000Z");
  return r;
};
type Msg = { en: string; link?: string };
const messages = async (r: Rig, part: string) =>
  (await r.records.list<Msg>("client-message")).filter((m) =>
    m.key.includes(`/schedule/o1/${part}`)).map((m) => m.value);
const setStatus = (r: Rig, status: string) => {
  for (const p of r.fake.posts.values()) {
    (p as { status: string }).status = status;
  }
};

describe("a post read back as out", () => {
  it("says nothing on acceptance, and once that it is out", async () => {
    const r = await made();
    await r.drain("2026-12-21T06:20:00.000Z");
    await r.tick("2026-12-21T06:30:00.000Z");
    await r.tick(AFTER);
    expect(await messages(r, "posted/")).toHaveLength(0);
    setStatus(r, "published");
    await r.tick("2026-12-23T16:10:00.000Z");
    await r.tick("2026-12-23T16:20:00.000Z");
    expect((await messages(r, "posted/")).map((m) => m.en))
      .toEqual(["Your post for 23 Dec 2026 on Instagram is out."]);
  });

  it("retries a failed publish once, then hands it over", async () => {
    const r = await made();
    await r.drain("2026-12-21T06:20:00.000Z");
    await r.tick("2026-12-21T06:30:00.000Z");
    setStatus(r, "failed");
    await r.tick(AFTER);
    await r.tick("2026-12-23T16:10:00.000Z");
    expect(await r.drain("2026-12-23T16:20:00.000Z")).toEqual(["posted"]);
    expect(r.fake.posts.size).toBe(2);
    await r.tick("2026-12-23T16:30:00.000Z");
    setStatus(r, "failed");
    await r.tick("2027-01-05T16:00:00.000Z");
    await r.tick("2027-01-05T16:10:00.000Z");
    expect(r.queue).toHaveLength(0);
    const own = (await messages(r, "yourself/"))[0];
    expect(own?.en).toMatch(/post it yourself/i);
    expect(own?.en).toMatch(/files and the caption/);
    expect(own?.link).toBe("/client/month/c1");
  });
});

describe("a slot given a new time", () => {
  it("is announced again", async () => {
    const r = await made();
    r.queue.splice(0);
    r.state.pieces = [piece({ approval: signed,
      publishAt: "2026-12-24T15:30:00.000Z" })];
    await r.records.put("schedule-post", "demo-bakery/o1/s1", {
      state: "failed", at: "2026-12-21T06:15:00.000Z", attempt: 0,
      reasons: ["zernio-refused"] });
    await r.tick("2026-12-21T06:30:00.000Z");
    const got = await messages(r, "moved/");
    expect(got).toHaveLength(1);
    expect(got[0]?.en).toContain("2026-12-24 19:30");
  });
});
