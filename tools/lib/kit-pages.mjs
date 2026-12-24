// Reads the code on the clean pool's pages and builds it for a browser, so
// a page can only show code that builds with what is installed.
import { execFile } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

export const ROOT = path.resolve(fileURLToPath(import.meta.url), "../../..");
export const KIT = path.join(ROOT, "clean-pool/websites/kit");
const PACKAGE = path.join(ROOT, "packages/site-kit");
const esbuild = createRequire(path.join(PACKAGE, "x.js"))("esbuild");

/** Every fenced block named like ```js stage.js on the kit's pages. */
export async function kitBlocks() {
  const blocks = new Map();
  for (const name of await readdir(KIT)) {
    if (!name.startsWith("code-") || !name.endsWith(".md")) continue;
    const text = await readFile(path.join(KIT, name), "utf8");
    const fence = /^```(?:js|html) (\S+)\n([\s\S]*?)^```$/gm;
    for (const [, file, body] of text.matchAll(fence)) {
      if (blocks.has(file)) throw new Error(`${file} stands twice`);
      blocks.set(file, { page: name, body });
    }
  }
  return blocks;
}

// shader-library takes three browser-safe modules of site-shaders, not
// its index, which carries the headless render
const resolve = {
  name: "kit-resolve",
  setup(build) {
    // one copy of three.js: two copies break Spark's shaders
    build.onResolve({ filter: /^three($|\/)/ }, (a) => (a.pluginData
      ? undefined : build.resolve(a.path, { kind: a.kind, pluginData: 1,
        resolveDir: PACKAGE })));
    build.onResolve({ filter: /^@payroll\/marketing-site-shaders$/ }, () => ({
      path: path.join(ROOT, "packages/shader-library/live/shim.ts"),
    }));
  },
};

const CODE = /^```(?:js|mjs|ts|jsx|tsx|html)\b.*\n([\s\S]*?)^```$/gm;

/** Every import in a code block on any page of the websites pool. */
export async function poolImports() {
  const pool = path.dirname(KIT);
  const found = [];
  for (const page of await readdir(pool, { recursive: true })) {
    if (!page.endsWith(".md")) continue;
    const text = await readFile(path.join(pool, page), "utf8");
    for (const [, body] of text.matchAll(CODE)) {
      for (const [, from] of body.matchAll(
        /\b(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
        found.push({ page, from });
      }
    }
  }
  return found;
}

/** Bytes of a browser build that imports the whole library. */
export async function bundleBytes(name, home) {
  const built = await esbuild.build({
    stdin: { contents: `export * from "${name}";`,
      resolveDir: path.join(ROOT, "packages", home) }, bundle: true,
    write: false, format: "esm",
    logLevel: "silent",
  });
  return built.outputFiles[0].contents.length;
}

/** Writes the blocks to `dir` and builds each script; returns their names. */
export async function buildKit(dir) {
  const blocks = await kitBlocks();
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  for (const [file, { body }] of blocks) {
    await writeFile(path.join(dir, file), body);
  }
  // the build-time scripts run first: they write the data the pages import
  for (const file of blocks.keys()) {
    if (!file.endsWith("-make.js")) continue;
    await promisify(execFile)(process.execPath,
      ["--import", "tsx", path.join(dir, file)], { cwd: ROOT });
  }
  const scripts = [...blocks.keys()].filter((f) => f.endsWith(".js"))
    .filter((f) => !f.endsWith("-make.js") && f !== "stage.js");
  for (const file of scripts) {
    await esbuild.build({
      entryPoints: [path.join(dir, file)], bundle: true, minify: true,
      format: "esm", logLevel: "silent", plugins: [resolve],
      nodePaths: [ROOT, path.join(PACKAGE, "node_modules")],
      outfile: path.join(dir, file.replace(/\.js$/, ".out.js")),
    });
  }
  return scripts;
}
