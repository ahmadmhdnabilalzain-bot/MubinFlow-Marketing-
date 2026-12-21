// Live proof for cm-ss-variants: 12 variants of one UAE brief, laid by
// the real templates. Run: node --import tsx <this file>
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { marketingRenderSet, MARKETING_FAMILIES, marketingLaunch }
  from "../../../../packages/social-templates/src/index.ts";
import { variantsOf, labelRows }
  from "../../../../packages/social-chain/src/index.ts";

const out = new URL("./out/", import.meta.url).pathname;
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const brand = { name: "Majlis Tea House", handle: "@majlis.tea",
  colours: { ground: "#F6EBDD", ink: "#3A2417", accent: "#B4572B",
    accentInk: "#FFF6EA" } };
const fams = MARKETING_FAMILIES.filter((f) => f.sector === "hospitality")
  .slice(0, 2).map((f) => f.id);
const brief = { kind: "post", shape: "4:5", lang: "en", brand,
  proof: true,
  slides: [{ headline: "x", kicker: "Now open in Al Barsha",
    body: "Brass pots, fresh mint and dates. Come for one glass." }],
  axes: { hooks: ["Afternoon tea, the slow way", "One glass is enough",
    "Mint, dates and time"], ctas: ["Book a table", "Visit us"],
  pictures: [null], families: fams }, cap: 12 };
const r = variantsOf(brief);
const browser = await marketingLaunch();
const files = [];
const ids = (x) => x.variants.map((v) => v.id).join(" ");
const log = [`variants: ${r.variants.length}, dropped: ${r.dropped.length}`,
  `families: ${fams.join(", ")}`,
  `same ids on a second call: ${ids(r) === ids(variantsOf(brief))}`];
for (const v of r.variants) {
  const dir = `${out}${v.id}`;
  const res = await marketingRenderSet(v.plan, dir, { browser });
  files.push(`${dir}/slide-1.jpg`);
  log.push(`ok ${v.id} ${res[0].width}x${res[0].height}`
    + ` overflow=${res[0].overflow.length}`);
}
await browser.close();
fs.writeFileSync(`${out}labels.txt`, ["id | hook | cta | picture | family",
  ...labelRows(r.variants)].join("\n") + "\n");
execFileSync("montage", [...files, "-tile", "4x3", "-geometry", "270x338+6+6",
  "-background", "#ddd", `${out}contact-sheet.jpg`]);
fs.writeFileSync(`${out}run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));
