// The live run: every target built from one UAE-flavoured scene and
// loaded in headless Chromium (software WebGL2), then the size gate
// against a planted bloat. No model step, no spend. Writes under
// lab/cap-map/web-a/cap-embed-targets. Run: pnpm --filter
// @payroll/marketing-embed-targets live
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "playwright-core";
import { DUNE_SCENE, EMBED_TARGETS, RUNTIME_GZIP_BUDGET, RUNTIME_SOURCE,
  embedSizeGate, embedTarget, sizeGate, type EmbedTarget } from "../src/index";
import { bundleComponent, launch } from "./bundle";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "../../../lab/cap-map/web-a/cap-embed-targets");
mkdirSync(out, { recursive: true });
const OPTS = { scale: 0.5, dpi: 1, fps: 30, lazyLoad: false };
const sha = (b: Buffer | string) =>
  createHash("sha256").update(b).digest("hex").slice(0, 12);
const BOX = `<div id="app" style="width:480px;height:270px"></div>`;

async function state(page: Page, sel: string) {
  return page.evaluate((s) => {
    const b = document.querySelector(s) as HTMLElement;
    const c = b.querySelector("canvas");
    return { mode: b.dataset["mfMode"], frames: +(b.dataset["mfFrames"] ?? 0),
      canvas: c ? [c.width, c.height] : null };
  }, sel);
}

async function snap(page: Page, sel: string, name: string) {
  const el = page.locator(sel);
  const a = await el.screenshot();
  await page.waitForTimeout(400);
  const b = await el.screenshot();
  writeFileSync(path.join(out, `${name}.png`), b);
  return { png: b.length, moved: sha(a) !== sha(b), sha: sha(b) };
}

async function pageFor(browser: Awaited<ReturnType<typeof launch>>,
  t: EmbedTarget) {
  const page = await (await browser.newContext({ viewport:
    { width: 520, height: 320 } })).newPage();
  const code = embedTarget(t, DUNE_SCENE, OPTS);
  mkdirSync(path.join(out, t), { recursive: true });
  for (const f of code.files) {
    writeFileSync(path.join(out, t, f.file), f.code);
  }
  if (t === "html" || t === "webflow" || t === "json") {
    await page.route("http://embed.test/**", (r) => {
      const u = new URL(r.request().url());
      if (u.pathname.endsWith(".json")) {
        return r.fulfill({ contentType: "application/json",
          body: code.files[0]!.code });
      }
      const f = code.files[t === "json" ? 1 : 0]!.code;
      const body = `<body style="margin:0">${f}`;
      return r.fulfill({ contentType: "text/html", body });
    });
    await page.goto("http://embed.test/page.html");
    const sel = t === "html" ? "#mf-dune-wave"
      : t === "webflow" ? "[data-mf-embed]" : "#mf-dune-wave";
    await page.waitForFunction((s) => (document.querySelector(s) as
      HTMLElement | null)?.dataset["mfFrames"], sel);
    return { page, sel, files: code.files };
  }
  const js = await bundleComponent(t, DUNE_SCENE, OPTS);
  await page.setContent(`<body style="margin:0">${BOX}</body>`);
  await page.addScriptTag({ content: js });
  const sel = "#app [data-mf-mode]";
  await page.waitForFunction((s) => (document.querySelector(s) as
    HTMLElement | null)?.dataset["mfFrames"], sel);
  return { page, sel, files: code.files };
}

const run: Record<string, unknown> = { date: new Date().toISOString(),
  options: OPTS, targets: {} };
const browser = await launch();
for (const t of EMBED_TARGETS) {
  const { page, sel, files } = await pageFor(browser, t);
  const s1 = await state(page, sel);
  const shot = await snap(page, sel, t);
  const s2 = await state(page, sel);
  const g = sizeGate(t, files.map((f) => f.code).join("\n"));
  (run["targets"] as Record<string, unknown>)[t] = { files: files
    .map((f) => f.file), ...s2, framesGrew: s2.frames > s1.frames, ...shot,
  gzip: g.gzip };
  console.log(t, JSON.stringify(s2), shot.moved, g.gzip);
  await page.context().close();
}
await browser.close();

const ok = embedSizeGate();
const bloat = `${RUNTIME_SOURCE}\n// ${randomBytes(8192).toString("base64")}`;
const planted = sizeGate("runtime+bloat", bloat);
run["gate"] = { budget: RUNTIME_GZIP_BUDGET,
  built: ok.map((g) => ({ label: g.label, gzip: g.gzip, ok: g.ok })),
  planted: { gzip: planted.gzip, ok: planted.ok } };
console.log("gate", JSON.stringify(run["gate"]));
writeFileSync(path.join(out, "run.json"), JSON.stringify(run, null, 1));
