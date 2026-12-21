// Live proof of va-dub-relip: shot1-speaks.mp4 dubbed from English to
// Arabic through fal (dubThenRelip, via "fal"), then syncCheck on the
// result. Numbers only; the look is not judged (4tr). Run through
//   node tools/fal-proof.mjs ... --run "node --import tsx <this file>"
import fs from "node:fs";
import { dubThenRelip } from "../../../../packages/media-gen/src/index";
import { syncCheck } from "../../../../packages/video-tools/src/index";
import { jobDir, writeCap } from "../../../../tools/lib/usage.mjs";

const dir = "lab/cap-map/video-a/va-dub-relip";
const job = process.env.MF_USAGE_JOB!;
writeCap(jobDir(process.env.MF_JOBS_ROOT!, job)!, 6);
const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId: process.env.MF_PLAN_ID, client: "cap-map",
  key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "uri",
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)),
  ceilings: {}, references: [],
  checklist: ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md"] };
const film = fs.readFileSync("lab/cap-map/video-a/shot1-speaks.mp4");
const r: any = await dubThenRelip(ctx, { film, seconds: 4.04,
  language: "ar", sourceLanguage: "en", via: "fal",
  check: { notes: [], sections: ["look"] } });
const log: any = r.ok ? { dubEstimateMicros: r.dub.estimate,
  relipMicros: r.cost, id: r.id } : { refused: r.message ?? r.code };
if (r.ok) {
  fs.writeFileSync(`${dir}/dub.mp3`, r.dub.audio);
  fs.writeFileSync(`${dir}/dub-relip.mp4`, r.files[0]);
  const { curve, ...row } = await syncCheck(`${dir}/dub-relip.mp4`);
  log.syncCheck = row;
}
fs.writeFileSync(`${dir}/live-dub.json`, JSON.stringify(log, null, 1));
console.log(JSON.stringify(log));
