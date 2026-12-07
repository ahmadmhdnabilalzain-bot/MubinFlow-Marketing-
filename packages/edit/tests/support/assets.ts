// Vitest global set-up: the tests render with the studio, which needs
// its fonts. They are fetched once (the studio's own script, safe to
// run again) when they are not there, so a fresh clone runs the tests.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export default function setup(): void {
  const studio = path.join(path.dirname(fileURLToPath(import.meta.url)),
    "../../../studio");
  const font = path.join(studio, "assets/fonts/IBMPlexSans-Regular.woff2");
  if (fs.existsSync(font)) return;
  execFileSync("node", [path.join(studio, "scripts/fetch-assets.mjs")],
    { cwd: studio, stdio: "inherit" });
}
