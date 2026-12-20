// Nano Banana 3 (fal) upgrade of the three.js renders, through the repo's
// metered path. Run from a checkout of the main branch with deps
// installed:  KEEN=/path/to/checkout node --import tsx stills/nb3.mjs 1
// Reads img/nb3-N.jpg (the last result) as the composition reference, writes
// img/nb3-N.png. English prompt, no text, no faces. Cost is printed.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const KEEN = process.env.KEEN;
const { makeImage } = await import(
  pathToFileURL(path.join(KEEN, "tools/lib/preview-image.mjs")).href
);
const here = path.dirname(new URL(import.meta.url).pathname);
const MOOD = [
  "warm sand-coloured seamless backdrop, soft morning window light",
  "near-black matte backdrop, one warm amber rim light behind",
  "deep green backdrop, pale marble plinth, calm diffused light",
  "terracotta backdrop, warm lantern-like glow, honey stone plinth",
  "pale blue-grey backdrop, white plaster plinth, cool even light",
];
const n = Number(process.argv[2]);
const ref = fs.readFileSync(path.join(here, "..", "img", `nb3-${n}.jpg`));
const prompt =
  "Photorealistic luxury product photograph of the same glass " +
  "perfume bottle with a brushed metal cap, on a stone plinth, in the same " +
  "composition as the reference. " +
  MOOD[n - 1] +
  ". Shot on a medium " +
  "format camera, 85 mm lens, shallow depth of field, real glass " +
  "refraction and reflections, fine material grain, one light direction, " +
  "natural colour grade. No text, no labels, no logos, no people, no " +
  "hands, no faces, nothing else in the frame.";
const got = await makeImage(
  { prompt, refs: [{ label: `still-${n}`, bytes: ref }] },
  {},
);
fs.writeFileSync(path.join(here, "..", "img", `nb3-${n}.png`), got.png);
console.log("nb3", n, "cost USD", got.costUsd);
