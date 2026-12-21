// Live proof: the loop check on the shader loop and the type proof clip.
import { writeFileSync } from "node:fs";
import { loopCheck } from "../../../../packages/video-tools/src";

const here = "lab/cap-map/video-b";
const files = ["shader-look.mp4", "type-proof.mp4"];
const reports = [];
for (const f of files) reports.push(await loopCheck(`${here}/${f}`));
writeFileSync(`${here}/cm-vb-loop-check/reports.json`,
  JSON.stringify(reports, null, 2) + "\n");
for (const r of reports) {
  console.log(`${r.file}: ${r.frames} frames at ${r.fps} fps`);
  console.log(`  seam step ${r.seamStep}, usual step ${r.usualStep}`);
  console.log(`  seam: ${r.seam.verdict}`);
  for (const x of r.seam.findings) console.log(`    ${x.detail}`);
  if (r.seam.reason) console.log(`    ${r.seam.reason}`);
  console.log(`  direction: ${r.direction.verdict}; in ` +
    `(${r.incoming.dx.toFixed(2)}, ${r.incoming.dy.toFixed(2)}) out ` +
    `(${r.outgoing.dx.toFixed(2)}, ${r.outgoing.dy.toFixed(2)})`);
  for (const x of r.direction.findings) console.log(`    ${x.detail}`);
}
