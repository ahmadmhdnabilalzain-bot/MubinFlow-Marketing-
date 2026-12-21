// Live proof for cm-ss-overlay (T16): four posts, English and Arabic,
// each a finished slide with drawn layers laid over it. Run:
// node --import tsx lab/cap-map/social-static/cm-ss-overlay/prove.mjs
import fs from "node:fs";
import { marketingLaunch, marketingOverlaySlide, marketingRenderSlide }
  from "../../../../packages/social-templates/src/index.ts";
import { measureSlide } from
  "../../../../packages/social-templates/src/overlay-set.ts";

const out = new URL("./out/", import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });
const brand = { name: "Khaleej Bites", handle: "@khaleejbites.ae",
  colours: { ground: "#fbf4e8", ink: "#2a1b12", accent: "#c4541a" } };

/** A stand-in for a photograph, drawn in code (no picture was bought). */
async function standIn(b, file, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;width:${w}px;height:${h}px;`
    + `background:radial-gradient(60% 50% at 50% 56%,#e9b06a,#a8541f 55%,`
    + `#3b1f10);overflow:hidden"><div style="position:absolute;left:18%;`
    + `top:38%;width:64%;height:34%;border-radius:50%;background:#f4e4cc;`
    + `box-shadow:0 40px 80px #0006"></div>${[0, 1, 2, 3, 4, 5].map((i) =>
      `<i style="position:absolute;left:${28 + i * 8}%;top:${48 + (i % 2)
      * 6}%;width:9%;height:6%;border-radius:50%;background:#6b3a1a"></i>`)
      .join("")}</body>`);
  await p.screenshot({ path: file });
  await p.close();
}

const posts = [
  { id: "1-en-hearth", lang: "en", shape: "4:5", family: "hearth",
    copy: { headline: "Fresh luqaimat, every Friday", kicker: "Dubai",
      cta: "Order today" },
    items: [{ layer: "scribble", anchor: "headline-below" },
      { layer: "sparkle", anchor: "top-end" }] },
  { id: "2-ar-hearth", lang: "ar", shape: "4:5", family: "hearth",
    copy: { headline: "لقيمات طازجة كل جمعة", kicker: "دبي",
      cta: "اطلب الآن" },
    items: [{ layer: "arrow", anchor: "headline-start" },
      { layer: "burst", anchor: "bottom-end" }] },
  { id: "3-en-poster", lang: "en", shape: "1:1", family: "poster",
    copy: { headline: "Dates and cardamom coffee", kicker: "Al Barsha",
      cta: "Message us" },
    items: [{ layer: "tape", anchor: "top-start" },
      { layer: "circle", anchor: "middle-end", size: 0.8 }] },
  { id: "4-ar-poster", lang: "ar", shape: "1:1", family: "poster",
    copy: { headline: "تمر وقهوة بالهيل", kicker: "البرشاء",
      cta: "راسلنا" },
    items: [{ layer: "arrow", anchor: "headline-end" },
      { layer: "sparkle", anchor: "bottom-start" },
      { layer: "tape", anchor: "top-end" }] },
];

const b = await marketingLaunch();
const log = [];
// a real photograph (the hero picture pictures.mjs made, bought through
// the plan-gated path) when it is there; else the drawn stand-in
const real = new URL("../out/pictures/people.png", import.meta.url)
  .pathname;
const useReal = fs.existsSync(real);
if (useReal) fs.copyFileSync(real, `${out}stand-in.png`);
else await standIn(b, `${out}stand-in.png`, 1080, 1350);
console.log(useReal ? "photo: real picture" : "photo: stand-in");
for (const p of posts) {
  const inp = { role: "post", shape: p.shape, lang: p.lang, brand,
    family: p.family, proof: true, copy: p.copy, photo: `${out}stand-in.png`,
    index: 1, total: 1 };
  const base = `${out}${p.id}-base.png`, file = `${out}${p.id}.png`;
  const r0 = await marketingRenderSlide(inp, base, b);
  const m = await measureSlide(inp, b);
  const r = await marketingOverlaySlide(inp, base, file, p.items, b);
  const pg = await b.newPage();
  const diff = await pg.evaluate(async ([a, c, q]) => {
    const px = async (u) => { const i = new Image(); i.src = u;
      await i.decode(); const cv = document.createElement("canvas");
      cv.width = i.width; cv.height = i.height;
      const x = cv.getContext("2d"); x.drawImage(i, 0, 0);
      return x.getImageData(0, 0, i.width, i.height).data; };
    const [A, C] = [await px(a), await px(c)];
    const W = A.length / 4 / q.rows; let inH = 0, all = 0;
    for (let k = 0; k < A.length; k++) {
      if (A[k] === C[k]) continue;
      all++;
      const i = (k / 4) | 0, x = i % W, y = (i / W) | 0;
      if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) inH++;
    }
    return { inH, all };
  }, [`data:image/png;base64,${fs.readFileSync(base).toString("base64")}`,
    `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`,
    { ...m.headline, rows: r.height }]);
  await pg.close();
  log.push(`${p.id}: ${p.lang} ${p.shape} ${p.family} ${r.width}x${r.height}`
    + ` (base ${r0.width}x${r0.height}) headline box `
    + `${Math.round(m.headline.x)},${Math.round(m.headline.y)} `
    + `${Math.round(m.headline.w)}x${Math.round(m.headline.h)}; `
    + `pixels changed inside it: ${diff.inH}; elsewhere: ${diff.all}`);
  for (const q of r.placed) {
    log.push(`  ${q.layer} asked ${q.anchor} used ${q.at}${q.moved ? " "
      + "(moved)" : ""} at ${Math.round(q.rect.x)},${Math.round(q.rect.y)} `
      + `${q.rect.w}x${q.rect.h}`);
  }
}
await b.close();
fs.writeFileSync(`${out}run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));
