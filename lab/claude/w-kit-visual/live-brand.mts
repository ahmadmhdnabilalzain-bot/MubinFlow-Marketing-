// Live run, brand kit (LEDGER 4kg): the real kit builder, a made-up tea
// house, the real pictures made through the metered route today.
//   cd packages/brand-kit && npx tsx ../../lab/claude/w-kit-visual/live-brand.mts <out>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildKitFull, readJpg, parseIdentity, writeKit } from "../../../packages/brand-kit/src";
import { drawnOptions } from "../../../packages/brand-kit/src/letterforms";
import { guideHtml } from "../../../packages/brand-kit/src/guide";
import { layout, lockupNames } from "../../../packages/brand-kit/src/lockups";
import { sidra } from "../../../packages/brand-kit/tests/brands";
import { encodePng, renderLayers } from "../../../packages/brand-kit/src";
import { parsePath, bbox } from "../../../packages/brand-kit/src/geometry";

const out = process.argv[2] ?? "/tmp/live-brand";
mkdirSync(out, { recursive: true });
const pics = new URL("./pictures/", import.meta.url).pathname;
const photo = readFileSync(pics + "tea-wide.jpg");
const uri = (f: string) => "data:image/jpeg;base64," + readFileSync(pics + f).toString("base64");

const story = { line: "Loose-leaf tea, made slowly, served with dates.",
  body: "Sidra is a made-up tea house used to test this guide. The mark is a " +
    "ring and a leaf: the cup seen from above and what is in it.",
  values: ["Patience", "Warmth", "Craft"],
  imagery: ["Window light, never flash", "Close crops of hands and leaves",
    "Cream and green first, gold as the accent"] };
const id = parseIdentity({ ...sidra, story });

const t0 = Date.now();
const kit = await buildKitFull(id, { photo: readJpg(photo), profile: null });
writeKit(kit, out + "/kit");
console.log("kit files", kit.files.length, "ms", Date.now() - t0,
  "checks failing", kit.checks.filter((c) => !c.ok).length);
console.log("photo covers", kit.files.filter((f) => f.path.endsWith("-photo.jpg")).length);
const lks = lockupNames(id).map((n) => layout(id, n));
writeFileSync(out + "/guide-photos.html", guideHtml(id, lks,
  ["tea-square.jpg", "tea-detail.jpg", "tea-wide.jpg"].map(uri)));

// the drawn letterform options, on one sheet
const opts = drawnOptions("Sidra", "green");
const rowH = 150, W = 900, layers: any[] = [];
opts.forEach((o, i) => {
  const cm = parsePath(o.line.d), b = bbox(cm), k = 80 / (o.line.baseline - o.line.capTop);
  const mv = (x: number, y: number): [number, number] => [(x - b.x0) * k + 40, (y - o.line.capTop) * k + i * rowH + 35];
  layers.push({ hex: "#1F4D3A", cmds: cm.map((c: any) => c.t === "Z" ? c :
    c.t === "M" || c.t === "L" ? { ...c, ...Object.fromEntries([["x", mv(c.x, c.y)[0]], ["y", mv(c.x, c.y)[1]]]) } :
    c.t === "Q" ? { ...c, x1: mv(c.x1, c.y1)[0], y1: mv(c.x1, c.y1)[1], x: mv(c.x, c.y)[0], y: mv(c.x, c.y)[1] } :
    { ...c, x1: mv(c.x1, c.y1)[0], y1: mv(c.x1, c.y1)[1], x2: mv(c.x2, c.y2)[0], y2: mv(c.x2, c.y2)[1], x: mv(c.x, c.y)[0], y: mv(c.x, c.y)[1] }) });
});
writeFileSync(out + "/letterform-options.png", encodePng(renderLayers(layers, W, rows(), W, rows(), "#F7F1E3")));
function rows() { return opts.length * rowH; }
console.log("done");
