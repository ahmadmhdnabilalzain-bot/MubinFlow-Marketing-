// The composed pieces. The graphic post: our type step (business-kit
// setLine) sets the words on the bought walnut ground. The website: our
// own template renderer wears the bought room picture.
//   npx tsx scripts/showcase/letter.ts
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createCanvas, loadImage, type SKRSContext2D } from
  "@napi-rs/canvas";
import { setLine, type Item } from
  "../../../../packages/business-kit/src/typeset";
import { marketingTemplateRender } from
  "../../../../packages/page-templates/src/index";
import { chromium } from "../../tests/e2e/kit";

const ART = path.join(import.meta.dirname, "art");
const FACE = { latin: "inter-bold" };

function paint(ctx: SKRSContext2D, items: Item[]) {
  for (const { cmds, hex } of items) {
    ctx.beginPath();
    for (const c of cmds) {
      if (c.t === "M") ctx.moveTo(c.x, c.y);
      else if (c.t === "L") ctx.lineTo(c.x, c.y);
      else if (c.t === "Q") ctx.quadraticCurveTo(c.x1, c.y1, c.x, c.y);
      else if (c.t === "C") {
        ctx.bezierCurveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
      } else ctx.closePath();
    }
    ctx.fillStyle = hex;
    ctx.fill();
  }
}

const ground = await loadImage(readFileSync(path.join(ART, "ground.jpg")));
const { width: w, height: h } = ground;
const canvas = createCanvas(w, h);
const ctx = canvas.getContext("2d");
ctx.drawImage(ground, 0, 0);
const line = (text: string, size: number, y: number) => paint(ctx,
  setLine(FACE, text, size, "#F4EBDD", w * 0.09, y, "left", "ltr"));
line("Made by hand", w * 0.125, h * 0.2);
line("in Dubai.", w * 0.125, h * 0.2 + w * 0.14);
line("Loomwood Interiors", w * 0.045, h * 0.91);
writeFileSync(path.join(ART, "lettered.jpg"),
  await canvas.encode("jpeg", 90));

const room = readFileSync(path.join(ART, "room.jpg")).toString("base64");
const { html } = marketingTemplateRender("store-gift", {
  settings: { accent: "#7a4a2a" }, copy: {
    brand: "Loomwood Interiors", city: "Dubai",
    nav: ["Tables", "Chairs", "Workshop", "Visit"],
    eyebrow: "Furniture, Dubai", title: "Tables made for long dinners.",
    lead: "Walnut and oak furniture, shaped and finished by hand in "
      + "our Dubai workshop.",
    cta: "Visit the workshop", cta2: "See the tables", proof: "" } });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce",
    viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  // the template's own sample picture is swapped for the bought one
  await page.setContent(html.replace(/--art:url\([^)]*\)/,
    `--art:url(data:image/jpeg;base64,${room})`));
  // headline and picture stay centred, so a phone's 4:5 crop keeps both
  await page.addStyleTag({ content: ".mt-hero~*{display:none}"
    + ".mt-hero{display:grid;align-content:center;padding-block:0;"
    + "min-height:calc(100vh - 65px)}.mt-hero h1{max-width:12em}"
    + ".mt-hero .mt-lead{max-width:26em;margin-block:14px 20px}"
    + ".mt-hero .mt-wrap{gap:0}.mt-banner{aspect-ratio:auto;height:290px;"
    + "margin-top:26px;background-position:65% 62%}" });
  await page.screenshot({ path: path.join(ART, "site.jpg"),
    type: "jpeg", quality: 90 });
} finally {
  await browser.close();
}
