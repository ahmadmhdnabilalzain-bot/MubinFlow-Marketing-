// A preflight reader that gives no answer on an ad's first reading is no
// failed try: the ads job asks again on its clock for as long as the
// order is open, one row stands, and the order goes on by itself once the
// reader answers. What did answer is not bought again.
import { describe, expect, it } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { GATE, preflightMaker, type PanelRead }
  from "../src/ads-preflight";
import { adsPreviewOver } from "../src/ads-preview";
import { at, C, own, rig } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";

async function run(back: number, after: number,
  mute: (question: string) => boolean = () => true) {
  const r = rig();
  let now = at(0), down = true, asked = 0, made = 0;
  const read: PanelRead = async (q) => {
    asked += 1;
    if (down && mute(q.question)) throw noAnswer("the reader gave no answer");
    return { verdict: "clear", why: "plain", costMicros: 1 };
  };
  const shows = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
    async (_c, _o, plan) => { made += 1;
      return plan.platforms.map(({ platform }) => ({ platform,
        id: `cr-${platform}`,
        text: { en: "Fresh bread.", ar: "خبز طازج" } })); },
    read, yesSigner, async () => undefined, () => now), () => now);
  r.ports.preview.show = shows.show;
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  const open = async () => {
    const got = await r.e.host.ports.store.list(C, "alarm",
      (x) => !x.closedAt && !x.answer);
    return got.ok ? got.records.map((x) => x.record.subject) : ["unread"];
  };
  const tick = async (h: number) => { now = at(h); await r.tick(now); };
  for (let h = 0; h <= back * 24; h++) await tick(h);
  const during = { rows: await open(), asked, made };
  down = false;
  for (let h = back * 24 + 1; h <= back * 24 + after; h++) await tick(h);
  return { during, rows: await open(), link: (await r.state()).link,
    failures: (await r.state()).failures, made };
}

describe("a silent ad reader", () => {
  it.each([10, 30])("down %i days: asked on the clock, then goes on",
    async (days) => {
      const t = await run(days, 12);
      expect(t.during.rows).toHaveLength(1);
      // four reads an asking: at once, 10 min, 1 h, 6 h, then every 6 h
      expect(t.during.asked).toBeGreaterThan((days * 4 - 2) * 4);
      expect(t.during.asked).toBeLessThan((days * 4 + 6) * 4);
      expect(t.during.made).toBe(1);
      expect(t.made).toBe(1);
      expect(t.link).toBeDefined();
      expect(t.failures).toEqual({});
      expect(t.rows).toEqual([]);
    });

  it("a read that answered is kept, not bought again", async () => {
    let bought = 0;
    const t = await run(3, 12, (question) => {
      if (question !== GATE.question) bought += 1;
      return question === GATE.question;
    });
    // two ads with the same words are one reading: three questions once
    expect(bought).toBe(3);
    expect(t.link).toBeDefined();
    expect(t.rows).toEqual([]);
  });
});
