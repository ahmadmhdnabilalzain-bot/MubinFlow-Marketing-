// Pictures of lane shader-a's looks as they are used: behind a headline,
// English left and Arabic right, wide, tablet and phone.
//   npx tsx live/shader-a-sheet.ts <out.jpg> [from] [to]
// REAL=1 draws each at 1440, 768 and 390 px wide, then shrinks to fit.
import { writeFileSync } from "node:fs";
import { openLooks } from "./looks-bundle";
import { ROWS_A, SPECS_A } from "../src/looks/shader-a";

const [out, from = "0", to = "999"] = process.argv.slice(2);
const rows = ROWS_A.slice(Number(from), Number(to));
type Size = [w: number, h: number];
const real = process.env["REAL"] === "1";
const SIZES: Size[] = real ? [[1440, 810], [768, 900], [390, 760]]
  : [[480, 270], [320, 270], [150, 270]];
const SHOWN: Size[] = real ? [[480, 270], [230, 270], [139, 270]] : SIZES;
const { browser, page, frame } = await openLooks();
const uri = async (i: number, w: number, h: number, t: number,
  over: object) => `data:image/jpeg;base64,${(await frame(rows[i]!, over,
  t, w, h, "image/jpeg")).toString("base64")}`;
const cell = (src: string, w: number, h: number, cls: string,
  head: string) => `<figure class="${cls}" style="width:${w}px;`
  + `height:${h}px"><img src="${src}" width="${w}" height="${h}">`
  + (head ? `<h1>${head}</h1>` : "") + "</figure>";
let html = "";
for (let i = 0; i < rows.length; i++) {
  const t = SPECS_A[Number(from) + i]!.still ?? 2;
  const words = ["Your headline sits here", "العنوان هنا",
    "Headline here"];
  let cells = "";
  for (const [j, cls] of ["l", "r", "p"].entries()) {
    const [w, h] = SIZES[j]!, [sw, sh] = SHOWN[j]!;
    const src = await uri(i, w, h, j === 1 ? t + 2.7 : t,
      j === 1 ? { textSide: "right" } : {});
    cells += cell(src, sw, sh, cls, words[j]!);
  }
  html += `<section><b>${rows[i]!.id}</b><div>${cells}</div></section>`;
}
await page.setViewportSize({ width: 980, height: 600 });
await page.setContent(`<style>body{margin:0;background:#222;width:980px;
font:13px sans-serif;color:#eee}section div{display:flex;gap:6px}
figure{margin:0;position:relative}h1{position:absolute;margin:0;
font-size:26px;line-height:1.1;color:#f4f6f8;width:44%}
.l h1{left:20px;top:90px}.r h1{right:14px;top:90px;direction:rtl}
.p h1{left:10px;top:20px;width:80%;font-size:17px}</style>${html}`);
writeFileSync(out!, await page.screenshot({ fullPage: true, type: "jpeg",
  quality: 72 }));
await browser.close();
