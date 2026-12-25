// The shots as the film flow leaves them: each a real clip with the
// journal record the flow's own writer puts beside it. No model runs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { filmRecords } from "../../../tools/lib/social-genfilm-record.mjs";
import { madeRecord } from "../../media-gen/src/provenance";

export const FILMS = fs.mkdtempSync(path.join(os.tmpdir(), "flow-films-"));

/** `<id>.mp4` and `<id>.record.json` in `FILMS`: a two-second clip of
 * a moving test pattern, `hue` telling the shots apart. */
export function flowFilm(id: string, hue: number): void {
  const out = path.join(FILMS, `${id}.mp4`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "testsrc2=s=1080x1920:r=30:d=2", "-vf", `hue=h=${hue}`, "-c:v",
    "libx264", "-pix_fmt", "yuv420p", out]);
  const wrote = filmRecords({ made: [], film: {}, id, dir: FILMS, out,
    spend: 0.6, d: { madeRecord, readAt: "2026-12-06" },
    at: "2026-12-06T09:00:00.000Z", banned: [] });
  if (wrote.error) throw new Error(wrote.error);
}
