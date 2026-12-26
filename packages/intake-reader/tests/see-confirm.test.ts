// The reader tells the see which replies it can read, and whose file the
// question is about: a store of answers files only those, by client.
import { describe, expect, it } from "vitest";
import { seePages } from "../src/session";

const limits = { maxSeconds: 5, maxFileSeconds: 30, pagesPerQuestion: 4,
  maxCostMicros: 1000 } as never;
const page = { n: 1, text: "", see: { kind: "image" } } as never;
const asked = async () => {
  let got: any;
  await seePages(async (r) => {
    got = r;
    return { text: "no idea", model: "m", costMicros: 1 };
  }, [page], "other", "demo", limits);
  return got;
};

describe("a picture page's question", () => {
  it("names the client and takes only a reply it can read", async () => {
    const q = await asked();
    expect(q.client).toBe("demo");
    expect(q.takes({ text: JSON.stringify({ pages: [{ page: 1,
      lines: ["a"] }], fields: [] }) })).toBe(true);
    expect(q.takes({ text: "no idea" })).toBe(false);
  });
});
