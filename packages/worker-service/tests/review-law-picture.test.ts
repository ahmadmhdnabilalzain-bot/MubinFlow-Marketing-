// The words written over a static picture are read for the law like a
// caption, before the client sees the picture.
import { describe, expect, it } from "vitest";
import type { AdLawAsk, AdLawVerdict } from "../src";
import { lawOfPiece } from "../src/social-law";
import { plain } from "../src/social-order-make";
import { C } from "./ads-kit";
import { piece } from "./social-order-kit";

const WORDS = ["We cure every back pain", "نعالج كل آلام الظهر"];
const drawn = (onPicture?: string[]) => ({ ...piece("p1"),
  design: { family: "poster" }, ...(onPicture ? { onPicture } : {}) });
const ctx = (asked: AdLawAsk[], regulated = true,
  verdict: AdLawVerdict = { verdict: "fine" }) => ({ client: C, regulated,
  p: { law: { read: async (q: AdLawAsk) => { asked.push(q);
    return verdict; } } } }) as never;

describe("the law read of a static picture", () => {
  it("gets the words written over it", async () => {
    const asked: AdLawAsk[] = [];
    await lawOfPiece(ctx(asked), drawn(WORDS));
    expect(asked[0]!.words).toEqual(expect.arrayContaining(WORDS));
  });

  it("refuses the post when they are not allowed", async () => {
    const no: AdLawVerdict = { verdict: "not-allowed", why: "a cure",
      page: "p", line: 1, quote: "q" };
    expect((await lawOfPiece(ctx([], true, no), drawn(WORDS))).ok)
      .toBe(false);
  });

  it("is refused, unread, when a design has no words", async () => {
    const asked: AdLawAsk[] = [];
    expect((await lawOfPiece(ctx(asked), drawn())).ok).toBe(false);
    expect(asked).toEqual([]);
  });

  it("sends a claim on the picture alone to the reader", async () => {
    const asked: AdLawAsk[] = [];
    await lawOfPiece(ctx(asked, false),
      drawn(["Guaranteed results, fully compliant"]));
    expect(asked).toHaveLength(1);
  });

  it("keeps the words with the piece", () => {
    const p = { ...drawn(WORDS), status: "held", revised: 0 };
    expect(plain(p as never).onPicture).toEqual(WORDS);
  });
});
