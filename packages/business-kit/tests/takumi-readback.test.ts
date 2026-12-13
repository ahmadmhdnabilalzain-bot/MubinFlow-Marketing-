// The Arabic Takumi sets is read back by arabic-check: shaping rules
// on the text and OCR read-back on a rendering of the justified lines.
import { describe, expect, it } from "vitest";
import { hasOcrData, runCheck } from "@payroll/marketing-arabic-check";
import { identity } from "./fixtures";
import { tokensOf } from "../src/design";
import { justifyParagraph, TATWEEL } from "../src/kashida";
import { fontsFor, htmlToPng } from "../src/takumi";
import { width } from "../src/typeset";

const TEXT = "نبني ونجهّز المنازل والمحلات والمكاتب في الإمارات من أول " +
  "رسم حتى التسليم ونلتزم بالمواعيد والمواصفات المتفق عليها";
const SIZE = 32, COL = 560;

async function drawn(): Promise<{ png: Buffer; bars: number }> {
  const t = tokensOf(identity);
  const fits = justifyParagraph(TEXT, COL - 1,
    (s) => width(t.body, s, SIZE));
  const lines = fits.map((f) => `<div style="white-space:nowrap">` +
    `${f.text}</div>`).join("");
  const html = `<div dir="rtl" lang="ar" style="display:flex;` +
    `flex-direction:column;align-items:flex-end;width:${COL + 40}px;` +
    `padding:20px;background:#fff;color:#000;font-size:${SIZE}px;` +
    `line-height:1.6">${lines}</div>`;
  const h = Math.ceil(fits.length * SIZE * 1.6 + 40);
  const png = await htmlToPng(html, fontsFor(t.body), COL + 40, h);
  return { png, bars: fits.reduce((a, f) => a + f.bars, 0) };
}

describe("arabic-check reads the Takumi Arabic back", () => {
  it("passes the shaping rules on the justified text", async () => {
    const t = tokensOf(identity);
    const { png, bars } = await drawn();
    expect(png.length).toBeGreaterThan(1000);
    expect(bars).toBeGreaterThan(0);
    const fits = justifyParagraph(TEXT, COL - 1,
      (s) => width(t.body, s, SIZE));
    const { result } = await runCheck({
      text: fits.map((f) => f.text).join(" ").replaceAll(TATWEEL, ""),
      font: t.body.arabic! });
    expect(result.findings.filter((f) => f.level === "error"))
      .toEqual([]);
  }, 120000);
  it.skipIf(!hasOcrData())("reads the rendered lines back", async () => {
    const { png } = await drawn();
    const { result } = await runCheck({ png, pngSize: SIZE,
      expected: TEXT });
    expect(result.verdict).not.toBe("failed");
    const best = Math.max(...result.readBack.map((r) => r.ratio ?? 0));
    expect(best).toBeGreaterThanOrEqual(0.9);
  }, 120000);
});
