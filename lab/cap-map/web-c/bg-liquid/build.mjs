// Bundles entry.ts into bg-liquid.js beside the page.
import { createRequire } from "node:module";

const req = createRequire(new URL(
  "../../../../packages/site-runtime/package.json", import.meta.url));
const { build } = req("esbuild");
const dir = new URL("./", import.meta.url).pathname;
await build({ entryPoints: [dir + "entry.ts"], bundle: true,
  format: "esm", target: "es2022", platform: "browser",
  outfile: dir + "bg-liquid.js", logLevel: "error" });
console.log("built bg-liquid.js");
