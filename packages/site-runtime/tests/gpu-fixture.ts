// Serves a one-section page that mounts the field, bundled in memory.
import { createServer, type Server } from "node:http";
import { build } from "esbuild";
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";

const PAGE = (lang: string, dir: string) => `<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#06121f}
#hero{position:relative;block-size:480px;overflow:hidden}</style></head>
<body><div id="hero"></div><script type="module" src="/main.js"></script>
</body></html>`;

export interface Fixture { url: string; close: () => void }

export async function serveFixture(): Promise<Fixture> {
  const out = await build({
    entryPoints: [new URL("./gpu-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  const server: Server = createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    if (u.pathname === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
      return;
    }
    const ar = u.searchParams.get("lang") === "ar";
    res.writeHead(200, { "content-type": "text/html" })
      .end(PAGE(ar ? "ar" : "en", ar ? "rtl" : "ltr"));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

// Software WebGPU and WebGL. Presenting a WebGPU canvas needs these
// flags; with the GL-only set the device is lost on the first frame
// (the ladder then falls to WebGL2). ANGLE draws with SwiftShader
// directly: its Vulkan backend needs window extensions some systems
// lack, and then the device is lost too.
export const GPU_FLAGS = ["--no-sandbox", "--enable-unsafe-webgpu",
  "--enable-features=Vulkan", "--use-vulkan=swiftshader",
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist"];
export const launchGpu = (): Promise<Browser> => chromium.launch({
  ...(findChromium() ? { executablePath: findChromium()! } : {}),
  args: GPU_FLAGS,
});

// Takes WebGPU away, as on a browser without it.
export const NO_WEBGPU = `delete Navigator.prototype.gpu;`;
// Takes WebGL away, as on an old or locked-down browser.
export const NO_WEBGL = `
const g = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (t, ...a) {
  return /webgl/.test(t) ? null : g.call(this, t, ...a);
};`;
