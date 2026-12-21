// Outlines two fictional UAE wordmarks with vector-kit (one Latin, one
// Arabic) so the metal paint has real logo SVGs to mask to.
import { writeFileSync } from "node:fs";
import { buildWordmark } from "../../../../packages/vector-kit/src/wordmark";

const dir = new URL("./", import.meta.url).pathname;
const jobs = [
  ["wordmark-en.svg", "noto-sans-bold", "MARSA"],
  ["wordmark-ar.svg", "noto-kufi-arabic-bold", "مرسى"],
] as const;
for (const [file, font, text] of jobs) {
  const r = await buildWordmark(font, text, "#000000");
  writeFileSync(dir + file, r.svg);
  console.log(file, r.svg.length, "bytes", Math.round(r.width), "x",
    Math.round(r.height));
}
