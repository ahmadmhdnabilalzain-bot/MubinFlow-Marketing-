// The people we invent and generate are adults: the packages keep the
// one rule of tools/lib/people-age.mjs. Providers are scripted.
import { describe, expect, it } from "vitest";
import { planFalOp } from "../src/fal-run";
import { readScript } from "../src/storyboard-script";
import { falQueue, request, rig, sheet, CLIENT } from "./kit";

const CK = { check: { notes: [], sections: [] } };
const op = (prompt: string) => planFalOp("nano_banana_3", "generate",
  { prompt }, CK) as { ok?: boolean; message?: string };

describe("a request for a generated child", () => {
  it.each(["A child eating a date cake", "طفل يبتسم في المخبز",
    "A 12-year-old at the counter"])("is refused: %s", (prompt) => {
    expect(op(prompt)).toMatchObject({ ok: false,
      message: expect.stringContaining("adults only") });
  });

  it("is refused on a request sheet, with nothing sent", async () => {
    const q = falQueue("image");
    const r = await rig({ http: q.http });
    const ref = await sheet(r, { kind: "image",
      prompt: "A schoolgirl holding a cupcake in soft light" });
    const got: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(got).toMatchObject({ ok: false });
    expect(got.message).toContain("adults only");
    expect(q.seen).toHaveLength(0);
  });

  it("is refused as a character of a script", () => {
    for (const who of ["Omar (8)", "Lina: a little girl at the stall"]) {
      const got = readScript(`Character: ${who}\nINT. SHOP - DAY\nHello.`);
      expect(got).toMatchObject({ ok: false,
        message: expect.stringContaining("adults only") });
    }
  });

  it("leaves honest work alone", () => {
    for (const prompt of ["A baker in their thirties at a counter",
      "A baby blue apron on a hook", "An empty counter, no children"]) {
      expect(op(prompt).message ?? "").not.toContain("adults only");
    }
    expect(readScript("Character: Sara (34): a baker\nINT. SHOP - DAY\n"
      + "Sara opens the door.").ok).toBe(true);
  });
});
