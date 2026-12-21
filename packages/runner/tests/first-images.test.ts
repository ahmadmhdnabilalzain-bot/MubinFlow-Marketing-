// A seat that judges a visual is shown its pixels (fix-seat-sees): the
// first message carries the pictures as image blocks after its text.
import { describe, expect, it } from "vitest";
import { promptOf } from "../src/sdk-session";
import type { SessionRequest } from "../src/types";

const PNG = new URL("../../../tools/fixtures/seat-eye.png",
  import.meta.url).pathname;
const req = (extra: Partial<SessionRequest>) => ({ system: "S",
  first: "Judge this post.", model: "m", tools: [], native: [],
  limits: { maxTurns: 1, maxSeconds: 1, maxCostMicros: 1 },
  signal: new AbortController().signal,
  dispatch: async () => ({ text: "", images: [] }), emit: () => {},
  ...extra }) as SessionRequest;

describe("the first message of a seat", () => {
  it("is plain text when there is nothing to see", () => {
    expect(promptOf(req({}))).toBe("Judge this post.");
  });
  it("carries each picture as an image block after the text", async () => {
    const p = promptOf(req({ firstImages: [{ path: PNG,
      mediaType: "image/png" }] }));
    expect(typeof p).not.toBe("string");
    const all: any[] = [];
    for await (const x of p as AsyncIterable<any>) all.push(x);
    const [m] = all;
    const kinds = m.message.content.map((b: any) => b.type);
    expect(kinds).toEqual(["text", "text", "image"]);
    expect(m.message.content[2].source.data.length).toBeGreaterThan(50);
    expect(m.message.content[0].text).toBe("Judge this post.");
  });
});
