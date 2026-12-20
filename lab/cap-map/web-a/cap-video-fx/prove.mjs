// Live proof of cap-video-fx: a 4 s clip of a Dubai spice shop made
// through our typed fal path (planFalOp, runFalOp), then three
// video-fx presets. Run from the repository root:
// NODE_USE_ENV_PROXY=1 node --import tsx \
//   lab/cap-map/web-a/cap-video-fx/prove.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const out = path.join(root, "lab/cap-map/web-a/cap-video-fx");
const m = await import(`${root}packages/media-gen/src/index.ts`);
const v = await import(`${root}packages/video-fx/src/index.ts`);
const GUIDE = ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
  "docs/standards/ui-bans-3.md"];
const http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body });
  const h = {};
  res.headers.forEach((x, k) => { h[k.toLowerCase()] = x; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const log = [];
const src = path.join(out, "shop.mp4");
if (!fs.existsSync(src)) {
  const op = m.planFalOp("happy_wan", "text-to-video", {
    prompt: "A spice shop in the Deira souk, Dubai: a shopkeeper in a "
      + "white kandura scoops saffron and red chilli into small bags "
      + "behind brass scales, shoppers pass in front, warm light, "
      + "handheld camera, no text, no logos.",
    aspect_ratio: "16:9", duration: 4, resolution: "480p", audio: false,
  }, { check: { notes: [], sections: ["look"] }, facts: {} });
  if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
  log.push(`planned spend: USD ${(op.cost / 1e6).toFixed(4)}`);
  const c = { planId: "cap-map-video-fx", client: "cap-map",
    key: "proxy-injected", http, timeoutMs: 900000, filmDelivery: "inline",
    ceilings: {}, references: [], checklist: GUIDE,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
  const got = await m.runFalOp(c, op);
  if (!got.ok) throw new Error(`fal: ${got.message}`);
  fs.writeFileSync(src, Buffer.from(got.files[0]));
  log.push(`spend shop clip: USD ${(op.cost / 1e6).toFixed(4)} (planned)`
    + ` id ${got.id}`);
}
const info = await v.probeClip(src);
log.push(`source: ${info.width}x${info.height} ${info.fps} fps `
  + `${info.frames} frames ${info.durationS.toFixed(3)} s`);
for (const id of Object.keys(v.VIDEO_FX_PRESETS)) {
  const o = path.join(out, `shop-${id}.mp4`);
  const t0 = Date.now();
  const r = await v.runVideoFx({ input: src, output: o, preset: id,
    maxWidth: 480 });
  const q = await v.probeClip(o);
  log.push(`${id}: ${r.frames} frames in, ${q.frames} out, `
    + `${q.durationS.toFixed(3)} s, ${q.width}x${q.height}, `
    + `${((Date.now() - t0) / 1000).toFixed(1)} s to make`);
}
fs.writeFileSync(path.join(out, "run-log.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
