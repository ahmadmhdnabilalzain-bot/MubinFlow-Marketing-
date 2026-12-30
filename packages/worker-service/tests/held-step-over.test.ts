// One piece at a time waits for the client's word on a post they were
// shown, never for one held on our side: 40 days on the order's own tick,
// the real seams, a designer that fails.
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { gulfDay } from "../src/social-calendar";
import type { PieceState } from "../src/social-order-types";
import { made } from "./design-road-kit";
import { act, rig, stub } from "./social-order-kit";

const C = "demo-bakery";
const STEP = 6;

/** Runs the order 40 days. `fails` says which posts' design fails on a
 * day; a shown post is approved `slow` days after it was shown; on day
 * `goOn` our team answers each held post's row with "go on". */
async function run(fails: (id: string, day: number) => boolean,
  o: { slow?: number; goOn?: number } = {}) {
  let day = 0;
  const { seams } = await made((id) => fails(id, day));
  const s = stub({}, { oneByOne: true, count: 3, perPeriod: { static: 3 } });
  // the folder of o1 is the maker's client's: it was made first for "c"
  s.ports.makeNext = async (_c, ...a) => seams.makeNext("c", ...a);
  s.ports.remake = async (_c, ...a) => seams.remake("c", ...a);
  const r = rig(s);
  const seen: Record<string, { at: number; day: string; on: string }> = {};
  let most = 0, asked = false;
  for (let h = 0; h < 24 * 40; h += STEP) {
    day = Math.floor(h / 24);
    await r.tick();
    const pieces: PieceState[] = (await r.state()).pieces;
    if (o.goOn !== undefined && day >= o.goOn && !asked) {
      asked = true;
      for (const p of pieces.filter((x) => x.talkHeld)) {
        expect(await marketingAnswerAlarm((r.e as any).host.ports.store, C,
          "talk-held", p.talkHeld![0]!.alarm, r.now(), "account-manager",
          { kind: "action", words: "Make it again.", goOn: true } as never))
          .toEqual({ ok: true });
      }
    }
    const waiting = pieces.filter((p) => p.status === "waiting");
    most = Math.max(most, waiting.length);
    for (const p of waiting) {
      const got = seen[p.id] ??= { at: h, day: p.day,
        on: gulfDay(p.shownAt!) };
      if (h - got.at >= (o.slow ?? 0) * 24) {
        act(s, { piece: p.id, kind: "approve" });
      }
    }
    r.hours(STEP);
  }
  const rec = await r.state();
  const msgs = await r.msgs();
  return { rec, seen, most, msgs,
    status: rec.pieces.map((p: PieceState) => `${p.id} ${p.status}`),
    delays: msgs.filter((m) => m.kind === "delay") };
}

const always = (...ids: string[]) => (id: string) => ids.includes(id);

describe("a post held on our side is stepped over", () => {
  it("the first for ever: the others are shown, one at a time", async () => {
    const t = await run(always("p1"), { slow: 5 });
    expect(t.status).toEqual(["p1 held", "p2 approved", "p3 approved"]);
    expect(t.most).toBe(1);
    expect(t.rec.pieces[0].talkHeld).toHaveLength(1);
    expect(t.delays).toHaveLength(1);
    expect(t.msgs.map((m) => m.en).join(" ")).not.toContain("shortly");
  }, 200_000);

  it("all three: each is made, held with its own row and told", async () => {
    const t = await run(always("p1", "p2", "p3"));
    expect(t.status).toEqual(["p1 held", "p2 held", "p3 held"]);
    expect(t.rec.pieces.map((p: PieceState) => p.talkHeld?.length))
      .toEqual([1, 1, 1]);
    // one delay line a day for the order: the others add no second one
    expect(t.delays).toHaveLength(1);
    expect(t.most).toBe(0);
  }, 200_000);

  it("released on day 12 while another waits: it takes the next turn, "
    + "with a day still ahead", async () => {
    const t = await run((id, day) => id === "p1" && day < 12,
      { slow: 9, goOn: 12 });
    expect(t.status).toEqual(["p1 approved", "p2 approved", "p3 approved"]);
    expect(t.most).toBe(1);
    expect(t.seen.p1!.at).toBeGreaterThan(t.seen.p2!.at);
    expect(t.seen.p1!.day >= t.seen.p1!.on).toBe(true);
    expect(t.rec.delivered).toBe(true);
  }, 200_000);
});
