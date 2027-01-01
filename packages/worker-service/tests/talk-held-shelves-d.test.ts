// The ads shelf through the real door: the answer is taken up at the next
// pass and the reader is asked again.
import { describe, expect, it } from "vitest";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import { adsPreviewOver } from "../src/ads-preview";
import { ADS_TALKS, type AdsTalks } from "../src/ads-talk";
import { answerAlarm } from "../src";
import { C, ORDER, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";
import { passClock } from "./pass-clock-kit";

const PLAN = { id: `${ORDER}-plan1`, monthlyAed: 3001, totalAed: 3000,
  startDate: "2026-12-02", platforms: [{ platform: "meta" as const,
    adAccountId: "meta-1", dailyAed: 50, days: 30, totalAed: 1500 }] };

function door() {
  const r = rig();
  let mute = true, versions = 0;
  const read: PanelRead = async (q) => {
    const stop = q.question === GATE.question && q.material.includes("best");
    return { verdict: stop ? "stop" : "clear", costMicros: 1,
      why: stop ? "not passed" : mute ? "" : "plain" };
  };
  const clock = passClock(START);
  const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
    async () => [{ id: "cr-meta", platform: "meta" as const, text: { ar: "",
      en: versions++ ? "Fresh bread in Dubai." : "The best bread." } }],
    read, yesSigner, async () => undefined, clock.now), clock.now);
  preview.show = clock.pass(preview.show.bind(preview));
  const store = (r.e as never as { host: { ports: { store: never } } })
    .host.ports.store;
  const talk = async () => (await r.records.get<AdsTalks>(ADS_TALKS,
    `${C}/${ORDER}/${PLAN.id}`))!.talks[0]!;
  return { preview, clock, talk, store: store as never as {
    list(c: string, k: string): Promise<{ ok: boolean; records:
      { record: { subject: string } }[] }> },
  speak: () => { mute = false; } };
}

describe("a held ads talk", () => {
  it("is released by the answer and confirmed on the next pass",
    async () => {
      const d = door();
      // one asking a pass: three of them to the hold
      for (let n = 0; n < 3; n += 1) {
        await expect(d.preview.show(C, ORDER, PLAN)).rejects.toThrow("held");
      }
      const l = await d.store.list(C, "alarm");
      const { subject } = l.records[0]!.record;
      // one row, under the talk's own name
      expect(l.records.map((x) => x.record.subject))
        .toEqual([`talk ${(await d.talk()).id}`]);
      const deps = { store: d.store, now: async () => d.clock.now() } as never;
      expect(await answerAlarm(deps, C, "talk-held", subject,
        { kind: "action", words: "The reader is back; read it again." }))
        .toBe(true);
      d.speak();
      await d.preview.show(C, ORDER, PLAN);
      expect((await d.talk()).state).toBe("confirmed");
    });
});
