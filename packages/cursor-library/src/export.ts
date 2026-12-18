// Export a cursor into a client site: HTML (one script), a React
// component or a Svelte component, each self-contained (the runtime and
// the one cursor, minified, no request, no library but React). Node
// only: it bundles with esbuild. The settings are checked first.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingCursorById } from "./cursors";
import { marketingCursorNormalise, marketingCursorSchemaFor } from "./schema";

export type MarketingCursorFormat = "html" | "react" | "svelte";
export type MarketingCursorExported = { format: MarketingCursorFormat;
  code: string; file: string; bytes: number };

const here = path.dirname(fileURLToPath(import.meta.url));
const pascal = (id: string): string => id.split("-").map((w) =>
  w[0]!.toUpperCase() + w.slice(1)).join("");

/** The cursors file that defines an id: read from source, so one
 * export carries only its own file's cursors. */
function fileOf(id: string): string {
  const dir = path.join(here, "cursors");
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".ts") || f === "index.ts") continue;
    if (fs.readFileSync(path.join(dir, f), "utf8")
      .includes(`id: "${id}"`)) return f.replace(/\.ts$/, "");
  }
  throw new Error(`no source file defines ${id}`);
}

async function runtimeOf(id: string): Promise<string> {
  const file = fileOf(id);
  const entry = `import { marketingMountCursorDef } from "./runtime";
import * as M from "./cursors/${file}";
const def = Object.values(M).find((d) => (d as { id?: string }).id === ` +
    `${JSON.stringify(id)});
if (!def) throw new Error("cursor not found");
globalThis.__mfCursor = (el, s) => marketingMountCursorDef(el, def,
  { settings: s });`;
  const r = await build({ stdin: { contents: entry, resolveDir: here,
    loader: "ts" }, bundle: true, write: false, minify: true,
  format: "iife", platform: "browser", target: "es2020",
  alias: { "@payroll/marketing-site-shaders": path.join(here,
    "shim.ts") } });
  return r.outputFiles[0]!.text.trim();
}

const HEAD = (id: string): string => `MubinFlow cursor "${id}": CC0, `
  + "self-contained. Native pointer stays unless the cursor replaces it; "
  + "reduced motion, touch screens and low-power devices get nothing.";

export async function marketingExportCursor(id: string, opts: {
  format?: MarketingCursorFormat; settings?: unknown } = {}):
  Promise<MarketingCursorExported> {
  const def = marketingCursorById(id);
  const s = marketingCursorNormalise(marketingCursorSchemaFor(def),
    opts.settings ?? {});
  const js = await runtimeOf(id), cfg = JSON.stringify(s);
  const format = opts.format ?? "html", name = `Marketing${pascal(id)}`;
  const mount = `var mf=(function(){${js};return globalThis.__mfCursor;`
    + "})();";
  let code: string, file: string;
  if (format === "html") {
    file = `${name}.html`;
    code = `<!-- ${HEAD(id)}\n     Put data-mf-cursor on the box that should `
      + `carry it; otherwise the page does. -->\n<script>\n(function(){\n`
      + `${mount}\nvar el=document.querySelector("[data-mf-cursor]")`
      + `||document.body;\nmf(el,${cfg});\n})();\n</script>\n`;
  } else if (format === "react") {
    file = `${name}.tsx`;
    code = `// ${HEAD(id)}\n// Generated runtime below: type checking is `
      + `off for this file only.\n// @ts-nocheck\nimport { useEffect, `
      + `useRef } from "react";\n\n`
      + `${mount.replace("var mf=", "const mf=")}\n\nexport `
      + `function ${name}({ children, style, className }: { children?: `
      + `any; style?: any; className?: string }) {\n  const ref = useRef`
      + `(null);\n  useEffect(() => {\n    const m = mf(ref.current, `
      + `${cfg});\n    return () => m.stop();\n  }, []);\n  return <div `
      + `ref={ref} className={className} style={{ position: "relative", `
      + `...style }}>{children}</div>;\n}\n`;
  } else {
    file = `${name}.svelte`;
    code = `<!-- ${HEAD(id)} -->\n<script>\n  import { onMount } from `
      + `"svelte";\n  ${mount.replace("var mf=", "const mf=")}\n  let `
      + `el;\n  onMount(() => { const m = mf(el, ${cfg}); return () => `
      + `m.stop(); });\n</script>\n\n<div bind:this={el} style="position:`
      + `relative"><slot /></div>\n`;
  }
  return { format, code, file, bytes: Buffer.byteLength(code) };
}
