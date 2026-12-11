import { describe, expect, it } from "vitest";
import { buildTokens } from "../src";
import { makeGate } from "../src/gate";

describe("gate", () => {
  it("spaces requests to one host a second apart", async () => {
    let t = 0;
    const slept: number[] = [];
    const g = makeGate(1000, () => t, async (ms) => { slept.push(ms);
      t += ms; });
    await g.wait("a.test"); await g.wait("a.test"); await g.wait("a.test");
    await g.wait("b.test");
    expect(slept).toEqual([1000, 1000]);
  });
});

describe("tokens", () => {
  it("picks an 8 px base from the spacing it sees", () => {
    const t = buildTokens({ pageBg: "#ffffff", bg: { "#ffffff": 10 },
      text: { "#111111": 5 }, fonts: { headings: {}, body: {},
        buttons: {} }, radius: {}, space: { "8": 5, "16": 5, "24": 3 },
      buttons: [], links: [], logo: null, icons: [], share: "",
      themeColour: "" }, []);
    expect(t.spacing.base).toBe(8);
    expect(t.colour.accent).toBeNull();
  });
});
