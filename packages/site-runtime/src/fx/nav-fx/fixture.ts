// Builds the lab page next to a bundle of the module, for the browser
// test and for the live proof. Not part of the shipped module.
import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const LAB = join(here, "../../../../../lab/cap-map/web-c/nav-fx");

export async function buildLab(out: string): Promise<string> {
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: [join(here, "index.ts")], bundle: true, format: "iife",
    globalName: "NavFx", outfile: join(out, "nav-fx.js"), minify: false,
  });
  copyFileSync(join(LAB, "index.html"), join(out, "index.html"));
  return join(out, "index.html");
}
