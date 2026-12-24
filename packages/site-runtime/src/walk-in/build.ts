// Writes the self-contained folder: opens by a double click, no server.
// A file page may not fetch, so the model and pictures travel in a
// script; the plain page shows the pictures as ordinary files.
import { build } from "esbuild";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { firstWords, pageHtml } from "./page";
import { pageFaults, stubLink, stubPage, wordsFor } from "./pages";
import { parseWalkIn, type WalkInSpec } from "./spec";
import { styleSheet } from "./style";

const MIME: Record<string, string> = { ".webp": "image/webp",
  ".png": "image/png", ".jpg": "image/jpeg" };

async function dataUrl(file: string): Promise<string> {
  const type = MIME[path.extname(file)];
  if (!type) throw new Error(`walk-in: not a picture: ${file}`);
  return `data:${type};base64,${(await readFile(file)).toString("base64")}`;
}

/** Copies the pictures and letters and returns local names. */
async function gather(spec: WalkInSpec, from: string, out: string) {
  const pictures: Record<string, string> = {};
  const local = async (folder: string, file: string): Promise<string> => {
    const name = `${folder}/${path.basename(file)}`;
    await mkdir(path.join(out, folder), { recursive: true });
    await copyFile(path.resolve(from, file), path.join(out, name));
    return name;
  };
  const leaves = [];
  for (const l of spec.leaves) {
    const file = await local("screens", l.screen.file);
    pictures[file] = await dataUrl(path.resolve(from, l.screen.file));
    leaves.push({ ...l, screen: { ...l.screen, file } });
  }
  const fonts = [];
  for (const f of spec.fonts) {
    fonts.push({ ...f, file: await local("brand", f.file) });
  }
  const wordmark = spec.wordmark === undefined ? {} :
    { wordmark: await local("brand", spec.wordmark) };
  return { spec: { ...spec, ...wordmark, fonts, leaves }, pictures };
}

const read = async (file: string): Promise<string | null> => {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
};

/** Lays each product's page beside the opening. A release build takes
 * only full pages; a trial stands in pages that say they are not, or
 * that show the filed copy where it is given. */
async function pages(spec: WalkInSpec, from: string, out: string,
  trial: boolean, copy: unknown): Promise<string[]> {
  const faults: string[] = [];
  const first: string[] = [];
  for (const l of spec.leaves) {
    const html = await read(path.resolve(from, l.page));
    const found = html === null ? ["there is no page"] : pageFaults(html);
    faults.push(...found.map((f) => `${l.page}: ${f}`));
    const page = html ?? wrapLines(stubPage(spec, l,
      copy === undefined ? undefined : wordsFor(copy, l.name)));
    first.push(firstWords(page));
    await writeFile(path.join(out, l.page), page);
  }
  if (faults.length && !trial) {
    throw new Error("walk-in: the opening must lead to full product " +
      `pages\n${faults.join("\n")}`);
  }
  const products = new Set(spec.leaves.map((l) => l.page));
  for (const l of spec.links) {
    if (!/^[a-z0-9-]+\.html$/.test(l.href) || products.has(l.href)) continue;
    const html = await read(path.resolve(from, l.href));
    if (html === null && !trial) {
      throw new Error(`walk-in: there is no page ${l.href}`);
    }
    await writeFile(path.join(out, l.href),
      html ?? wrapLines(stubLink(spec, l.label)));
  }
  return first;
}

// the first picture is painted before any of the 3D is fetched
const BOOT = `addEventListener("load",function(){
requestAnimationFrame(function(){setTimeout(function(){
var add=function(src,then){var s=document.createElement("script");
s.src=src;s.onload=then;s.onerror=function(){document
.querySelector("[data-walk-in]").classList.remove("wi-3d")};
document.body.append(s)};
add("assets.js",function(){add("walk-in.js")})})})})`;

/** Breaks long lines at spaces, where HTML and CSS read the same. */
export const wrapLines = (text: string): string => text.split("\n")
  .map((line) => line.replace(/(.{1,79})(\s+|$)/g, "$1\n").trimEnd())
  .join("\n");

const html = (spec: WalkInSpec, first: string[]): string => `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${spec.brand.replace(/[<&]/g, "")}</title>
<style>${styleSheet(spec)}</style></head><body>
${pageHtml(spec, first)}
<script>${BOOT}</script>
</body></html>
`;

export async function buildWalkIn(dataFile: string, out: string,
  o: { trial?: boolean; copy?: string } = {}): Promise<void> {
  const from = path.dirname(dataFile);
  const data = parseWalkIn(JSON.parse(await readFile(dataFile, "utf8")));
  await mkdir(out, { recursive: true });
  const { spec, pictures } = await gather(data, from, out);
  const copy: unknown = o.copy === undefined ? undefined
    : JSON.parse(await readFile(o.copy, "utf8"));
  const first = await pages(spec, from, out, o.trial ?? false, copy);
  const model = (await readFile(path.resolve(from, data.model)))
    .toString("base64");
  await writeFile(path.join(out, "index.html"), wrapLines(html(spec, first)));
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
