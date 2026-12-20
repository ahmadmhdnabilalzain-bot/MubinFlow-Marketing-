// Live run: writes the loader, the success tick and an Arabic word that
// writes itself on, into lab/cap-map/video-b/cm-vb-lottie-out/.
// The word uses vector-kit's real outline (Noto Kufi Arabic, OFL-1.1).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { animation, fill, group, move, still, stroke, toJson, trim,
  validate, weight, loader, successTick, outlineShape } from "../src";
import type { Lottie } from "../src";
import { outlineText } from "../../vector-kit/src";

const OUT = join(import.meta.dirname, "..", "..", "..", "lab", "cap-map",
  "video-b", "cm-vb-lottie-out");

function save(name: string, f: Lottie): void {
  const bad = validate(f);
  writeFileSync(join(OUT, `${name}.json`), toJson(f));
  console.log(`${name}: ${weight(f)} bytes, ${f.fr} fps, ${f.op} frames,`
    + ` ${bad.length ? bad.join("; ") : "validates"}`);
  if (bad.length) process.exitCode = 1;
}

async function word(): Promise<Lottie> {
  const o = await outlineText("noto-kufi-arabic-bold", "تم الدفع", 96);
  const [h, w] = [160, 400];
  const tx = (w - o.width) / 2;
  const base = h / 2 + o.ascent / 2;
  const shape = outlineShape("word", o, "#0B5D4F");
  const inner = (shape as { it: unknown[] }).it as never[];
  const parts = inner.slice(0, -2);
  const ink = group("ink", [...parts, trim("write", {
    end: move([{ t: 0, v: 0, ease: "easeInOut" }, { t: 36, v: 100 }]) }),
    stroke("line", "#0B5D4F", { width: 2.5 })], { p: still([tx, base]) });
  const solid = group("solid", [...parts, fill("fill", "#0B5D4F")], {
    p: still([tx, base]),
    o: move([{ t: 30, v: 0, ease: "easeOut" }, { t: 48, v: 100 }]) });
  return animation({ name: "Paid, written on", width: w, height: h, fps: 30,
    frames: 60 }, [{ name: "solid", shapes: [solid] },
    { name: "ink", shapes: [ink] }]);
}

mkdirSync(OUT, { recursive: true });
save("loader", loader());
save("tick", successTick());
save("word", await word());
