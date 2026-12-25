// Writes the self-contained folder: opens by a double click, no server.
// A file page may not fetch, so the model and pictures travel in a
// script; the plain page shows the pictures as ordinary files.
import { build } from "esbuild";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pageHtml } from "./page";
import { parseWalkIn, type WalkInSpec } from "./spec";
import { styleSheet } from "./style";

const MIME: Record<string, string> = { ".webp": "image/webp",
  ".png": "image/png", ".jpg": "image/jpeg" };

async function dataUrl(file: string): Promise<string> {
  const type = MIME[path.extname(file)];
  if (!type) throw new Error(`walk-in: not a picture: ${file}`);
  return `data:${type};base64,${(await readFile(file)).toString("base64")}`;
}

/** Copies the pictures and returns the data with local names. */
async function gather(spec: WalkInSpec, from: string, out: string) {
  const pictures: Record<string, string> = {};
  const local = async (file: string): Promise<string> => {
    const name = `screens/${path.basename(file)}`;
    await copyFile(path.resolve(from, file), path.join(out, name));
    pictures[name] = await dataUrl(path.resolve(from, file));
    return name;
  };
  const leaves = [];
  for (const l of spec.leaves) {
    leaves.push({ ...l, screen: { wide: await local(l.screen.wide),
      narrow: await local(l.screen.narrow) } });
  }
  return { spec: { ...spec, leaves }, pictures };
}

/** Breaks long lines at spaces, where HTML and CSS read the same. */
export const wrapLines = (text: string): string => text.split("\n")
  .map((line) => line.replace(/(.{1,79})(\s+|$)/g, "$1\n").trimEnd())
  .join("\n");

const html = (spec: WalkInSpec): string => `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${spec.brand.replace(/[<&]/g, "")}</title>
<style>${styleSheet(spec)}</style></head><body>
${pageHtml(spec)}
<script defer src="assets.js"></script>
<script defer src="walk-in.js" onerror="document.querySelector(
'[data-walk-in]').classList.remove('wi-3d')"></script>
</body></html>
`;

export async function buildWalkIn(dataFile: string,
  out: string): Promise<void> {
  const from = path.dirname(dataFile);
  const read = parseWalkIn(JSON.parse(await readFile(dataFile, "utf8")));
  await mkdir(path.join(out, "screens"), { recursive: true });
  const { spec, pictures } = await gather(read, from, out);
  const model = (await readFile(path.resolve(from, read.model)))
    .toString("base64");
  await writeFile(path.join(out, "index.html"), wrapLines(html(spec)));
  // the site's plan for depth (rule 5bb)
  await writeFile(path.join(out, "rich-media.json"), `${JSON.stringify({
    routes: [{ kind: "live-3d",
      why: "Each product is entered through its own screen." }] },
    null, 1)}\n`);
  await writeFile(path.join(out, "assets.js"),
    `window.WALK_IN=${JSON.stringify({ spec, model, pictures })};\n`);
  const here = path.dirname(fileURLToPath(import.meta.url));
  await build({ entryPoints: [path.join(here, "entry.ts")], bundle: true,
    minify: true, format: "iife", target: "es2022", legalComments: "eof",
    outfile: path.join(out, "walk-in.js"),
    logLevel: "warning" });
}
