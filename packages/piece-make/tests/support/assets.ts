// Vitest global set-up: the film is rendered by the studio, which
// needs its fonts. They are git-ignored, so a fresh clone has none:
// fetch them once (the studio's own script, safe to run again) when
// they are missing, before any test starts.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FONTS = ["IBMPlexSans-Regular", "IBMPlexSans-Bold",
  "IBMPlexSansArabic-Regular", "IBMPlexSansArabic-Bold"];

export default function setup(): void {
  const studio = path.join(path.dirname(fileURLToPath(import.meta.url)),
    "../../../studio");
  const have = FONTS.every((f) => fs.existsSync(
    path.join(studio, `assets/fonts/${f}.woff2`)));
  if (have) return;
  execFileSync("node", [path.join(studio, "scripts/fetch-assets.mjs")],
    { cwd: studio, stdio: "inherit" });
}
