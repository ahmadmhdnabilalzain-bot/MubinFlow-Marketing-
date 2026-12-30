// A film ad with no watcher's report is not signed: that ad waits under
// a plain held row and is not put to the client, and the rest of the
// order goes on to running. A report arriving later brings it in.
import { describe, expect, it } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { adActRefusal } from "../src/ads-act-gate";
import { adShown, moneyShown } from "../src/ads-mark";
import { preflightMaker } from "../src/ads-preflight";
import { adsPreviewOver } from "../src/ads-preview";
import { at, C, ORDER, own, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";

const HELD = "no yes is on record for watching films";
const clear = async () => ({ verdict: "clear" as const, why: "good",
  costMicros: 0 });
type State = { step: string; plan: { id: string; totalAed: number };
  held: Record<string, string[]>; built: object; launched: object;
  creatives: Record<string, { status: string; rounds: number;
    creative: { waiting?: string } }> };

function world() {
  const r = rig(), lift = { on: false, mute: false }, seen: string[] = [];
  const signer = { ...yesSigner,
    report: async () => lift.on
      ? { note: "REPORT", bytes: new Uint8Array([1]) } : { waits: HELD },
    read: () => async (q: { files?: readonly { note?: unknown }[] }) => {
      if (lift.mute) throw noAnswer("the reader gave no answer");
      seen.push(...(q.files ?? []).map((f) => String(f.note)));
      return clear(); } };
  const make = preflightMaker(r.e, async (_c, _o, plan) =>
    plan.platforms.map((x) => ({ id: `cr-${x.platform}`,
      platform: x.platform, text: { en: "Fresh bread", ar: "" },
      ...(x.platform === "tiktok"
        ? { media: { kind: "video" as const, file: "c/f.mp4" } } : {}) })),
  clear, signer, async () => undefined, () => START);
  r.ports.preview = { ...adsPreviewOver(r.e, make, () => START),
    acts: async () => r.st.acts };
  // the film's bytes are read: a yes covers what the page showed
  r.ports.mediaPrint = async () => "f".repeat(64);
  const state = async () => (await r.records.get<State>("ads-order",
    `${C}/${ORDER}`))!;
  const approve = async (id: string, hour: number) => {
    const c = (await state()).creatives[id]!;
    r.act({ kind: "approve-creative", creative: id, at: at(hour),
      shown: adShown(c as never) });
  };
  const toRunning = async () => {
    await r.pay(); r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    await approve("cr-meta", 1); await r.tick(at(1));
    r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
      totalAed: (await state()).plan.totalAed, at: at(2),
      // their yes covers the ads as the page showed them
      shown: moneyShown(Object.values((await state()).creatives) as never)! });
    await r.tick(at(2)); await r.tick(at(3));
  };
  const matter = () => r.records.get("senior-queue",
    `${C}/${ORDER}/ad-waits/cr-tiktok`);
  return { r, lift, seen, state, approve, toRunning, matter };
}

describe("a film ad with no report", () => {
  it("a silent signer spends no try: asked until it answers",
    async () => {
      const w = world();
      await w.toRunning();
      Object.assign(w.lift, { on: true, mute: true });
      // far more runs than a refused ad is tried
      for (let h = 4; h < 100; h += 1) await w.r.tick(at(h));
      expect((await w.state()).held["cr-tiktok"]?.[0])
        .toContain("no answer");
      expect(await w.matter()).toMatchObject({ kind: "ads-held" });
      w.lift.mute = false;
      for (let h = 100; h < 110; h += 1) await w.r.tick(at(h));
      const s = await w.state();
      expect(s.held["cr-tiktok"]).toBeUndefined();
      expect(s.creatives["cr-tiktok"]!.creative.waiting).toBeUndefined();
    });

  it("waits alone; the other ad runs and the order is running",
    async () => {
      const w = world();
      await w.toRunning();
      const s = await w.state();
      expect(s.held["cr-tiktok"]).toEqual([HELD]);
      expect(w.r.log).toContain("start:meta");
      expect(w.r.log).not.toContain("build:tiktok");
      expect(s.step).toBe("running");
      // held on our side: the team has it, named
      expect(await w.matter()).toMatchObject({ status: "open",
        reasons: [`the tiktok ad waits: ${HELD}`] });
      expect(w.seen.join()).not.toContain("REPORT");
      const mail = (await w.r.msgs()).map((m) => m.en).join();
      expect(mail).not.toContain("TikTok: ");
      expect(mail).toContain("except your TikTok ad, which we are still");
      expect(await adActRefusal(w.r.records as never, C, ORDER, {
        kind: "approve-creative", creative: "cr-tiktok",
        shown: adShown(s.creatives["cr-tiktok"] as never) }))
        .toBe("unsigned");
    });
  it("is signed, shown and started once its report is there",
    async () => {
      const w = world();
      await w.toRunning();
      w.lift.on = true;
      await w.r.tick(at(4));
      let s = await w.state();
      expect(s.creatives["cr-tiktok"]!.creative.waiting).toBeUndefined();
      expect(s.held["cr-tiktok"]).toBeUndefined();
      expect(await w.matter()).toMatchObject({ status: "cleared" });
      expect(s.step).toBe("running");
      expect(w.seen.join()).toContain("REPORT");
      expect(w.r.log).not.toContain("build:tiktok");
      const then = async () => (await w.r.msgs()).map((m) => m.en).join();
      expect(await then()).toContain("We have now checked your TikTok ad");
      expect(await then()).not.toContain("Your TikTok ad has now started");
      await w.approve("cr-tiktok", 5);
      await w.r.tick(at(5)); await w.r.tick(at(6));
      s = await w.state();
      expect(w.r.log).toContain("start:tiktok");
      expect(w.r.log.filter((l) => l === "start:meta")).toHaveLength(1);
      expect(s.step).toBe("running");
      expect(await then()).toContain("Your TikTok ad has now started");
      expect((await w.r.msgs()).filter((m) =>
        m.en.startsWith("Your campaigns have started"))).toHaveLength(1);
    });
});
