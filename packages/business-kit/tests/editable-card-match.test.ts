// The editable card is the printed card (LEDGER 4hy): every element of
// the print card's own HTML, laid out by the print engine, is compared
// with the IDML frame by frame: place, size, colour and text.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { buildBusinessKit } from "../src/kit";
import { pxOfMm } from "../src/takumi";
import { readZip } from "../src/zip";
import { identity, rawSheet } from "./fixtures";
import { type Seen, idmlPages, printPage } from "./card-reading";

const printed: string[] = vi.hoisted(() => []);
vi.mock("../src/takumi", async (load) => {
  const real = await load<typeof import("../src/takumi")>();
  return { ...real, htmlToPdf: (...a: Parameters<typeof real.htmlToPdf>) => {
    printed.push(a[0]);
    return real.htmlToPdf(...a);
  } };
});

const asked: string[] = vi.hoisted(() => []);
vi.mock("../src/card-faces", async (load) => {
  const real = await load<typeof import("../src/card-faces")>();
  return { ...real,
    htmlEditFaces: (...a: Parameters<typeof real.htmlEditFaces>) => {
      asked.push("html");
      return real.htmlEditFaces(...a);
    },
    classicEditFaces: (...a: Parameters<typeof real.classicEditFaces>) => {
      asked.push("classic");
      return real.classicEditFaces(...a);
    } };
});

const CARD = `width:${pxOfMm(90)}px`;
// outlines then type: a page holds its outlines first, and the card's QR
// sits clear of the type, so the order between the two paints nothing
const byKind = (l: Seen[]) => [...l.filter((s) => s.kind === "shape"),
  ...l.filter((s) => s.kind === "text")];
const near = (got: number[], want: number[]) =>
  got.every((v, i) => Math.abs(v - want[i]!) < 0.2);

// each face in each language: English in front, then Arabic in front
for (const [front, faces] of [["en", "English front, Arabic back"],
  ["ar", "Arabic front, English back"]] as const) {
  describe(`the editable card is the printed card: ${faces}`, () => {
    let print: Seen[][] = [], idml: Seen[][] = [];
    beforeAll(async () => {
      printed.length = 0;
      const kit = await buildBusinessKit({ identity, sheet: rawSheet,
        front });
      const file = kit.files.find(
        (f) => f.path === "print/card-editable.idml")!;
      idml = idmlPages(readZip(file.bytes));
      const cards = printed.filter((h) => h.includes(CARD));
      print = await Promise.all(cards.map((h) => printPage(identity, h)));
    }, 180_000);

    it("has one page for each printed face", () => {
      expect(print.length).toBe(2);
      expect(idml.length).toBe(print.length);
    });

    for (const [n, side] of [[0, "front"], [1, "back"]] as const) {
      it(`matches the ${side} element by element`, () => {
        const want = byKind(print[n]!), got = byKind(idml[n]!);
        const what = (s: Seen) => `${s.kind} ${s.colour} ${s.text ?? ""}`;
        expect(got.map(what)).toEqual(want.map(what));
        want.forEach((w, i) => {
          const g = got[i]!;
          expect(near(g.box, w.box), `${what(w)}: ${g.box} != ${w.box}`)
            .toBe(true);
          expect([g.sizePt, g.font, g.align, g.rtl])
            .toEqual([w.sizePt, w.font, w.align, w.rtl]);
        });
      });
    }
  });
}

describe("the editable card follows the writer that made the kit", () => {
  for (const writer of ["html", "classic"] as const) {
    it(`${writer} kit, ${writer} card`, async () => {
      asked.length = 0;
      await buildBusinessKit({ identity, sheet: rawSheet, writer });
      expect(asked).toEqual([writer]);
    }, 180_000);
  }
});
