// Live proof (fal spend about USD 1): one still, then two talking
// clips of the same character, through our planFalOp and runFalOp.
// Run: node --import tsx lab/cap-map/video-a/live-proof.mts
import fs from "node:fs";
import { planFalOp, runFalOp }
  from "../../../packages/media-gen/src/index";

// NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=<bundle> sends it by proxy
const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId: "cap-map-video-a-1", client: "cap-map",
  key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "uri",
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)),
  ceilings: {}, references: [],
  checklist: ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md"] };
const CHECK = { notes: [], sections: ["look"] };
const dir = "lab/cap-map/video-a";
const log: any[] = [];
async function step(name: string, model: string, fn: string,
  input: Record<string, unknown>, ext: string) {
  const op: any = planFalOp(model, fn, input, { check: CHECK,
    facts: {} as never });
  if (op.ok === false) { log.push({ name, planRefused: op.message });
    return null; }
  const r: any = await runFalOp(ctx, op);
  if (!r.ok) { log.push({ name, refused: r.message ?? r.code,
    cost: op.cost }); return null; }
  fs.writeFileSync(`${dir}/${name}.${ext}`, r.files[0]);
  log.push({ name, endpoint: op.endpoint, usdMillionths: op.cost,
    bytes: r.files[0].length, id: r.id });
  return r.files[0] as Uint8Array;
}
const png = await step("portrait", "nano_banana_3", "generate", {
  prompt: "Photorealistic portrait of an Emirati woman in her thirties, "
    + "black abaya and shayla, warm smile, standing at a date stall in "
    + "a Dubai souq, soft morning light, 35mm lens, shallow depth of "
    + "field", aspect_ratio: "16:9", resolution: "1K", num_images: 1 },
"png");
if (png) {
  const uri = "data:image/png;base64," + Buffer.from(png)
    .toString("base64");
  await step("shot1-speaks", "happy_wan", "image-to-video", {
    prompt: "The woman at the date stall looks at the camera and says "
      + "in English, in a warm voice: \"These dates have been in my "
      + "family for generations.\" Soft souq ambience.",
    start_image_url: uri, duration: 4, resolution: "480p",
    audio: true, aspect_ratio: "16:9" }, "mp4");
  await step("shot2-same-face", "happy_wan", "reference-to-video", {
    prompt: "Image 1 is the woman. Keep her face and clothes exactly. "
      + "She stands on a Dubai Marina promenade at dusk holding a box "
      + "of dates and says in English: \"Come and taste them.\"",
    reference_image_urls: [uri], duration: 4, resolution: "480p",
    audio: true, aspect_ratio: "16:9" }, "mp4");
}
fs.writeFileSync(`${dir}/live-proof.log.json`,
  JSON.stringify(log, null, 1));
console.log(JSON.stringify(log, null, 1));
