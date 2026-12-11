// Builds the shader demo into dist/shaders-demo: one page, English
// and right-to-left, with a section for every shader in the library.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { SHADERS } from "../src/shaders";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SHADER_OUT = join(root, "dist", "shaders-demo");

const CSS = `*{box-sizing:border-box}body{margin:0;background:#0b0c12;
color:#eee;font:16px/1.5 system-ui,sans-serif}
main{max-inline-size:64rem;margin-inline:auto;padding:1.5rem}
section{margin-block:1.5rem}h2{margin:0 0 .5rem;font-size:1.1rem}
.stage{position:relative;overflow:hidden;block-size:16rem;
border-radius:.75rem;isolation:isolate}
.stage canvas{display:block}`;

function page(dir: "ltr" | "rtl"): string {
  const lang = dir === "rtl" ? "ar" : "en";
  const rows = [...SHADERS.map((s) => [s.id, s.title] as const),
    ["post", "Bloom and depth of field"] as const]
    .map(([id, t]) => `<section><h2>${t}</h2><div class="stage" ` +
      `data-demo="${id}"></div></section>`).join("\n");
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head>
<meta charset="utf-8"><meta name="viewport"
content="width=device-width,initial-scale=1"><title>Shaders</title>
<style>${CSS}</style></head><body><main><h1>Shader library</h1>
${rows}</main><script type="module" src="/shaders-main.js"></script>
</body></html>`;
}

export async function buildShaderDemo(): Promise<string> {
  mkdirSync(SHADER_OUT, { recursive: true });
  await build({
    entryPoints: [join(root, "demo", "shaders-main.ts")],
    outdir: SHADER_OUT, bundle: true, format: "esm", splitting: true,
    minify: true, target: "es2022", platform: "browser", logLevel: "error",
  });
  writeFileSync(join(SHADER_OUT, "shaders.en.html"), page("ltr"));
  writeFileSync(join(SHADER_OUT, "shaders.ar.html"), page("rtl"));
  return SHADER_OUT;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("built", await buildShaderDemo());
}
