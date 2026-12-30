// A click-cap seat that gives no answer is no try on the work: asked
// again on the clock (10 min, 1 h, 6 h, then every 6 h), and the first
// answer sets the cap and the order goes on, nobody acting. An answer
// that cannot be used stays a person's after the tries. Stand-ins only.
import { describe, expect, it, vi } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { at, FORM, own, rig } from "./ads-kit";

const youtube = () => {
  const r = rig({ writes: ["youtube"], form: { ...FORM, platforms: [{
    platform: "youtube", adAccount: null }] } as never });
  r.st.linked = [own("youtube")];
  r.ports.capSeat = async () => ({ yes: true, words: "the cap is fine" });
  return r;
};

describe("a silent click-cap seat", () => {
  it("is asked on the clock for 5 days, then answers", async () => {
    const r = youtube();
    let back = false;
    const bid = vi.fn(async () => {
      if (!back) throw noAnswer("no answer");
      return { aed: 3, why: "the usual cost of a click here" };
    });
    r.ports.bid = bid;
    await r.pay();
    for (let h = 0; h <= 5 * 24; h++) await r.tick(at(h));
    // 10 min, 1 h, 6 h and then every 6 h: never once an hour
    expect(bid.mock.calls.length).toBeGreaterThan(10);
    expect(bid.mock.calls.length).toBeLessThan(30);
    back = true;
    for (let h = 5 * 24 + 1; h <= 6 * 24; h++) await r.tick(at(h));
    const s = await r.state();
    expect(s.plan?.platforms[0]?.bid?.aed).toBe(3);
    expect(s.step).not.toBe("plan");
  });
  it("an answer that cannot be used is asked twice, no more", async () => {
    const r = youtube();
    const bid = vi.fn(async () => ({ aed: 0, why: "" }));
    r.ports.bid = bid;
    await r.pay();
    for (let h = 0; h <= 5 * 24; h += 6) await r.tick(at(h));
    expect(bid).toHaveBeenCalledTimes(2);
  });
});
