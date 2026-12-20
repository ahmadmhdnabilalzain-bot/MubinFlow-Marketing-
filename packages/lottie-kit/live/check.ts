// Reads the played frames back and reports facts: size, alpha coverage
// per frame, and a contact sheet. No judgement of looks is made here.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { createCanvas, loadImage }
  from "../../vector-kit/node_modules/@napi-rs/canvas";

const DIR = join(import.meta.dirname, "..", "..", "..", "lab", "cap-map",
  "video-b", "cm-vb-lottie-out");

type Cov = [number, number, number, number];

async function coverage(file: string): Promise<Cov> {
  const img = await loadImage(readFileSync(file));
  const c = createCanvas(img.width, img.height);
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, img.width, img.height).data;
  let on = 0, ink = 0;
  for (let k = 3; k < d.length; k += 4) {
    if (d[k]! > 8) on++;
    if (d[k]! > 200 && d[k - 3]! < 60) ink++;
  }
  return [img.width, img.height, on, ink];
}

for (const name of ["loader", "tick", "word"]) {
  const dir = join(DIR, "frames", name);
  const files = readdirSync(dir).sort();
  const cov: number[] = [], ink: number[] = [], seen = new Set<string>();
  let size = "";
  for (const f of files) {
    const [w, h, on, dark] = await coverage(join(dir, f));
    size = `${w}x${h}`; cov.push(on); ink.push(dark);
    seen.add(createHash("sha1").update(readFileSync(join(dir, f)))
      .digest("hex"));
  }
  console.log(`${name}: ${files.length} PNG ${size}; opaque px min `
    + `${Math.min(...cov)} max ${Math.max(...cov)} last ${cov.at(-1)}; `
    + `dark px min ${Math.min(...ink)} max ${Math.max(...ink)}; `
    + `${seen.size} distinct frames`);
  const sheet = createCanvas(10 * 80, Math.ceil(files.length / 10) * 80);
  const sx = sheet.getContext("2d");
  sx.fillStyle = "#f4f1ea"; sx.fillRect(0, 0, sheet.width, sheet.height);
  for (const [n, f] of files.entries()) {
    const img = await loadImage(readFileSync(join(dir, f)));
    const k = Math.min(80 / img.width, 80 / img.height);
    sx.drawImage(img, (n % 10) * 80, Math.floor(n / 10) * 80,
      img.width * k, img.height * k);
  }
  writeFileSync(join(DIR, `${name}-sheet.png`), sheet.toBuffer("image/png"));
}
