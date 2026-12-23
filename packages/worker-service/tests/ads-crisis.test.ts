// rv-ads-crisis: a spike in negative comments pauses new spend, holds
// every automatic reply and tells the client what the crisis playbook
// now does; only the client's own signed-in act lifts it, silence never
// does. The ad doors are recorded stand-ins (4uo); nothing is real.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { spikeBaseline } from "@payroll/engine/marketing";
import type { SpikeBaseline } from "@payroll/engine/marketing";
import {
  adsCrisisJobs, CRISIS, crisisReplyGate, crisisSpendGate, guardReplies,
  guardSpend, PLAYBOOK, recordedNegative, type CrisisLift, type CrisisState,
} from "../src/ads-crisis";
import type { AdsInbound, AdsPlatform } from "../src/ads-ports";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

const PLAN = `${ORDER}-plan1`, KEY = `${C}/${ORDER}`;
const BASE = spikeBaseline([4, 5, 6, 5, 4, 6, 5, 5, 4, 6, 5, 5], 0.1);

/** A paid order, linked, approved, built paused and started. */
async function crisis() {
  const r = rig({ form: { ...FORM, platforms: [
    { platform: "meta", adAccount: null },
    { platform: "tiktok", adAccount: null }] } });
  const t = { inbox: [] as AdsInbound[], lifts: [] as CrisisLift[],
    baseline: BASE as SpikeBaseline | undefined, fail: new Set<AdsPlatform>(),
    deaf: false };
  const calls: string[] = [];
  r.ports.run.pause = async (_c, _o, x) => {
    if (t.fail.has(x)) throw new Error("the platform did not answer");
    calls.push(`pause:${x}`);
  };
  r.ports.replies.inbox = async (_c, _o, x, since) => {
    if (t.deaf) throw new Error("the inbox did not answer");
    return t.inbox.filter((m) => m.platform === x && m.at >= since);
  };
  for (const x of ["meta", "tiktok"] as const) {
    r.ports.writers[x]!.start = async () => { calls.push(`start:${x}`); };
  }
  await r.pay();
  r.st.linked = ["meta", "tiktok"].map((x) => own(x as AdsPlatform));
  await r.tick(START);
  for (const x of ["meta", "tiktok"]) r.act({ kind: "approve-creative",
    creative: `cr-${x}` });
  await r.tick(at(1));
  const s = (await r.records.get<{ plan: { totalAed: number } }>(
    "ads-order", KEY))!;
  r.act({ kind: "approve-money", plan: PLAN, totalAed: s.plan.totalAed,
    at: at(3) });
  await r.tick(at(4));
  calls.length = 0;
  const deps = { baseline: async () => t.baseline,
    lifts: async () => t.lifts, negative: recordedNegative };
  const watch = (when: string) => adsCrisisJobs(r.e, r.ports, deps, C, when);
  const state = () => r.records.get<CrisisState>(CRISIS, KEY);
  const open = async () => (await state())!.alarms.filter((a) =>
    a.clearedAt === undefined);
  return { ...r, t, calls, watch, state, open };
}
type Crisis = Awaited<ReturnType<typeof crisis>>;

const say = (id: string, text: string, when: string,
  platform: AdsPlatform = "meta"): AdsInbound => ({ id, platform,
  kind: "comment", from: `u${id}`, text, at: when });
/** `n` comments in the hour before `h` hours after the start. */
const storm = (n: number, h: number, text = "terrible, the worst",
  tag = "s"): AdsInbound[] => Array.from({ length: n }, (_, i) =>
  say(`${tag}${h}-${i}`, text, at(h - 0.9 + (i / n) * 0.8)));
const ALERT = (r: Crisis) => r.msgs().then((m) => m.filter((x) =>
  x.en.includes("Comments on")));

describe("a spike in negative comments", () => {
  it("pauses spend, holds replies and tells the client", async () => {
    const r = await crisis();
    r.t.inbox = storm(40, 30);
    r.t.inbox.push(say("ar1", "خدمة سيئة جدا، أسوأ تجربة", at(29.9)));
    const ran = await r.watch(at(30));
    expect(ran).toEqual([{ job: `ads-crisis:${ORDER}`, slot: at(30),
      state: "waiting-client" }]);
    expect(r.calls).toEqual(["pause:meta", "pause:tiktok"]);
    expect((await r.open()).map((a) => [a.subject, a.level]))
      .toEqual([["meta", 2]]);
    const [m] = await ALERT(r);
    expect(m!.en).toContain("Facebook and Instagram");
    expect(m!.en).toContain("no automatic reply");
    expect(m!.ar).toContain("لا يخرج أي رد تلقائي");
    expect(await ALERT(r)).toHaveLength(1);
  });

  it("holds the replies and the start behind the alarm", async () => {
    const r = await crisis();
    expect((await crisisReplyGate(r.records, C, ORDER)).ok).toBe(true);
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    const gate = await crisisReplyGate(r.records, C, ORDER);
    expect(gate.ok).toBe(false);
    expect((await crisisSpendGate(r.records, C, ORDER)).ok).toBe(false);
    let sent = 0;
    const port = guardReplies({ ...r.ports.replies,
      send: async () => { sent++; return { ok: true }; } }, r.records);
    const to = say("q1", "Hello", at(30));
    expect(await port.send(C, ORDER, to, "Thank you")).toEqual({
      ok: false, why: "refused" });
    expect((await port.draft(C, ORDER, to)).hold).toBe("crisis");
    expect(sent).toBe(0);
    const spend = guardSpend(async () => ({ ok: true }), r.records);
    expect((await spend(C, ORDER, "launch")).ok).toBe(false);
  });

  it("alerts with the pool's crisis playbook, in its steps", async () => {
    const r = await crisis();
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    const book = readFileSync(new URL(`../../../${PLAYBOOK}`,
      import.meta.url), "utf8");
    expect(book).toContain("Safe-stop your own automatic replies");
    expect(book).toContain("Never hide criticism by keyword");
    expect(book).toContain("a person has\n   released it");
    const [m] = await ALERT(r);
    for (const w of ["one calm voice", "never hidden", "saved with its times",
      "Nothing restarts by itself", "Silence never restarts"]) {
      expect(m!.en).toContain(w);
    }
    const log = (await r.state())!.log.map((l) => l.what);
    expect(log.some((l) => l.includes(PLAYBOOK))).toBe(true);
    expect(log.some((l) => l.startsWith("paused meta"))).toBe(true);
  });

  it("is raised once, and a worse reading raises its level", async () => {
    const r = await crisis();
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    await r.watch(at(30.2));
    expect(await ALERT(r)).toHaveLength(1);
    expect(r.calls).toEqual(["pause:meta", "pause:tiktok"]);
    expect((await r.open())[0]!.level).toBe(2);
    // six hours of it, not one: the same alarm goes to level 3
    for (let h = 31; h <= 36; h++) r.t.inbox.push(...storm(40, h));
    await r.watch(at(36));
    expect((await r.open()).map((a) => a.level)).toEqual([3]);
    expect(await ALERT(r)).toHaveLength(2);
    expect(r.calls).toEqual(["pause:meta", "pause:tiktok"]);
  });
});

describe("a claim of harm needs no volume", () => {
  it("one food-poisoning comment in Arabic raises an alarm", async () => {
    const r = await crisis();
    r.t.inbox = [say("c1", "حصل لي تسمم غذائي من هذا المنتج", at(20.5))];
    expect((await r.watch(at(21)))[0]!.state).toBe("waiting-client");
    expect((await r.open())[0]!.level).toBe(2);
    expect(r.calls).toEqual(["pause:meta", "pause:tiktok"]);
  });

  it("a government word sends the client to speak to us first", async () => {
    const r = await crisis();
    r.t.inbox = storm(40, 21, "the ministry should ban this ad");
    await r.watch(at(21));
    const [m] = await ALERT(r);
    expect(m!.en).toContain("speak to us before anything is said");
  });

  it("with no baseline held, volume alone cannot trip it", async () => {
    const r = await crisis();
    r.t.baseline = undefined;
    r.t.inbox = storm(60, 30, "nice bread");
    expect((await r.watch(at(30)))[0]!.state).toBe("done");
    r.t.inbox.push(say("sc", "this is a scam, never again", at(30.5)));
    expect((await r.watch(at(31)))[0]!.state).toBe("waiting-client");
  });

  it("an ordinary quiet day raises nothing", async () => {
    const r = await crisis();
    r.t.inbox = storm(5, 30, "lovely, thank you");
    expect((await r.watch(at(30)))[0]!.state).toBe("done");
    expect(r.calls).toEqual([]);
    expect(await ALERT(r)).toHaveLength(0);
  });
});

describe("the client lifts it, silence never does", () => {
  it("stays held and paused through a month of quiet", async () => {
    const r = await crisis();
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    r.t.inbox = [];
    for (const h of [48, 24 * 7, 24 * 30]) await r.watch(at(h));
    expect((await r.open())).toHaveLength(1);
    expect((await crisisReplyGate(r.records, C, ORDER)).ok).toBe(false);
    expect(r.calls.filter((l) => l.startsWith("start"))).toEqual([]);
  });

  it("another sign-in or an earlier act lifts nothing", async () => {
    const r = await crisis();
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    const key = (await r.open())[0]!.key;
    r.t.lifts = [
      { id: "l1", at: at(31), by: "Omar", signedInAs: "other-client",
        alarm: key },
      { id: "l2", at: at(10), by: "Sara", signedInAs: C, alarm: key }];
    await r.watch(at(32));
    expect(await r.open()).toHaveLength(1);
    expect(r.calls.filter((l) => l.startsWith("start"))).toEqual([]);
  });

  it("the client's own lift starts the ads again within the money",
    async () => {
      const r = await crisis();
      r.t.inbox = storm(40, 30);
      await r.watch(at(30));
      const key = (await r.open())[0]!.key;
      r.t.lifts = [{ id: "l1", at: at(31), by: "Sara", signedInAs: C,
        alarm: key }];
      const ran = await r.watch(at(32));
      expect(ran[0]!.state).toBe("done");
      expect(r.calls).toEqual(["pause:meta", "pause:tiktok", "start:meta",
        "start:tiktok"]);
      expect((await crisisReplyGate(r.records, C, ORDER)).ok).toBe(true);
      expect((await crisisSpendGate(r.records, C, ORDER)).ok).toBe(true);
      expect((await r.msgs()).some((m) => m.en.includes(
        "you lifted the hold"))).toBe(true);
      await r.watch(at(33));
      expect(r.calls.filter((l) => l.startsWith("start"))).toHaveLength(2);
    });

  it("old comments are not read again, new ones raise a new alarm",
    async () => {
      const r = await crisis();
      r.t.inbox = storm(40, 30);
      await r.watch(at(30));
      const key = (await r.open())[0]!.key;
      r.t.lifts = [{ id: "l1", at: at(31), by: "Sara", signedInAs: C,
        alarm: key }];
      await r.watch(at(31.5));
      expect(await r.open()).toHaveLength(0);
      r.t.inbox.push(...storm(40, 36, "terrible, the worst", "n"));
      await r.watch(at(36));
      expect(await r.open()).toHaveLength(1);
      expect(r.calls.filter((l) => l === "pause:meta")).toHaveLength(2);
    });
});

describe("what it never does", () => {
  it("leaves a campaign the daily run paused as it is", async () => {
    const r = await crisis();
    await r.records.put("ads-run", KEY, { paused: { meta: { why: "total" } } });
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    expect(r.calls).toEqual(["pause:tiktok"]);
    const lift = { id: "l1", at: at(31), by: "Sara", signedInAs: C,
      alarm: (await r.open())[0]!.key };
    r.t.lifts = [lift];
    await r.watch(at(32));
    expect(r.calls).toEqual(["pause:tiktok", "start:tiktok"]);
  });

  it("retries a pause that failed, and says so", async () => {
    const r = await crisis();
    r.t.fail.add("tiktok");
    r.t.inbox = storm(40, 30);
    await r.watch(at(30));
    expect(r.calls).toEqual(["pause:meta"]);
    const mail = await r.msgs();
    expect(mail.some((m) => m.en.includes("could not pause"))).toBe(true);
    r.t.fail.clear();
    await r.watch(at(30.5));
    expect(r.calls).toEqual(["pause:meta", "pause:tiktok"]);
  });

  it("changes nothing when the inbox cannot be read", async () => {
    const r = await crisis();
    r.t.deaf = true;
    expect((await r.watch(at(30)))[0]!.state).toBe("retrying");
    expect(r.calls).toEqual([]);
    expect((await r.state())!.held[0]).toContain("did not answer");
  });

  it("does not watch an order that was never paid or is closed",
    async () => {
      const r = rig();
      const deps = { baseline: async () => undefined,
        lifts: async () => [] };
      expect(await adsCrisisJobs(r.e, r.ports, deps, C, at(1))).toEqual([]);
      await r.pay();
      await r.records.put("ads-order-config", KEY, { paid: true,
        paidAt: START, closed: true });
      expect(await adsCrisisJobs(r.e, r.ports, deps, C, at(2))).toEqual([]);
    });

  it("is a stand-in sentiment test, in both languages", () => {
    expect(recordedNegative("this is Terrible")).toBe(true);
    expect(recordedNegative("خدمة سيئة")).toBe(true);
    expect(recordedNegative("lovely bread")).toBe(false);
  });
});
