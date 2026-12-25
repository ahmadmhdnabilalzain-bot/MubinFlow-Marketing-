// Shared by the tests: a made-up client, Files and clock in memory,
// and small made-up pieces of each route. Nothing here is a real
// client's; each piece runs a second or less.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { makeGlb } from "../../studio/three-d/tests/glb-fixture";
import { MARKETING_RENDER_LIMITS } from "@payroll/contract";
import {
  marketingMemoryFiles, marketingTestClock,
} from "@payroll/marketing/marketing";
import { findChromium } from "../../studio/src/browser";
import { createStudioMedia } from "../src";

export const CLIENT = "00000000-0000-4000-8000-000000000001";

export function skipReason(): string | null {
  if (!findChromium()) return "no Chromium found";
  const f = path.resolve(__dirname,
    "../../studio/assets/fonts/IBMPlexSans-Bold.woff2");
  return fs.existsSync(f) ? null : "the studio assets are not fetched";
}

/** The folder a shot's supplied model is read from: one made-up GLB. */
export const SHOT_ASSETS = fs.mkdtempSync(path.join(os.tmpdir(), "shot-"));
fs.writeFileSync(path.join(SHOT_ASSETS, "supplied.glb"), makeGlb());

export function rig(extra = {}) {
  const clock = marketingTestClock("2026-12-06T09:00:00.000Z");
  const files = marketingMemoryFiles(clock.port);
  const media = createStudioMedia({ files, clock: clock.port,
    newId: () => "11111111-1111-4111-8111-111111111111",
    shotAssets: SHOT_ASSETS, ...extra });
  return { media, files, clock };
}

/** Stores a source as the tool host does. */
export async function store(files: ReturnType<typeof rig>["files"],
  route: string, source: string, more: unknown[] = []) {
  const r = await files.put(CLIENT, { purpose: "request-sheet",
    extension: "json", bytes: new TextEncoder().encode(JSON.stringify(
      { route, source, files: more })) });
  if (!r.ok) throw new Error(r.message);
  return r.ref;
}

/** A scene: a white bar crossing a black stage in one second. */
export const SCENE = `<!doctype html><meta charset="utf-8">
<body style="margin:0;background:#000"><div id="s" style="position:relative;
width:320px;height:180px;background:#000;overflow:hidden"></div>
<script>window.VIDEO={w:320,h:180,duration:1};
const s=document.getElementById('s');const b=document.createElement('div');
b.style.cssText='position:absolute;top:0;width:40px;height:180px;'
+'background:#fff';s.appendChild(b);
window.seek=t=>{b.style.left=(20+240*t)+'px'};</script>`;

/** A composition: one headline over the studio's stand-in footage. It
 * has no motion blur and no depth of field, so it is not a finished
 * piece (LEDGER 4ae) and the delivery route refuses it. */
export const UNFINISHED = JSON.stringify({
  canvas: { width: 360, height: 640, fps: 30, frames: 20 },
  safe: { top: 90, bottom: 224, left: 22, right: 22 },
  fonts: [
    { id: "plex", lang: "en", weight: 400,
      file: "../assets/fonts/IBMPlexSans-Regular.woff2", scale: 1 },
    { id: "plex", lang: "en", weight: 700,
      file: "../assets/fonts/IBMPlexSans-Bold.woff2", scale: 1 },
    { id: "plex-ar", lang: "ar", weight: 400,
      file: "../assets/fonts/IBMPlexSansArabic-Regular.woff2", scale: 1.17 },
    { id: "plex-ar", lang: "ar", weight: 700,
      file: "../assets/fonts/IBMPlexSansArabic-Bold.woff2", scale: 1.17 }],
  sources: [{ id: "scene", kind: "footage",
    path: "../assets/standin/scene.webm" }],
  tracks: [{ id: "under", clips: [{ id: "under", component: "picture",
    from: 0, to: 19, layer: 0, props: { source: "scene", push: 1.06 } }] },
  { id: "words", fixed: true, clips: [{ id: "h", component: "headline",
    from: 0, to: 19,
    layer: 3, props: { text: { text: "Made slowly.", lang: "en" },
      size: 60, build: "word", y: 0.4, panel: "solid" } }] }],
  cues: [],
});

export const COMPOSITION = JSON.stringify({
  canvas: { width: 360, height: 640, fps: 30, frames: 20 },
  safe: { top: 90, bottom: 224, left: 22, right: 22 },
  fonts: [
    { id: "plex", lang: "en", weight: 400,
      file: "../assets/fonts/IBMPlexSans-Regular.woff2", scale: 1 },
    { id: "plex", lang: "en", weight: 700,
      file: "../assets/fonts/IBMPlexSans-Bold.woff2", scale: 1 },
    { id: "plex-ar", lang: "ar", weight: 400,
      file: "../assets/fonts/IBMPlexSansArabic-Regular.woff2", scale: 1.17 },
    { id: "plex-ar", lang: "ar", weight: 700,
      file: "../assets/fonts/IBMPlexSansArabic-Bold.woff2", scale: 1.17 }],
  sources: [{ id: "scene", kind: "footage",
    path: "../assets/standin/scene.webm" }],
  tracks: [{ id: "under", clips: [{ id: "under", component: "picture",
    from: 0, to: 19, layer: 0, props: { source: "scene", push: 1.06 } }] },
  { id: "words", fixed: true, clips: [{ id: "h", component: "headline",
    from: 0, to: 19,
    layer: 3, props: { text: { text: "Made slowly.", lang: "en" },
      size: 60, build: "word", y: 0.4, panel: "solid" } }] }],
  cues: [],
  render: { blurSamples: 2, shutter: 0.5 },
  camera: { moves: [{ id: "drift", kind: "push", from: 0, to: 19,
    props: { zoom: 1.05, dx: 0, dy: 0, travel: 0.9, ease: "sineInOut",
      focus: 1.8, aperture: 8 } }] },
});

/** A shot: a supplied model turning under one light, a second long. */
export const SHOT = JSON.stringify({
  version: 1, name: "tiny", seed: 1,
  canvas: { width: 90, height: 160, fps: 24, seconds: 1 },
  objects: [{ id: "item", count: 1, model: { kind: "glb",
    file: "supplied.glb", size: 5, licence: "client-supplied",
    source: "made up for the test" },
    position: [0, 2, 0], spinPerSecond: [0, 90, 0],
    physics: { mode: "none" },
    material: { baseColor: "#cc3333", roughness: 0.5 } }],
  surface: { material: { baseColor: "#222222", roughness: 1 } },
  lights: [{ kind: "directional", position: [-10, 20, 10], intensity: 3 }],
  environment: { kind: "color", color: "#101010", intensity: 0.2 },
  camera: { position: [0, 6, 14], lookAt: [0, 2, 0], fov: 35 },
  render: { samples: 4, shutter: 0, denoise: false },
});

export const LIMITS = MARKETING_RENDER_LIMITS;
