// Live quote run (no charge): builds the requests with the real code,
// and asks api.higgsfield.ai/estimate for Happy Wan. Muse is not on the
// REST catalogue, so its request is built in connector shape.
import { execFileSync } from "node:child_process";
import {
  chooseVideo, googleNanoBanana3, nb3Body, planMuse,
} from "../../packages/media-gen/src";
import { planHiggsfield } from "../../packages/media-gen/src/higgsfield-plan";
import { readQuote } from "../../packages/media-gen/src/hf-quote";

const prompt = "Shot 1 [0-5 s] Medium shot. A baker lifts a loaf from the "
  + "oven tray and sets it on the rack.";
const ask = (w: number, h: number, kind: string, extra = {}) => ({
  kind, provider: "higgsfield", model: "x", asked: { width: w, height: h,
    lengthSeconds: 5, format: "mp4" }, ...extra }) as never;
const post = (url: string, body: string) => {
  const o = execFileSync("curl", ["-s", "-m", "30", "-w", "\n%{http_code}",
    "-X", "POST", url, "-H", "content-type: application/json",
    "-d", body], { encoding: "utf8" }).split("\n");
  return { status: Number(o.pop()), text: o.join("\n") };
};
const out: Record<string, unknown> = { day: new Date().toISOString() };

// Happy Wan, text to video, 5 s 9:16 at 720x1280.
const hwAsk = { ...(ask(720, 1280, "video") as object),
  model: "alibaba/happy-wan/text-to-video" } as never;
const plan: any = planHiggsfield(hwAsk, { prompt, sound: true } as never,
  {}, []);
const res = post(`https://api.higgsfield.ai/estimate/${plan.model.id}`,
  JSON.stringify(plan.body));
const text = res.text;
out.happyWan = { route: chooseVideo({ seconds: 5, width: 720, height: 1280,
  roles: [] }), body: plan.body, status: res.status, answer: text,
  quoteMicros: readQuote(text, plan), tableCapMicros: plan.cap };

// Muse: connector shape; REST has no row.
out.muse = { request: planMuse({ prompt, duration: 5, aspectRatio: "9:16" }),
  restProbe: post("https://api.higgsfield.ai/estimate/"
    + "meta/muse-video-2.0/text-to-video", "{}") };

// Nano Banana 3, 1:1, from the table and the body it would send.
out.nanoBanana3 = { body: nb3Body({ prompt: "A plain loaf on a wooden "
  + "table, soft window light.", ratio: "1:1", tier: "1K", refs: [] }),
estimate: googleNanoBanana3.estimate({ kind: "image", model:
  "gemini-nano-banana-3", asked: { width: 1024, height: 1024,
    format: "png" } } as never, { prompt: "A plain loaf on a wooden "
  + "table, soft window light." } as never, 0, { delivery: "inline",
  ceilings: {} }) };
console.log(JSON.stringify(out, null, 1));
