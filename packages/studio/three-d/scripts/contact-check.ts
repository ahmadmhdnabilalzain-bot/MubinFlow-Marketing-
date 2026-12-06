// Measures how much a floor darkens where a sphere rests on it, in
// Blender and in Three.js (without and with the contact shadow).
// Usage: tsx scripts/contact-check.ts [outDir]
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { blenderRenderer, contactCamera as cam, contactRatio, contactShot,
  luma, project, readFrame, threeRenderer, type ShotRenderer } from "../src";

const size = { width: 540, height: 960 };

function ratio(file: string): number {
  const f = readFrame(file);
  return contactRatio(luma(f), f.width, f.height, (p) =>
    project(p, cam.position, cam.lookAt, cam.fov, f.width / f.height));
}

async function main() {
  const out = process.argv[2] ?? mkdtempSync(path.join(tmpdir(), "cc-"));
  const textureDir = path.resolve("assets");
  const run = async (r: ShotRenderer, c: boolean, n: string) => {
    const res = await r.render(contactShot(c, size), { outDir:
      path.join(out, n), from: 1, to: 1, textureDir,
    samples: r === threeRenderer ? 48 : 128 });
    return ratio(res.files[0]!);
  };
  const b = await run(blenderRenderer, false, "blender");
  const t0 = await run(threeRenderer, false, "three-off");
  const t1 = await run(threeRenderer, true, "three-on");
  console.log(JSON.stringify({ blender: b, threeWithout: t0,
    threeWith: t1, out }, null, 1));
}
main();
