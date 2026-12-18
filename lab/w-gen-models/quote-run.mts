// Live run, no charge: builds the three requests the brief names and
// every function's smallest operation with the real code, prices them
// from fal's table, and makes one free call to fal's queue (a status
// read of a request that does not exist) to show the key is accepted.
import { execFileSync } from "node:child_process";
import list from "../../org/gen-models.json" with { type: "json" };
import {
  chooseVideo, falParamCount, planFal, planFalOp,
} from "../../packages/media-gen/src";

const sheet = (o: object) => ({ prompt: "a baker lifts a loaf from the "
  + "oven tray and sets it on the rack", ...o }) as never;
const ask = (kind: string, model: string, w: number, h: number) => ({
  kind, provider: "fal", model, asked: { width: w, height: h,
    lengthSeconds: 5, format: kind === "image" ? "png" : "mp4" } }) as never;
const out: Record<string, unknown> = { day: new Date().toISOString() };

out.sheetRequests = {
  muse: { route: chooseVideo({ seconds: 5, width: 720, height: 1280,
    roles: [] }),
  plan: planFal(ask("video", "muse_video_2_0", 720, 1280), sheet({}), [],
    []) },
  happyWan: planFal(ask("video", "happy_wan", 720, 1280),
    sheet({ sound: true }), [], []),
  nanoBanana3: planFal(ask("image", "nano_banana_3", 1024, 1024),
    sheet({ prompt: "A plain loaf on a wooden table, soft window light." }),
    [], []),
};

const IMG = "https://example.com/a.png", VID = "https://example.com/a.mp4";
const MIN: Record<string, Record<string, unknown>> = {
  "generate": { prompt: "a loaf" }, "edit": { prompt: "blue",
    image_urls: [IMG] }, "upsample": { image_urls: [IMG] },
  "layers": { image_url: IMG }, "segment": { image_url: IMG,
    objects: ["tin"] }, "dense-perception": { image_url: IMG,
    task: "metric_depth" }, "svg-layering": { image_urls: [IMG],
    prompt: "layers" }, "video-to-image": { video_url: VID,
    prompt: "frame" }, "text-to-video": { prompt: "a baker" },
  "image-to-video": { prompt: "smile", image_url: IMG },
  "reference-to-video": { prompt: "@Image1", reference_image_urls: [IMG] },
  "video-to-video": { prompt: "night", video_urls: [VID] },
  "continue-video": { prompt: "then", video_url: VID },
  "edit-video": { prompt: "clay", video_url: VID },
  "extend-video": { prompt: "on", video_url: VID },
};
out.operations = [...list.picture, ...list.video].flatMap((m) =>
  m.functions.map((f) => {
    const input = m.id === "happy_wan" && f.fn === "image-to-video"
      ? { prompt: "smile", start_image_url: IMG } : MIN[f.fn]!;
    const op: any = planFalOp(m.id, f.fn, input, { inputSeconds: 5 });
    return { model: m.id, fn: f.fn, endpoint: f.endpoint,
      fields: falParamCount(f.endpoint), ok: !!op.endpoint,
      costMicros: op.cost ?? null, message: op.message };
  }));

out.freeQueueRead = execFileSync("curl", ["-s", "-m", "20", "-w",
  " HTTP %{http_code}", "https://queue.fal.run/meta/muse-video-2/requests/"
  + "00000000-0000-0000-0000-000000000000/status"], { encoding: "utf8" });
console.log(JSON.stringify(out, null, 1));
