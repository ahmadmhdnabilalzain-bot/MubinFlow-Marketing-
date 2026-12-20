// The live run: one look reacting to appear, scroll in view, while
// scrolling, hover, mouse move, a stage timeline, breakpoints and a
// pointer-scrubbed frame sequence in headless Chromium with a real
// mouse, wheel and resize; then a touch screen and the reduced-motion
// setting. Frames go to lab/cap-map, the proof to docs/verification.
// No model, picture or voice call: spend is nil.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle, launch, visit } from "./bundle";
import { kit } from "./kit";
import { appear, hover, mouseMove, scrollInView, whileScrolling }
  from "./desktop";
import { breakpoints, scrub, stages } from "./desktop2";
import { reduced, touch } from "./other";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-scene-events");
mkdirSync(out, { recursive: true });

const k = kit(out);
k.say("cap-scene-events: live proof (T34)");
k.say(`run ${new Date().toISOString()}`);
k.say("Tool: packages/scene-events (mountEvents, createHub), headless "
  + "Chromium, a real mouse, wheel, resize, touch screen.");
k.say("Spend: USD 0 (no model, picture or voice call).");
k.say("Frames: lab/cap-map/web-a/cap-scene-events/");

const js = await bundle();
const br = await launch();
const { ctx, page } = await visit(br, js, { width: 1000, height: 700 });
await appear(k, page);
await scrollInView(k, page);
await whileScrolling(k, page);
await hover(k, page);
await mouseMove(k, page);
await stages(k, page);
await breakpoints(k, page);
await scrub(k, page);
await ctx.close();
await touch(k, br, js);
await reduced(k, br, js);
await br.close();
k.say(`\n${k.failed === 0 ? "ALL CHECKS PASSED" : `${k.failed} FAILED`}`);
writeFileSync(path.join(root, "docs/verification/cap-scene-events.txt"),
  k.lines.join("\n") + "\n");
process.exit(k.failed === 0 ? 0 : 1);
