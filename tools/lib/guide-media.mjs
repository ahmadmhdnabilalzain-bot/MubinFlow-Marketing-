// Chromium work for the domain guides (LEDGER 4ne): cover our details on
// the screens we captured, draw the red boxes, and print a guide page
// to PDF. Uses the Playwright Chromium that is already installed.
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const sha = (b) => createHash("sha256").update(b).digest("hex")
  .slice(0, 24);
const read = (f) => `data:image/png;base64,${
  fs.readFileSync(f).toString("base64")}`;

/** Runs in the page: draws covers (and a crop) or marks on a picture. */
async function draw(a) {
  const img = new Image();
  await new Promise((ok) => { img.onload = ok; img.src = a.src; });
  const S = a.scale;
  const c = document.createElement("canvas");
  c.width = img.width * S; c.height = img.height * S;
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(img, 0, 0, c.width, c.height);
  for (const v of a.covers) {
    const [bx, by, bw, bh] = v.box.map((n) => n * S);
    x.fillStyle = v.fill; x.fillRect(bx, by, bw, bh);
    if (!v.text) continue;
    x.fillStyle = v.color ?? "#1d1d1f"; x.textBaseline = "middle";
    x.font = `${v.bold ? "700 " : ""}${v.size * S}px system-ui, sans-serif`;
    x.textAlign = v.align === "center" ? "center" : "left";
    x.fillText(v.text, v.align === "center" ? bx + bw / 2 : bx + 2 * S,
      by + bh / 2);
  }
  x.strokeStyle = "#e11d2e"; x.lineWidth = 3;
  for (const [mx, my, mw, mh] of a.marks) {
    x.strokeRect(mx * S, my * S, mw * S, mh * S);
  }
  return c.toDataURL("image/png");
}

async function withBrowser(fn) {
  const b = await chromium.launch();
  try { return await fn(await b.newPage()); } finally { await b.close(); }
}
const run = (page, a) => page.evaluate(`(${draw.toString()})(${
  JSON.stringify(a)})`);
const save = (f, uri) => fs.writeFileSync(f,
  Buffer.from(uri.split(",")[1], "base64"));

/** Covers from the originals, then one picture per mark, then the
 * manifest that fixes every file's hash to its mask entry. */
export async function maskScreens({ from, spec, out }) {
  const scale = spec.scale;
  fs.mkdirSync(out, { recursive: true });
  const manifest = {};
  await withBrowser(async (page) => {
    for (const [id, s] of Object.entries(spec.screens)) {
      const base = path.join(out, `${id}.png`);
      if (from) {
        save(base, await run(page, { src: read(path.join(from,
          `${id}.png`)), scale, covers: s.covers, marks: [] }));
      }
      const files = { [`${id}.png`]: sha(fs.readFileSync(base)) };
      for (const [m, box] of Object.entries(s.marks)) {
        const f = `${id}--${m}.png`;
        save(path.join(out, f), await run(page, { src: read(base),
          scale: 1, covers: [], marks: [box.map((n) => n * scale)] }));
        files[f] = sha(fs.readFileSync(path.join(out, f)));
      }
      manifest[id] = { spec: sha(JSON.stringify(s)), files };
    }
  });
  fs.writeFileSync(path.join(out, "manifest.json"),
    `${JSON.stringify(manifest, null, 1)}\n`);
  return Object.keys(manifest);
}

/** Prints one html page to a PDF file with Chromium. */
export async function printPdf(html, file) {
  await withBrowser(async (page) => {
    await page.setContent(html, { waitUntil: "load" });
    await page.pdf({ path: file, format: "A4", printBackground: true,
      margin: { top: "16mm", bottom: "16mm", left: "14mm",
        right: "14mm" } });
  });
}
