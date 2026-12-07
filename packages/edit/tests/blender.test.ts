import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { blenderEngine, findBlenderPython } from "../src/blender";
import { ff } from "../src/ff";
import { studioLayers } from "../src/layers-studio";
import { contactSheet } from "../src/look";
import { readTimeline } from "../src/timeline";
import { proofFiles, proofTimeline } from "./support/proof";
import { work } from "./support/env";

const has = !!findBlenderPython();

describe.skipIf(!has)("the Blender finishing engine", () => {
  it("finishes the proof film twice with the same file", async () => {
    const r = readTimeline(proofTimeline(await proofFiles()));
    if (!r.ok) throw new Error(JSON.stringify(r.refusals));
    const t = r.timeline;
    const dir = work("blender-proof");
    const layers = await studioLayers(t, dir);
    const shas: string[] = [];
    for (const name of ["one", "two"]) {
      const res = await blenderEngine({ layers }).render(t, { base: "/",
        work: path.join(dir, name), mode: "final" });
      if (!res.ok) throw new Error(JSON.stringify(res.refusals));
      expect(res.engine?.tier).toBe("professional");
      expect(res.draft).toBe(false);
      shas.push(res.measures.sha256 as string);
      if (name === "one") {
        const secs = res.measures.seconds;
        const times = Array.from({ length: 20 }, (_, i) =>
          Number(((i + 0.5) * secs / 20).toFixed(2)));
        await contactSheet(res.file as string, times,
          path.join(dir, "sheet.png"), { cols: 5, cell: 384 });
        console.log(JSON.stringify(res.report), res.measures);
      }
    }
    fs.writeFileSync(path.join(dir, "shas.txt"), shas.join("\n"));
    expect(shas[0]).toBe(shas[1]);
    const p = await ff("ffprobe", ["-v", "error", "-show_entries",
      "stream=codec_type,codec_name,width,height", "-of", "csv",
      path.join(dir, "one/film.mp4")]);
    expect(p.out).toContain("h264,video,960,540");
    expect(p.out).toContain("aac,audio");
  }, 900000);
});
