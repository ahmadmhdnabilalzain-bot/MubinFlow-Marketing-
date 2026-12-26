// The reader files an answer only once it could read it: it says so to
// the see that gave it.
import { describe, expect, it } from "vitest";
import { seePages } from "../src/session";

const limits = { maxSeconds: 5, maxFileSeconds: 30, pagesPerQuestion: 4,
  maxCostMicros: 1000 } as never;
const page = { n: 1, text: "", see: { kind: "image" } } as never;
const seen = async (text: string) => {
  let told = 0;
  await seePages(async () => ({ text, model: "m", costMicros: 1,
    confirm: () => { told += 1; } }), [page], "other", limits);
  return told;
};

describe("a picture page's answer", () => {
  it("is confirmed once where it can be read", async () => {
    expect(await seen(JSON.stringify({ pages: [{ page: 1,
      lines: ["a"] }], fields: [] }))).toBe(1);
  });
  it("is not confirmed where it cannot", async () => {
    expect(await seen("no idea")).toBe(0);
  });
});
