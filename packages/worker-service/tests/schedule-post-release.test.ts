// Every post passes the release judgement and the flagger before it is
// sent. A refusal holds it, ends the send as refused, and nothing goes out.
import { marketingFixture } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { POSTS, type PostResult } from "../src/schedule-core";
import { postHandler } from "../src/schedule-post-handler";
import { piece, rig, type Rig } from "./schedule-kit";

const C = "demo-bakery", AT = "2026-12-21T06:10:00.000Z";
const signed = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };

/** A rig with one post in the queue, approved as given. */
async function queued(approval: object = signed) {
  const r = rig({ pieces: [piece({ approval: approval as never,
    shownAt: "2026-12-17T08:00:00Z" })] });
  await r.seeded;
  await r.tick("2026-12-21T06:00:00.000Z");
  await r.tick(AT);
  expect(r.queue).toHaveLength(1);
  return r;
}
const sends = (r: Rig) => r.fake.calls.filter((c) => c.method === "POST"
  && /\/posts$/.test(new URL(c.url).pathname)).length;
const result = (r: Rig) =>
  r.records.get<PostResult>(POSTS, `${C}/o1/s1`);
async function regulatedProfile(r: Rig) {
  const g = await r.market.ports.store.get(C, "profile", C);
  if (!g.ok) throw new Error("no profile");
  const w = await r.market.ports.store.replace(C, "profile", { ...g.record,
    regulated: { ...g.record.regulated, verdict: "regulated", value: true,
      sectors: ["health"] } } as never, g.version);
  expect(w).toMatchObject({ ok: true });
}

async function pause(r: Rig) {
  const g = await r.market.ports.store.get(C, "switch", C);
  if (!g.ok) throw new Error("no switch");
  const w = await r.market.ports.store.replace(C, "switch", { ...g.record,
    level: 0, pauses: [{ by: g.record.changedBy, at: AT,
      reason: "Asked to stop" }],
  } as never, g.version);
  expect(w).toMatchObject({ ok: true });
}

async function restrict(r: Rig) {
  const w = await r.market.ports.store.create(C, "account-state", {
    ...marketingFixture("account-state"), client: C,
    platform: "instagram", restricted: true } as never);
  expect(w).toMatchObject({ ok: true });
}

async function held(r: Rig, reason: RegExp) {
  await expect(r.drain(AT)).rejects.toThrow(/post refused/);
  expect(sends(r)).toBe(0);
  expect((await result(r))?.reasons?.join()).toMatch(reason);
}

describe("the post step's release checks", () => {
  it("sends a clean post the client approved", async () => {
    const r = await queued();
    expect(await r.drain(AT)).toEqual(["posted"]);
    expect(sends(r)).toBe(1);
  });
  it("holds a flagged post the client only let pass in silence",
    async () => {
      const r = await queued({ ...signed, how: "silence" });
      await regulatedProfile(r);
      await held(r, /flagged-regulated-advert-without-approval/);
    });
  it("sends a flagged post the client signed for themself", async () => {
    const r = await queued();
    await regulatedProfile(r);
    expect(await r.drain(AT)).toEqual(["posted"]);
  });
  it("holds a post to a restricted account", async () => {
    const r = await queued();
    await restrict(r);
    await held(r, /release-platform-hold/);
  });
  it("holds a post while the client is paused", async () => {
    const r = await queued();
    await pause(r);
    await held(r, /client-paused/);
  });
  it("ends a held post for good, so the host tells the team", async () => {
    const r = await queued();
    await restrict(r);
    const out = await postHandler(r.e, r.ports, () => AT).run({ client: C,
      payload: r.queue[0]!.payload, attempts: 1 } as never, {} as never);
    expect(out).toMatchObject({ ok: false, retryable: false,
      cause: "post refused: release-platform-hold" });
  });
  it("tries again, and sends nothing, when the facts cannot be read",
    async () => {
      const r = await queued();
      const s = r.market.ports.store as { get: (...a: never[]) => unknown };
      s.get = async () => ({ ok: false, code: "unavailable",
        message: "down" });
      await expect(r.drain(AT)).rejects.toThrow(/busy/);
      expect(sends(r)).toBe(0);
    });
});
