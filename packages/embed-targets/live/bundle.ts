// Builds one target for a page: writes the generated file, bundles it
// with a small entry that mounts it, and opens headless Chromium with
// software WebGL2. Shared by the live run and the browser tests.
import { build, type Plugin } from "esbuild";
import { chromium } from "playwright-core";
import { compile } from "svelte/compiler";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync,
  writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { embedTarget, type EmbedOptions, type EmbedScene, type EmbedTarget }
  from "../src/index";

const here = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "/opt/pw-browsers/chromium";
export const chromiumFound = (): boolean =>
  existsSync(process.env["CHROMIUM_PATH"] ?? CHROME);

const STUB = `export const ControlType = { Number: "number",
  Boolean: "boolean" };
export const addPropertyControls = (c, p) => {
  (globalThis.__framer ||= {})[c.name] = p; };`;

const svelte: Plugin = { name: "svelte", setup(b) {
  b.onLoad({ filter: /\.svelte$/ }, (a) => ({ loader: "js", contents:
    compile(readFileSync(a.path, "utf8"), { filename: a.path,
      generate: "client", css: "injected" }).js.code }));
} };

const entry = (target: EmbedTarget, file: string, props: string): string => {
  const c = `./${file}`;
  if (target === "vue") return `import { createApp } from "vue";
import C from "${c}";
createApp(C, ${props}).mount(document.getElementById("app"));`;
  if (target === "svelte") return `import { mount } from "svelte";
import C from "${c}";
mount(C, { target: document.getElementById("app"), props: ${props} });`;
  const named = target === "react" || target === "next";
  const imp = named ? `{ ${file.replace(/\.tsx$/, "")} as C }` : "C";
  return `import { createRoot } from "react-dom/client";
import ${imp} from "${c}";
createRoot(document.getElementById("app")).render(<C {...${props}} />);`;
};

/** The page script for a component target: the generated file, bundled
 * with an entry that mounts it with `props`. */
export async function bundleComponent(target: EmbedTarget,
  scene: EmbedScene, props: Partial<EmbedOptions> = {}): Promise<string> {
  const out = embedTarget(target, scene, props).files[0]!;
  const root = path.join(here, "../node_modules");
  mkdirSync(root, { recursive: true });
  const dir = mkdtempSync(path.join(root, ".mf-"));
  try {
    writeFileSync(path.join(dir, out.file), out.code);
    writeFileSync(path.join(dir, "framer.js"), STUB);
    const ext = target === "svelte" || target === "vue" ? "ts" : "tsx";
    const main = path.join(dir, `entry.${ext === "ts" ? "ts" : "tsx"}`);
    writeFileSync(main, entry(target, out.file, JSON.stringify(props)));
    const r = await build({ entryPoints: [main], bundle: true,
      write: false, format: "iife", platform: "browser", plugins: [svelte],
      conditions: ["svelte", "browser"], jsx: "automatic",
      alias: { framer: path.join(dir, "framer.js") },
      define: { __VUE_OPTIONS_API__: "true", __VUE_PROD_DEVTOOLS__: "false",
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
        "process.env.NODE_ENV": '"production"' }, logLevel: "silent" });
    return r.outputFiles[0]!.text;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export const launch = () => chromium.launch({
  executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader"] });
