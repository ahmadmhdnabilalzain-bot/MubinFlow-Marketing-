// Proof run for the social-static cap map: what our code makes today.
// Run: node --import tsx lab/cap-map/social-static/prove.mjs
import fs from "node:fs";
import { marketingRenderSet, marketingFamiliesOf, MARKETING_SECTORS }
  from "../../../packages/social-templates/src/index.ts";

const out = new URL("./out/", import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });
const brand = { name: "Khaleej Bites", handle: "@khaleejbites.ae",
  colours: { ground: "#fbf4e8", ink: "#2a1b12", accent: "#c4541a" } };
const sets = [
  { kind: "post", shape: "1:1", lang: "en", family: "poster", slides: [
    { copy: { headline: "Fresh luqaimat, every Friday", kicker: "Dubai",
      cta: "Order today" } }] },
  { kind: "post", shape: "4:5", lang: "ar", family: "hearth", slides: [
    { copy: { headline: "لقيمات طازجة كل جمعة", kicker: "دبي",
      cta: "اطلب الآن" } }] },
  { kind: "carousel", shape: "4:5", lang: "en", family: "statement", slides: [
    { copy: { headline: "Three ways to serve dates" } },
    { copy: { headline: "With cardamom coffee", body: "A classic pairing." } },
    { copy: { headline: "Order for Ramadan", cta: "Message us" } }] },
  { kind: "story", shape: "9:16", lang: "en", family: "billboard", slides: [
    { copy: { headline: "Open late tonight" } },
    { copy: { headline: "Fresh from the oven", stat: "6 pm" } },
    { copy: { headline: "Walk in or order", cta: "Visit us" } }] },
];
const log = [];
for (const [i, s] of sets.entries()) {
  const dir = `${out}${i + 1}-${s.kind}-${s.lang}-${s.family}`;
  try {
    const r = await marketingRenderSet({ ...s, brand, proof: true }, dir,
      { ext: "png", allowSpill: true });
    log.push(`ok  ${s.kind} ${s.shape} ${s.lang} ${s.family}: `
      + r.map((x) => `${x.width}x${x.height}`).join(","));
  } catch (e) { log.push(`ERR ${s.kind} ${s.family}: ${e.message}`); }
}
try {
  await marketingRenderSet({ kind: "post", shape: "1.91:1", lang: "en",
    family: "poster", brand, slides: [{ copy: { headline: "x" } }] },
  `${out}ad-landscape`);
  log.push("ok  landscape ad rendered");
} catch (e) { log.push(`REFUSED landscape 1.91:1 ad: ${e.message}`); }
log.push(`families per sector: ${MARKETING_SECTORS.map((x) =>
  `${x}=${marketingFamiliesOf(x).length}`).join(" ")}`);
fs.writeFileSync(`${out}run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));
