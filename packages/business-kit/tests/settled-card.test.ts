// The card rules of org/settled/design.json: 6 mm inside the trim, type
// 6.5 pt Latin and 7.5 pt Arabic at least, a QR of 14 mm at most.
import { describe, expect, it } from "vitest";
import { viewOf } from "../src/gate";
import { printCheck } from "../src/file-checks";
import { template } from "../src/idml/index";
import { cardFace, printPdf } from "../src/print";
import { mm, rect } from "../src/page";
import { encode } from "../src/qr";
import { identity, sheet } from "./fixtures";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");

const refusal = async (pc: ReturnType<typeof cardFace>) =>
  (await printCheck("c", pc, printPdf(pc, "c").rgb, false)).detail
    .join(" ");

const shrunk = (pc: ReturnType<typeof cardFace>, sizePt: number) => ({
  ...pc, rec: { ...pc.rec!, lines: pc.rec!.lines.map((l) =>
    ({ ...l, sizePt })) } });

describe("card rules as settled", () => {
  it("refuses ink 5.5 mm inside the trim", async () => {
    const pc = cardFace(identity, en, 0);
    const near = { ...pc, art: [...pc.art,
      rect(mm(5.5), mm(20), 20, 8, "#000000")] };
    expect(await refusal(near)).toMatch(/6 mm safe margin/);
  });
  it("holds the type floor by the card's language", async () => {
    expect(await refusal(shrunk(cardFace(identity, en, 0), 6)))
      .toMatch(/type under 6.5 pt/);
    expect(await refusal(shrunk(cardFace(identity, ar, 0), 7)))
      .toMatch(/type under 7.5 pt/);
    for (const v of [en, ar]) {
      const pc = cardFace(identity, v, 0);
      const out = printPdf(pc, "c").rgb;
      expect((await printCheck("c", pc, out, false)).ok).toBe(true);
    }
  });
  it("refuses a QR over 14 mm", async () => {
    const pc = cardFace(identity, en, 0,
      { qr: encode("https://kuthban.example"), qrSideMm: 16 });
    expect(await refusal(pc)).toMatch(/QR over 14 mm/);
  });
  it("lays the editable card inside the same rules", () => {
    for (const id of ["card-band", "card-type"] as const) {
      const t = template(id, "ar", "Kuthban Naskh");
      expect(t.safe).toBe(6);
      const small = t.styles.find((s) => s.name === "Small")!;
      expect(small.size).toBeGreaterThanOrEqual(7.5);
      for (const f of t.pages.flatMap((p) => p.frames)) {
        if (f.kind === "text") expect(f.y).toBeGreaterThanOrEqual(6);
      }
    }
  });
});
