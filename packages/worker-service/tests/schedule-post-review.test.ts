// Holds are not tries, the client and the team hear of them, and what
// went out is said as it went out.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { POSTS, type PostResult } from "../src/schedule-core";
import { postHandler } from "../src/schedule-post-handler";
import { saveChoice, waitingPosts } from "../src/schedule-post-tiktok";
import { ACCOUNTS, piece, rig, type Rig } from "./schedule-kit";

const C = "demo-bakery";
const at = (day: number, h = "06:00") => `2026-12-${day}T${h}:00.000Z`;
const signed = { how: "client-signed-in" as const, at: at(20, "09:00"),
  fingerprint: "f1" };
const one = (o: object = {}) => piece({ approval: signed, ...o });

async function started(r: Rig) {
  await r.seeded;
  await r.tick(at(21));
}
const state = (r: Rig) => r.records.get<{ attempts: Record<string,
  number>; held: Record<string, string[]> }>("schedule-order", `${C}/o1`);
const matter = (r: Rig, id = "s1") => r.records.get<{ why: string;
  cleared?: string }>("schedule-hold", `${C}/o1/post/${id}`);
const result = (r: Rig) => r.records.get<PostResult>(POSTS, `${C}/o1/s1`);
const told = async (r: Rig, part: string) => (await queuedMessages(
  r.records, C)).filter((m) => m.key.includes(part));

async function pause(r: Rig, on: boolean) {
  const g = await r.market.ports.store.get(C, "switch", C);
  if (!g.ok) throw new Error("no switch");
  const pauses = on ? [{ by: g.record.changedBy, at: at(21),
    reason: "Asked to stop" }] : [];
  await r.market.ports.store.replace(C, "switch", { ...g.record,
    level: on ? 0 : 1, pauses } as never, g.version);
}

/** The client's record of a kind is made unfindable. */
async function without(r: Rig, kind: "settings" | "switch") {
  await r.seeded;
  const s = r.market.ports.store as { get: (...a: unknown[]) => unknown };
  const get = s.get.bind(s);
  s.get = async (...a: unknown[]) => a[1] === kind ? { ok: false,
    code: "not-found", message: "none" } : get(...a);
}

describe("a client's records", () => {
  it("need no settings: the defaults stand", async () => {
    const r = rig({ pieces: [one()] });
    await without(r, "settings");
    await started(r);
    await r.tick(at(21, "06:10"));
    expect(await r.drain(at(21, "06:10"))).toEqual(["posted"]);
  });
  it("unread sector: a signed approval never stands in", async () => {
    const r = rig({ pieces: [one()] });
    await r.seeded;
    const s = r.market.ports.store as { get: (...a: unknown[]) => unknown };
    const get = s.get.bind(s);
    let down = true;
    s.get = async (...a: unknown[]) => a[1] === "profile" && down
      ? { ok: false, code: "unavailable", message: "down" } : get(...a);
    await started(r);
    await r.tick(at(21, "06:10"));
    expect(r.queue).toEqual([]);
    down = false;
    await r.tick(at(21, "06:20"));
    expect(await r.drain(at(21, "06:20"))).toEqual(["posted"]);
  });
  it("without a switch hold the post, a matter for the team", async () => {
    const r = rig({ pieces: [one()] });
    await without(r, "switch");
    await started(r);
    await r.tick(at(21, "06:10"));
    expect(r.queue).toEqual([]);
    expect((await matter(r))?.why).toContain("no-switch");
  });
});

describe("a hold", () => {
  it("is not a try, and the post goes once the cause clears", async () => {
    const r = rig({ pieces: [one()] });
    await r.seeded;
    await pause(r, true);
    await started(r);
    for (const d of [21, 22, 23, 24]) await r.tick(at(d, "07:00"));
    expect(r.queue).toEqual([]);
    expect((await state(r))?.attempts).toEqual({});
    expect((await matter(r))?.why).toContain("client-paused");
    expect(await told(r, "held/s1")).toHaveLength(1);
    await pause(r, false);
    await r.tick(at(25));
    expect(await r.drain(at(25))).toEqual(["posted"]);
    expect((await matter(r))?.cleared).toBeDefined();
  });
  it("is where barred words stay, whoever approved", async () => {
    const r = rig({ pieces: [one({ caption: "Cheap vodka night" })] });
    await started(r);
    await r.tick(at(21, "06:10"));
    expect(r.queue).toEqual([]);
    expect((await matter(r))?.why).toContain("policy-barred");
  });
});

const tiktok = () => rig({ accounts: [...ACCOUNTS, { accountId: "tt1",
  platform: "tiktok", username: "bakery", profileId: "p1", ads: false }],
cfg: { platforms: ["tiktok"], campaign: false },
pieces: [one({ id: "s1", platform: "tiktok" })] });
const CHOICE = { who: "PUBLIC_TO_EVERYONE", comment: false, duet: false,
  stitch: false, commercial: "none", consent: true };

describe("TikTok posts that come later", () => {
  it("are asked about too, each batch once", async () => {
    const r = tiktok();
    await started(r);
    await r.tick(at(21, "06:10"));
    r.state.pieces.push(one({ id: "s2", platform: "tiktok" }));
    await r.tick(at(22));
    await r.tick(at(22, "07:00"));
    expect(await told(r, "tiktok-ask")).toHaveLength(2);
  });
  it("unanswered for 48 hours are the team's matter", async () => {
    const r = tiktok();
    await started(r);
    await r.tick(at(21, "06:10"));
    expect(await matter(r)).toBeUndefined();
    await r.tick(at(23, "07:00"));
    expect((await matter(r))?.why).toContain("tiktok");
  });
  it("revised are chosen afresh", async () => {
    const r = tiktok();
    await started(r);
    await r.tick(at(21, "06:10"));
    await saveChoice(r.records, C, "o1", "s1", CHOICE, "Mariam", at(21));
    r.state.pieces[0] = one({ id: "s1", platform: "tiktok",
      fingerprint: "f2", approval: { ...signed, fingerprint: "f2" } });
    const s = await r.records.get<{ shown: Record<string, string>;
      approvals: Record<string, unknown> }>("schedule-order", `${C}/o1`);
    s!.shown["s1"] = "f2";
    delete s!.approvals["s1"];
    await r.records.put("schedule-order", `${C}/o1`, s);
    await r.tick(at(22));
    expect(r.queue).toEqual([]);
    expect((await waitingPosts(r.records, C, at(22)))[0]!.choice)
      .toBeUndefined();
  });
  it("whose choice the account refuses are asked again", async () => {
    const r = tiktok();
    await started(r);
    await r.tick(at(21, "06:10"));
    await saveChoice(r.records, C, "o1", "s1", CHOICE, "Mariam", at(21));
    await r.tick(at(21, "06:20"));
    const http = r.fake.http;
    const only = { canPostMore: true, privacyLevels: ["SELF_ONLY"] };
    r.fake.http = http;
    r.fake.creator(only);
    await expect(r.drain(at(21, "06:20"))).rejects.toThrow(/tiktok/);
    await r.tick(at(21, "06:30"));
    const [w] = await waitingPosts(r.records, C, at(21, "06:30"));
    expect(w!.allowed.levels).toEqual(["SELF_ONLY"]);
    expect(w!.choice).toBeUndefined();
    expect((await state(r))?.held["s1"]).toContain(
      "tiktok-choices-missing");
  });
});

async function queuedOne() {
  const r = rig({ pieces: [one()] });
  await started(r);
  await r.tick(at(21, "06:10"));
  return { r, unit: { client: C, payload: r.queue[0]!.payload,
    attempts: 1 } as never, h: postHandler(r.e, r.ports,
    () => at(21, "06:10")) };
}

describe("what went out", () => {
  it("in part is said in part, and never sent again", async () => {
    const { r, unit, h } = await queuedOne();
    r.fake.partialNext();
    await h.run(unit, {} as never);
    expect((await result(r))?.state).toBe("partial");
    await r.tick(at(22));
    expect(r.queue).toHaveLength(1);
    const [m] = await told(r, "partly/s1");
    expect(m?.en).toMatch(/instagram.*story/i);
    expect(await told(r, "posted/s1")).toEqual([]);
    expect((await matter(r))?.why).toContain("partial");
  });
  it("with the answer lost on the last try is looked up once more",
    async () => {
      const { r, unit, h } = await queuedOne();
      r.fake.loseNext();
      expect(await h.run(unit, {} as never)).toMatchObject({ ok: false });
      await h.gaveUp!(unit, "network");
      expect((await result(r))?.state).toBe("posted");
    });
});
