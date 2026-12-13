import { describe, expect, it } from "vitest";
import { trendScreen, type TrendText } from "../../src/marketing/trend-screen";
import { trendRead, type TrendReader } from "../../src/marketing/trend-read";

const say = (clear: boolean, why = "fine"): TrendReader =>
  async () => ({ clear, why });
const risky: TrendText[] = [{ source: "caption", text: "Allah is great" },
  { source: "tag", text: "coffee time" }];

describe("the blind reader for a stopped trend", () => {
  it("does not read what the screen let through", async () => {
    const t = [{ source: "tag", text: "coffee time" }];
    const r = await trendRead(trendScreen(t), t, say(false));
    expect(r.go).toBe(true);
    expect(r.readings).toEqual([]);
  });
  it("goes only when the reader clears every stopped text", async () => {
    const s = trendScreen(risky);
    expect(s.stop).toBe(true);
    const ok = await trendRead(s, risky, say(true));
    expect(ok.go).toBe(true);
    expect(ok.readings.map((x) => x.source)).toEqual(["caption"]);
    const no = await trendRead(s, risky, say(false, "mocks faith"));
    expect(no.go).toBe(false);
    expect(no.say).toMatch(/mocks faith/);
  });
  it("reads a text in a language the screen cannot", async () => {
    const t: TrendText[] = [{ source: "lyrics", text: "gaana", lang: "hi" }];
    const s = trendScreen(t);
    let gates: string[] = ["x"];
    const r = await trendRead(s, t, async (_x, g) => {
      gates = g; return { clear: true, why: "ok" };
    });
    expect(gates).toEqual([]);
    expect(r.go).toBe(true);
  });
  it("a throw or nothing read is a stop", async () => {
    const s = trendScreen(risky);
    const r = await trendRead(s, risky, async () => { throw new Error("x"); });
    expect(r.go).toBe(false);
    expect((await trendRead(s, [], say(true))).go).toBe(false);
  });
});
