// A silent seat is asked on one clock: 10 minutes, 1 hour, then every 6
// hours from the first silence. Days in which nothing ran are one asking,
// then the normal clock; and only silence is silence.
import { describe, expect, it, vi } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { quietDue, quieted, type Quiet } from "../src/search-quiet";
import { at, FORM, own, rig } from "./ads-kit";

const youtube = () => {
  const r = rig({ writes: ["youtube"], form: { ...FORM, platforms: [{
    platform: "youtube", adAccount: null }] } as never });
  r.st.linked = [own("youtube")];
  r.ports.capSeat = async () => ({ yes: true, words: "the cap is fine" });
  return r;
};

describe("the one clock of a silent seat", () => {
  it("asks once after a gap of days, then as the clock says", () => {
    const hour = (h: number) => new Date(Date.UTC(2026, 11, 1, 0, 0)
      + h * 3_600_000).toISOString();
    let q: Quiet = quieted(undefined, "s", hour(0));
    const asked: number[] = [];
    for (let h = 120; h <= 132; h += 1 / 6) {
      const now = hour(Math.round(h * 6) / 6);
      if (!quietDue(q, now, false)) continue;
      asked.push(Math.round(h));
      q = quieted(q, "s", now);
    }
    expect(asked).toEqual([120, 126, 132]);
    expect(q.tries).toBe(4);
  });
  it("a click cap is asked once after 5 days of no ticks", async () => {
    const r = youtube();
    const bid = vi.fn(async (): Promise<never> => {
      throw noAnswer("no answer came");
    });
    r.ports.bid = bid;
    await r.pay();
    await r.tick(at(1));
    const before = bid.mock.calls.length;
    for (let m = 0; m <= 50; m += 10) await r.tick(at(5 * 24 + m / 60));
    expect(bid.mock.calls.length - before).toBe(1);
    expect((await r.state()).failures).toEqual({});
  });
  it("a broken answer is a counted try, not a silence", async () => {
    const r = youtube();
    const bid = vi.fn(async (): Promise<never> => {
      throw new Error("the answer was not what was asked for");
    });
    r.ports.bid = bid;
    await r.pay();
    for (let h = 0; h <= 5 * 24; h += 1) await r.tick(at(h));
    expect(bid).toHaveBeenCalledTimes(2);
  });
});
