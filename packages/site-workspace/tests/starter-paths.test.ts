// A preview and staging serve a site from a sub-folder (`/<id>/`), so a
// starter's script may not ask the server's root for a file: the build
// rewrites the paths of HTML and CSS, never those in script.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname,
  "../../../skills/web-developer/templates");
const SCRIPT = /\.(m?[jt]sx?)$/;
// a quoted or templated path that starts at the root
const AT_ROOT = new RegExp("[\"'`]/(?!/)[\\w$.{}/-]*"
  + "(\\.(glb|gltf|hdr|ktx2|webp|avif|jpe?g|png|svg|json|mp4|webm|woff2)"
  + "|/)[\"'`]|[\"'`]/(models|posters|art|state|seq|textures|assets)/");

const scripts = (dir: string): string[] => readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => {
  const at = path.join(dir, e.name);
  if (e.isDirectory()) {
    return ["node_modules", "dist"].includes(e.name) ? [] : scripts(at);
  }
  return SCRIPT.test(e.name) && !/config/.test(e.name) ? [at] : [];
});

describe("every starter asks for its files beside the page", () => {
  it.each(readdirSync(ROOT).filter((n) => !n.includes(".")))("%s", (name) => {
    const found = scripts(path.join(ROOT, name)).flatMap((f) =>
      readFileSync(f, "utf8").split("\n")
        .flatMap((line, i) => AT_ROOT.test(line)
          ? [`${path.relative(ROOT, f)}:${i + 1} ${line.trim()}`] : []));
    expect(found).toEqual([]);
  });
});
