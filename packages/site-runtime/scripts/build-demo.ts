// Builds the demo into dist/demo: pages, bundle, poster, GLB, video.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { pages } from "./demo-pages";
import { scenePages } from "./demo-scenes";
import { interactPages } from "./interact-page";
import { consentPages } from "./consent-page";
import { makeGlb } from "./make-glb";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = join(root, "dist", "demo");

const POSTER = `<svg xmlns="http://www.w3.org/2000/svg" width="320"
height="320" viewBox="0 0 320 320"><rect x="80" y="80" width="160"
height="160" rx="18" fill="#3373E6"/></svg>`;

function video(file: string): void {
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i",
      "color=c=0x3373E6:s=160x160:d=1:r=10", "-c:v", "libvpx", "-b:v",
      "50k", file], { stdio: "ignore" });
  } catch { writeFileSync(file, ""); }
}

export async function buildDemo(): Promise<string> {
  mkdirSync(OUT, { recursive: true });
  await build({
    entryPoints: [join(root, "demo", "main.ts"),
      join(root, "demo", "scenes.ts"),
      join(root, "demo", "scroll.ts"),
      join(root, "demo", "interact.ts"),
      join(root, "demo", "consent.ts")], outdir: OUT,
    bundle: true, format: "esm", splitting: true, minify: true,
    target: "es2022", platform: "browser", logLevel: "error",
    // a test run draws Arabic pages with the Arabic shown (LEDGER 4me)
    ...(process.env["MARKETING_ARABIC_TEST_SHOW"] === "1" ? { banner: { js:
      "globalThis.__MARKETING_ARABIC_SHOW__=true;" } } : {}),
  });
  const all = { ...pages, ...scenePages, ...interactPages,
    ...consentPages };
  for (const [n, html] of Object.entries(all)) {
    writeFileSync(join(OUT, n), html);
  }
  copyFileSync(createRequire(import.meta.url).resolve(
    "vanilla-cookieconsent/dist/cookieconsent.css"),
    join(OUT, "cookieconsent.css"));
  writeFileSync(join(OUT, "poster.svg"), POSTER);
  writeFileSync(join(OUT, "hero.glb"), makeGlb());
  video(join(OUT, "hero.webm"));
  return OUT;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("built", await buildDemo());
}
